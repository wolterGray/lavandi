import { patchLocaleBlock } from "./contentStore";
import { buildCosmeticLocaleFromAuthor } from "../components/CosmeticsSection/cosmeticsShared";
import { buildTeamLocalePayload } from "./localeSync";
import { CMS_AUTHOR_LANG } from "./siteContent";

export function publishCosmeticsLocalesFromAuthor(overrides, authorProducts) {
  const previousSourceProducts =
    overrides?.locales?.[CMS_AUTHOR_LANG]?.cosmetics?.products ??
    overrides?.locales?.ru?.cosmetics?.products ??
    {};
  const previousTranslations = {
    pl: overrides?.locales?.pl?.cosmetics?.products ?? {},
  };

  let next = patchLocaleBlock(overrides, CMS_AUTHOR_LANG, "cosmetics", {
    products: authorProducts,
  });

  const products = {};
  Object.entries(authorProducts).forEach(([id, fields]) => {
    products[id] = buildCosmeticLocaleFromAuthor(fields, "pl", {
      previousSource: previousSourceProducts[id] ?? {},
      previousTranslated: previousTranslations.pl?.[id] ?? {},
    });
  });
  next = patchLocaleBlock(next, "pl", "cosmetics", { products });

  return next;
}

export async function publishTeamLocalesFromAuthor(overrides, teamDraft, authorLocaleDraft) {
  const authorTeamLocale = buildTeamLocalePayload(authorLocaleDraft, teamDraft);
  let next = { ...overrides, team: teamDraft };

  next = patchLocaleBlock(next, CMS_AUTHOR_LANG, "team", authorTeamLocale);

  return next;
}

export async function publishFaqLocalesFromAuthor(overrides, authorItems) {
  return { ...overrides, faq: { [CMS_AUTHOR_LANG]: authorItems } };
}

/** @deprecated use publishTeamLocalesFromAuthor */
export const publishTeamLocalesFromRussian = publishTeamLocalesFromAuthor;

/** @deprecated use publishFaqLocalesFromAuthor */
export const publishFaqLocalesFromRussian = publishFaqLocalesFromAuthor;
