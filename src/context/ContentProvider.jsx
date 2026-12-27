import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import {
  clearOverrides,
  exportContentBundle,
  hasUsableCachedCatalog,
  loadOverrides,
  mergeContent,
  patchLocaleBlock,
  saveOverrides,
  getProductNameFromOverrides,
} from "../admin/contentStore";
import {
  clearSiteContentInSupabase,
  fetchSiteContentFromSupabase,
  saveSiteContentToSupabase,
  patchSiteContentInSupabase,
} from "../admin/supabaseContent";
import {
  getLocaleDefaults,
  CMS_AUTHOR_LANG,
  localeDefaults,
  mergeLocaleBlock,
  mergeProductTexts,
  mergeServiceTexts,
  mergeTeamMemberTexts,
  normalizePolishOnlyContent,
} from "../admin/siteContent";
import { adminRu } from "../admin/adminStrings";
import { buildFullPublishedOverrides } from "../admin/publishFullContent";
import {
  cleanupOrphanedSiteImages,
  collectImageRefsFromOverrides,
  fetchSiteImagesMap,
  getCachedImageDataUrl,
  IMAGE_VARIANT,
  isImageRef,
  parseImageRef,
  resolveContentImages,
} from "../admin/siteImages";
import { normalizeCosmeticCopy, normalizeCosmeticsList, getProductImages } from "../components/CosmeticsSection/cosmeticsShared";
import { isCmsBackendConfigured } from "../admin/cmsBackend";

const ContentContext = createContext(null);

const CMS_SYNC_TIMEOUT_MS = 6000;
const IMAGE_THUMB_BATCH_SIZE = 24;
const IMAGE_FULL_BATCH_SIZE = 8;
const IMAGE_PREFETCH_BATCH_DELAY_MS = 12;

export { ContentContext };

const isCmsSyncConfigured = isCmsBackendConfigured;

function mergeOverridesPatch(target, source) {
  if (typeof target !== "object" || target === null) return source;
  if (typeof source !== "object" || source === null) return source;
  if (Array.isArray(target) || Array.isArray(source)) return source;

  const result = { ...target };
  Object.keys(source).forEach((key) => {
    result[key] =
      source[key] && typeof source[key] === "object" && key in target
        ? mergeOverridesPatch(target[key], source[key])
        : source[key];
  });
  return result;
}

export function ContentProvider({ children }) {
  const initialOverrides = useMemo(() => loadOverrides(), []);
  const overridesRef = useRef(initialOverrides);
  const contentVersion = useRef();
  const [overrides, setOverrides] = useState(initialOverrides);
  const [cmsSyncing, setCmsSyncing] = useState(
    () => isCmsSyncConfigured && !hasUsableCachedCatalog(initialOverrides),
  );
  const [contentSaving, setContentSaving] = useState(false);
  const [syncError, setSyncError] = useState(null);
  const [lastSyncedAt, setLastSyncedAt] = useState();
  const [imageCacheVersion, setImageCacheVersion] = useState(0);

  const content = useMemo(() => mergeContent(overrides), [overrides]);
  const resolvedContent = useMemo(() => resolveContentImages(content, {}), [content]);

  useEffect(() => {
    if (!isCmsSyncConfigured) return undefined;

    let cancelled = false;
    const syncTimer = window.setTimeout(() => {
      if (!cancelled) setCmsSyncing(false);
    }, CMS_SYNC_TIMEOUT_MS);

    fetchSiteContentFromSupabase()
      .then((remote) => {
        if (cancelled) return;
        if (remote?.overrides && contentVersion.current === undefined) {
          const polishOverrides = normalizePolishOnlyContent(remote.overrides);
          overridesRef.current = polishOverrides;
          setOverrides(polishOverrides);
          saveOverrides(polishOverrides);
          contentVersion.current = remote.updatedAt ?? null;
          setLastSyncedAt(contentVersion.current);
        }
        setSyncError(null);
      })
      .catch((error) => {
        if (!cancelled) {
          setSyncError(error.message ?? adminRu.sync.fetchFailed);
        }
      })
      .finally(() => {
        if (!cancelled) setCmsSyncing(false);
      });

    return () => {
      cancelled = true;
      window.clearTimeout(syncTimer);
    };
  }, []);

  useEffect(() => {
    if (!isCmsSyncConfigured) return undefined;

    const cosmeticIds = new Set();
    normalizeCosmeticsList(content.cosmetics).forEach((product) => {
      getProductImages(product).forEach((value) => {
        const id = parseImageRef(value);
        if (id) cosmeticIds.add(id);
      });
    });

    const thumbMissing = [...cosmeticIds].filter((id) => !getCachedImageDataUrl(id, IMAGE_VARIANT.thumb));
    const fullMissing = collectImageRefsFromOverrides(overrides).filter(
      (id) => !cosmeticIds.has(id) && !getCachedImageDataUrl(id, IMAGE_VARIANT.full),
    );

    if (!thumbMissing.length && !fullMissing.length) return undefined;

    let cancelled = false;

    const prefetch = async (ids, variant, batchSize) => {
      for (let index = 0; index < ids.length; index += batchSize) {
        if (cancelled) return;
        const batch = ids.slice(index, index + batchSize);
        try {
          await fetchSiteImagesMap(batch, { variant });
        } catch {
          // continue with next batch
        }
        if (!cancelled) {
          setImageCacheVersion((version) => version + 1);
        }
        if (index + batchSize < ids.length && !cancelled) {
          await new Promise((resolve) => {
            window.setTimeout(resolve, IMAGE_PREFETCH_BATCH_DELAY_MS);
          });
        }
      }
    };

    void Promise.all([
      prefetch(thumbMissing, IMAGE_VARIANT.thumb, IMAGE_THUMB_BATCH_SIZE),
      prefetch(fullMissing, IMAGE_VARIANT.full, IMAGE_FULL_BATCH_SIZE),
    ]);

    return () => {
      cancelled = true;
    };
  }, [overrides, content.cosmetics]);

  const persistOverrides = useCallback(async (next, patch = null) => {
    if (!isCmsSyncConfigured) {
      overridesRef.current = next;
      setOverrides(next);
      saveOverrides(next);
      return next;
    }

    setContentSaving(true);
    try {
      const expectedUpdatedAt = contentVersion.current;
      if (expectedUpdatedAt === undefined) {
        throw new Error("Обновите страницу, чтобы загрузить текущую версию контента.");
      }
      const result = patch
        ? await patchSiteContentInSupabase(patch, expectedUpdatedAt)
        : await saveSiteContentToSupabase(next, expectedUpdatedAt);
      const persistedOverrides = result.overrides ?? next;
      overridesRef.current = persistedOverrides;
      setOverrides(persistedOverrides);
      saveOverrides(persistedOverrides);
      contentVersion.current = result.updatedAt;
      setLastSyncedAt(result.updatedAt);
      setSyncError(null);

      try {
        await cleanupOrphanedSiteImages(persistedOverrides, result.removedImageIds ?? []);
      } catch (error) {
        console.warn("Site image cleanup skipped after save:", error);
      }
      return persistedOverrides;
    } catch (error) {
      setSyncError(error.message ?? adminRu.sync.saveFailed);
      throw error;
    } finally {
      setContentSaving(false);
    }
  }, []);

  const saveOverridesBundle = useCallback(
    (next) => persistOverrides(next),
    [persistOverrides]
  );

  const saveOverridesPatch = useCallback(
    (patch) => {
      const next = mergeOverridesPatch(overridesRef.current, patch);
      return persistOverrides(next, patch);
    },
    [persistOverrides]
  );

  const updateSection = useCallback(
    (key, value) => {
      const current = overridesRef.current;
      return persistOverrides({ ...current, [key]: value }, { [key]: value });
    },
    [persistOverrides]
  );

  const updateLocaleBlock = useCallback(
    (lang, block, value) => {
      const next = patchLocaleBlock(overridesRef.current, lang, block, value);
      const patch = {
        locales: {
          [lang]: {
            [block]: value,
          },
        },
      };
      return persistOverrides(next, patch);
    },
    [persistOverrides]
  );

  const resetContent = useCallback(async (expectedUpdatedAt) => {
    setContentSaving(true);
    try {
      const result = isCmsSyncConfigured
        ? await clearSiteContentInSupabase(expectedUpdatedAt)
        : null;
      clearOverrides();
      overridesRef.current = {};
      setOverrides({});
      setSyncError(null);

      if (result) {
        contentVersion.current = result.updatedAt;
        setLastSyncedAt(result.updatedAt);
        try {
          await cleanupOrphanedSiteImages({}, result.removedImageIds ?? []);
        } catch (error) {
          console.warn("Site image cleanup skipped after reset:", error);
        }
      }
    } catch (error) {
      setSyncError(error.message ?? adminRu.sync.clearFailed);
      throw error;
    } finally {
      setContentSaving(false);
    }
  }, []);

  const exportContent = useCallback(() => exportContentBundle(overrides), [overrides]);

  const importContent = useCallback(
    async (raw) => {
      const parsed = typeof raw === "string" ? JSON.parse(raw) : raw;
      const next = parsed.overrides ?? parsed;
      await persistOverrides(next);
      return mergeContent(next);
    },
    [persistOverrides]
  );

  const publishFullSnapshot = useCallback(async () => {
    const next = buildFullPublishedOverrides(overridesRef.current);
    await persistOverrides(next);
    return mergeContent(next);
  }, [persistOverrides]);

  const getLatestOverrides = useCallback(() => overridesRef.current, []);

  const getFaqItems = useCallback(
    (lang, fallback = []) => {
      const items = overrides.faq?.[lang];
      if (Array.isArray(items) && items.length) return items;
      return fallback;
    },
    [overrides.faq]
  );

  const getLocaleSection = useCallback(
    (lang, block, fallback) => mergeLocaleBlock(lang, block, overrides, fallback ?? getLocaleDefaults(lang, block)),
    [overrides]
  );

  const getHeroSlides = useCallback(
    (lang, fallback = []) => getLocaleSection(lang, "announcements", { items: fallback }).items ?? fallback,
    [getLocaleSection]
  );

  const getHomeNews = useCallback(
    (lang, fallback = { sectionLabel: "", items: [] }) => {
      const block = getLocaleSection(lang, "homeNews", fallback);
      const items = (block.items ?? [])
        .filter((item) => item?.active !== false && item?.title?.trim())
        .slice(0, 5);
      return {
        sectionLabel: block.sectionLabel ?? fallback.sectionLabel ?? "",
        items,
      };
    },
    [getLocaleSection]
  );

  const getAboutContent = useCallback(
    (lang, fallback) => ({
      ...(fallback ?? getLocaleDefaults(lang, "about")),
      ...getLocaleSection(lang, "about", fallback),
      image: resolvedContent.aboutImage,
    }),
    [resolvedContent.aboutImage, getLocaleSection]
  );

  const getServiceTexts = useCallback(
    (lang, slug, t) => {
      const fallback = {
        title: t(`servicesItems.${slug}.title`),
        desc: t(`servicesItems.${slug}.desc`),
        seoTitle: t(`servicesItems.${slug}.seoTitle`),
        seoDescription: t(`servicesItems.${slug}.seoDescription`),
      };
      return mergeServiceTexts(lang, slug, overrides, fallback);
    },
    [overrides]
  );

  const getProductTexts = useCallback(
    (lang, productId, t) => {
      const bundle = localeDefaults[lang]?.cosmetics?.products?.[productId] ?? {};
      const fallback = normalizeCosmeticCopy({
        name: bundle.name ?? t(`cosmetics.products.${productId}.name`),
        description: bundle.description ?? t(`cosmetics.products.${productId}.description`),
        volume: bundle.volume ?? t(`cosmetics.products.${productId}.volume`),
        composition: bundle.composition ?? t(`cosmetics.products.${productId}.composition`),
        tagline: bundle.tagline ?? t(`cosmetics.products.${productId}.tagline`),
        brand: bundle.brand ?? t(`cosmetics.products.${productId}.brand`),
      });
      const merged = normalizeCosmeticCopy(
        mergeProductTexts(lang, productId, overrides, fallback),
      );
      const authorName =
        overrides?.locales?.[CMS_AUTHOR_LANG]?.cosmetics?.products?.[productId]?.name?.trim() ||
        overrides?.locales?.ru?.cosmetics?.products?.[productId]?.name?.trim();
      if (authorName) {
        merged.name = authorName;
      } else if (!merged.name?.trim()) {
        merged.name = getProductNameFromOverrides(overrides, productId);
      }
      return merged;
    },
    [overrides],
  );

  const getTeamMemberContent = useCallback(
    (lang, member, t) => {
      const fallback = {
        bio: t(`team.members.${member.id}.bio`),
        specialties: t(`team.members.${member.id}.specialties`) ?? [],
        roleLabel: t("team.roles.specialist") || "Specjalista",
      };
      const merged = mergeTeamMemberTexts(lang, member.id, overrides, fallback);
      const publicBio = String(merged.bio ?? "")
        .replace(/Top\s+Master/gi, "specjalistka")
        .replace(/\bMaster\b/gi, "specjalista");
      return {
        ...member,
        ...merged,
        bio: publicBio,
        roleKey: "team.roles.specialist",
        roleLabel: t("team.roles.specialist") || "Specjalista",
      };
    },
    [overrides]
  );

  const getImageDataUrl = useCallback(
    (value, variant = IMAGE_VARIANT.full) => {
      if (!value || typeof value !== "string") return value ?? "";
      if (!isImageRef(value)) return value;
      const id = parseImageRef(value);
      if (!id) return "";
      return getCachedImageDataUrl(id, variant) ?? "";
    },
    [],
  );

  const value = useMemo(
    () => ({
      ...resolvedContent,
      cosmetics: normalizeCosmeticsList(resolvedContent.cosmetics),
      rawContent: content,
      rawCosmetics: normalizeCosmeticsList(content.cosmetics),
      overrides,
      contentLoading: cmsSyncing && !hasUsableCachedCatalog(overrides),
      cmsSyncing,
      contentSaving,
      syncError,
      lastSyncedAt,
      isSupabaseEnabled: isCmsSyncConfigured,
      imageCacheVersion,
      getImageDataUrl,
      saveOverridesBundle,
      saveOverridesPatch,
      getLatestOverrides,
      updateSection,
      updateLocaleBlock,
      resetContent,
      exportContent,
      importContent,
      publishFullSnapshot,
      getFaqItems,
      getLocaleSection,
      getHeroSlides,
      getHomeNews,
      getAboutContent,
      getServiceTexts,
      getProductTexts,
      getTeamMemberContent,
      hasOverrides: Object.keys(overrides).length > 0,
      sectionMeta: overrides._adminMeta?.sections ?? {},
    }),
    [
      resolvedContent,
      content,
      overrides,
      cmsSyncing,
      contentSaving,
      syncError,
      lastSyncedAt,
      imageCacheVersion,
      getImageDataUrl,
      saveOverridesBundle,
      saveOverridesPatch,
      getLatestOverrides,
      updateSection,
      updateLocaleBlock,
      resetContent,
      exportContent,
      importContent,
      publishFullSnapshot,
      getFaqItems,
      getLocaleSection,
      getHeroSlides,
      getHomeNews,
      getAboutContent,
      getServiceTexts,
      getProductTexts,
      getTeamMemberContent,
    ]
  );

  return <ContentContext.Provider value={value}>{children}</ContentContext.Provider>;
}

export function useContent() {
  const ctx = useContext(ContentContext);
  if (!ctx) throw new Error("useContent must be used within ContentProvider");
  return ctx;
}
