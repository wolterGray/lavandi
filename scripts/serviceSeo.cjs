const SEO_COPY = require("../src/data/serviceSeoCopy.json");

function selectCopy(value, legacy, fallback, alternate) {
  // Replace only known generated/legacy snippets. Custom CMS text always wins.
  for (const candidate of [value, alternate]) {
    const text = typeof candidate === "string" ? candidate.trim() : "";
    if (text && !legacy.includes(text.replace(/\bNUAR\b/g, "NUARR"))) return text;
  }
  return fallback;
}

function getServiceSeo(service, baseService) {
  const copy = SEO_COPY[service?.slug];
  if (copy) {
    return {
      title: selectCopy(service.seoTitle, copy.legacyTitles, copy.title, baseService?.seoTitle),
      description: selectCopy(service.seoDescription, copy.legacyDescriptions, copy.description, baseService?.seoDescription),
    };
  }
  return {
    title: service?.seoTitle || `${service?.title || "Usługa"} — NUARR Warszawa`,
    description: service?.seoDescription || service?.desc || "",
  };
}

const hasCuratedSeo = (slug) => Object.hasOwn(SEO_COPY, slug);

module.exports = { getServiceSeo, hasCuratedSeo };
