import SEO_COPY from "../data/serviceSeoCopy.json";

const SERVICE_LOCATION = "centrum Warszawy, w Śródmieściu";

function selectCopy(value, legacy, fallback, alternate) {
  // Replace only known generated/legacy snippets. Custom CMS text always wins.
  for (const candidate of [value, alternate]) {
    const text = typeof candidate === "string" ? candidate.trim() : "";
    if (text && !legacy.includes(text.replace(/\bNUAR\b/g, "NUARR"))) return text;
  }
  return fallback;
}

export function getServiceSeo(service, baseService) {
  if (!service) return { title: "", description: "" };
  const copy = SEO_COPY[service.slug];
  if (copy) {
    return {
      title: selectCopy(service.seoTitle, copy.legacyTitles, copy.title, baseService?.seoTitle),
      description: selectCopy(service.seoDescription, copy.legacyDescriptions, copy.description, baseService?.seoDescription),
    };
  }
  return {
    title: service.seoTitle || `${service.title} — NUARR Warszawa`,
    description: service.seoDescription || service.desc,
  };
}

export const hasCuratedSeo = (slug) => Object.hasOwn(SEO_COPY, slug);

export { SERVICE_LOCATION };
