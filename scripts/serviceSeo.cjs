const SERVICE_LOCATION = "centrum Warszawy, w Śródmieściu";

const SEO_COPY = {
  "masaz-klasyczny": {
    title: "Masaż klasyczny w Warszawie Centrum — NUARR | Zarezerwuj online",
  },
  "masaz-relaksacyjny": {
    title: "Masaż relaksacyjny w Warszawie Centrum — NUARR | Zarezerwuj online",
  },
};

function getServiceSeo(service) {
  const copy = SEO_COPY[service?.slug];
  return {
    title: copy?.title || service?.seoTitle || `${service?.title || "Usługa"} — NUARR Warszawa`,
    description: copy
      ? `${service.title} w ${SERVICE_LOCATION}. ${service.desc} Zarezerwuj wizytę online w NUARR.`
      : service?.seoDescription || service?.desc || "",
  };
}

module.exports = { getServiceSeo };
