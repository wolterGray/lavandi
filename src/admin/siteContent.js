import pl from "../i18n/locales/pl.json";
import reviewsDefault from "../data/reviews.json";
import teamDefault from "../data/team.json";
import contactDefault from "../data/contact.json";

export const SITE_LANG_CODES = ["pl"];
export const CMS_AUTHOR_LANG = "pl";
export const ADMIN_LANG_CODES = ["pl"];
/** @deprecated use SITE_LANG_CODES on the public site */
export const LANG_CODES = SITE_LANG_CODES;

export const LANG_LABELS = {
  pl: "PL",
};

export const localeDefaults = { pl };

export function normalizePolishOnlyContent(overrides = {}) {
  if (!overrides || typeof overrides !== "object") return overrides;
  const locales = overrides.locales && typeof overrides.locales === "object" ? overrides.locales : null;
  const polishLocale = locales
    ? locales.pl ?? locales.uk ?? locales.en ?? {}
    : {};
  const faq = overrides.faq && typeof overrides.faq === "object" && !Array.isArray(overrides.faq)
    ? { pl: overrides.faq.pl ?? overrides.faq.uk ?? overrides.faq.en ?? [] }
    : overrides.faq;
  return {
    ...overrides,
    ...(locales ? { locales: { pl: polishLocale } } : {}),
    ...(faq !== undefined ? { faq } : {}),
  };
}

export const siteDefaults = {
  reviews: reviewsDefault,
  team: teamDefault,
  contact: contactDefault,
  aboutImage: "/about/about.webp",
};

export function getLocaleDefaults(lang, block) {
  return localeDefaults[lang]?.[block];
}

export const EMPTY_TEAM_LOCALE = {
  label: "",
  title: "",
  description: "",
  members: {},
};

export function getAdminLocaleFallback(lang, block) {
  const defaults = getLocaleDefaults(lang, block);
  if (defaults) return defaults;
  if (lang === CMS_AUTHOR_LANG && block === "team") return EMPTY_TEAM_LOCALE;
  return defaults;
}

export function mergeLocaleBlock(lang, block, overrides, fallback) {
  const base = fallback ?? getLocaleDefaults(lang, block);
  const patch = overrides?.locales?.[lang]?.[block];
  if (!patch) return base;
  if (Array.isArray(base)) return patch;
  if (base && typeof base === "object" && !Array.isArray(base)) {
    const merged = { ...base, ...patch };
    if (lang === "pl" && block === "team") {
      // Existing CMS installations stored the old defaults verbatim. Upgrade
      // only those legacy values while keeping any customized copy editable.
      const legacy = {
        label: "Zespół",
        title: "NUARR",
        description: "Profesjonaliści, którym ufasz swoim ciałem — z doświadczeniem, intuicją i indywidualnym podejściem.",
        learnMore: "Dowiedz się więcej",
      };
      for (const [key, value] of Object.entries(legacy)) {
        if (patch[key] === value) merged[key] = localeDefaults.pl.team[key];
      }
    }
    if (lang === "pl" && block === "visit") {
      // Replace only the stored legacy defaults, never custom CMS copy.
      const legacy = {
        label: "Wizyta",
        title: "Twoja droga do NUAR",
        description: "Jak do nas trafić i czego się spodziewać.",
        mapTitle: "Mapa dojazdu — NUAR, ul. Świętojerska 5/7, Warszawa",
        metro: "Metro Ratusz Arsenał · 5 min spacerem",
        maps: "Google Maps →",
      };
      const next = localeDefaults.pl.visit;
      for (const [key, value] of Object.entries(legacy)) {
        if (patch[key] === value) merged[key] = next[key];
      }
      const oldSteps = {
        ritual: { title: "Wybierz rytuał", description: "Przejrzyj menu masaży i wybierz doświadczenie dopasowane do Ciebie." },
        book: { title: "Zarezerwuj online", description: "Wybierz termin w Booksy — szybko, bez dzwonienia." },
        arrive: { title: "Przyjdź do nas", description: "ul. Świętojerska 5/7 — kilka minut od Metro Ratusz Arsenał." },
      };
      if (Array.isArray(merged.steps)) {
        merged.steps = merged.steps.map((step) => {
          const previous = oldSteps[step.id];
          const replacement = next.steps.find((entry) => entry.id === step.id);
          if (!previous || !replacement) return step;
          return {
            ...step,
            title: step.title === previous.title ? replacement.title : step.title,
            description: step.description === previous.description ? replacement.description : step.description,
          };
        });
      }
    }
    return merged;
  }
  return patch ?? base;
}

export function mergeServiceTexts(lang, slug, overrides, fallbackItem) {
  const patch = overrides?.locales?.[lang]?.servicesItems?.[slug];
  if (!patch) return fallbackItem;
  return { ...fallbackItem, ...patch };
}

function applyLocalePatch(fallbackItem, patch) {
  if (!patch) return fallbackItem;

  const merged = { ...fallbackItem };
  Object.entries(patch).forEach(([key, value]) => {
    if (typeof value === "string") {
      if (value.trim()) merged[key] = value.trim();
      return;
    }
    if (Array.isArray(value)) {
      if (value.length) merged[key] = value;
      return;
    }
    if (value != null) merged[key] = value;
  });
  return merged;
}

export function mergeProductTexts(lang, productId, overrides, fallbackItem) {
  const patch = overrides?.locales?.[lang]?.cosmetics?.products?.[productId];
  const base = fallbackItem ?? {};
  if (!patch) return base;
  // Curated locale JSON wins; CMS fills gaps for new products.
  return applyLocalePatch(patch, base);
}

export function mergeTeamMemberTexts(lang, memberId, overrides, fallbackMember) {
  const patch = overrides?.locales?.[lang]?.team?.members?.[memberId];
  return applyLocalePatch(fallbackMember, patch);
}
