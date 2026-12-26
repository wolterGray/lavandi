const SERVICE_LOCATION = "centrum Warszawy, w Śródmieściu";

const SEO_COPY = {
  "masaz-klasyczny": {
    title: "Masaż klasyczny w Warszawie Centrum — NUARR | Zarezerwuj online",
    description: (service) =>
      `${service.title} w ${SERVICE_LOCATION}. ${service.desc} Zarezerwuj wizytę online w NUARR.`,
  },
  "masaz-relaksacyjny": {
    title: "Masaż relaksacyjny w Warszawie Centrum — NUARR | Zarezerwuj online",
    description: (service) =>
      `${service.title} w ${SERVICE_LOCATION}. ${service.desc} Zarezerwuj wizytę online w NUARR.`,
  },
};

export function getServiceSeo(service) {
  if (!service) return { title: "", description: "" };

  const copy = SEO_COPY[service.slug];
  return {
    title: copy?.title || service.seoTitle || `${service.title} — NUARR Warszawa`,
    description: copy?.description(service) || service.seoDescription || service.desc,
  };
}

export { SERVICE_LOCATION };
