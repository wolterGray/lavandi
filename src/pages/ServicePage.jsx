import { Link } from "react-router-dom";
import { Helmet } from "react-helmet";
import Header from "../components/Header/Header";
import Footer from "../components/Footer/Footer";
import SiteImage from "../ui/SiteImage";
import Container from "../ui/Container";
import BookVisitButton from "../ui/BookVisitButton";
import ScrollAnimationWrapper from "../ui/ScrollAnimationWrapper";
import { useState } from "react";
import { useTranslation } from "../i18n/LanguageProvider";
import { isImageRef } from "../admin/siteImages";
import { SITE_URL } from "../constants/theme";
import { COSMETICS_ROUTE } from "../components/CosmeticsSection/cosmeticsShared";
import { getServiceSeo } from "../utils/serviceSeo";

function resolveOgImage(image) {
  if (!image || isImageRef(image) || image.startsWith("data:")) {
    return `${SITE_URL}/og-image.jpg`;
  }
  if (image.startsWith("http")) return image;
  return `${SITE_URL}${image}`;
}

function PageNav() {
  const { t } = useTranslation();
  const linkClass = "cursor-pointer text-sm font-medium text-stone transition hover:text-gold";

  return (
    <nav className="flex flex-wrap items-center gap-x-3 gap-y-1" aria-label={t("servicePage.navLabel")}>
      <Link to="/#services" className={linkClass}>{t("servicePage.backToServices")}</Link>
      <span className="text-muted" aria-hidden="true">·</span>
      <Link to="/" className={linkClass}>{t("common.backHome")}</Link>
    </nav>
  );
}

export default function ServicePage({ service }) {
  const { t, lang } = useTranslation();
  const [preferredDuration, setSelectedDuration] = useState(60);
  const pageUrl = `${SITE_URL}/uslugi/${service.slug}`;
  const seo = getServiceSeo(service);

  const navItems = [
    { label: t("nav.home"), path: "home" },
    { label: t("nav.services"), path: "services" },
    { label: t("nav.price"), path: "prices" },
    { label: t("nav.cosmetics"), to: COSMETICS_ROUTE },
    { label: t("nav.about"), path: "about" },
  ];

  const formatPrice = (value) => `${value} ${t("common.pln")}`;
  const priceRows = service.time
    .map((minutes, index) => ({ minutes, base: service.price[index] }))
    .filter(({ minutes }) => Number(minutes) !== 75);
  const selectedDuration = priceRows.some(({ minutes }) => Number(minutes) === preferredDuration)
    ? preferredDuration
    : Number(priceRows[0]?.minutes) || undefined;

  return (
    <>
      <Helmet>
        <html lang={lang === "uk" ? "uk" : lang} />
        <title>{seo.title}</title>
        <meta name="description" content={seo.description} />
        <link rel="canonical" href={pageUrl} />
        <meta property="og:title" content={seo.title} />
        <meta property="og:description" content={seo.description} />
        <meta property="og:url" content={pageUrl} />
        <meta property="og:image" content={resolveOgImage(service.img)} />
        <script type="application/ld+json">
          {JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Service",
            name: service.title,
            description: service.desc,
            provider: { "@type": "LocalBusiness", name: "NUARR", url: SITE_URL },
            areaServed: "Warszawa",
            image: resolveOgImage(service.img),
          })}
        </script>
      </Helmet>

      <Header navItems={navItems} linkToHome />

      <Container className="pb-20 pt-4 sm:pt-5 lg:pt-6">
        <div className="mb-4">
          <PageNav />
        </div>

        <div className="grid gap-8 lg:grid-cols-[minmax(0,0.88fr)_minmax(440px,1fr)] lg:items-start xl:gap-12">
          <ScrollAnimationWrapper direction="left">
            <div className="overflow-hidden">
              <SiteImage
                src={service.img}
                alt={service.title}
                fill
                wrapperClassName="relative min-h-[500px] w-full lg:min-h-[680px]"
                className="block h-full w-full object-cover object-center"
              />
            </div>
          </ScrollAnimationWrapper>
          <ScrollAnimationWrapper direction="right" delay={0.1}>
            <div className="py-2 sm:py-4 lg:py-0">
              <div>
                <p className="section-label">{t("servicePage.location")}</p>
                <div className="spa-divider !mx-0 !my-4" />
                <h1 className="max-w-xl font-display text-[2.2rem] leading-[1.04] text-milk sm:text-display-lg">
                  {service.title}
                </h1>
                <p className="mt-4 max-w-2xl text-base leading-relaxed text-stone sm:text-lg">
                  {service.desc}
                </p>
              </div>

              <div className="mt-7 rounded-card bg-black/20 p-2.5 sm:p-4">
                <div className="mb-2 px-1 sm:mb-4">
                  <h2 className="font-display text-xl text-milk sm:text-2xl">{t("servicePage.priceList")}</h2>
                </div>
                <ul className="grid grid-cols-2 gap-2 sm:gap-2.5 xl:grid-cols-4">
                  {priceRows.map(({ minutes, base }) => (
                    <li key={minutes}>
                      <button
                        type="button"
                        onClick={() => setSelectedDuration(Number(minutes))}
                        aria-pressed={selectedDuration === Number(minutes)}
                        className={`w-full rounded-card px-3 py-3 text-left transition duration-300 sm:min-h-[132px] sm:px-4 sm:py-4 ${selectedDuration === Number(minutes) ? "bg-gold/15 ring-1 ring-gold/60" : "bg-black/25 hover:bg-gold/10"}`}
                      >
                      <span className="block text-xs font-semibold text-stone sm:text-sm">{minutes} {t("common.min")}</span>
                      <div className="mt-2 space-y-1.5 sm:mt-3 sm:space-y-2">
                        <span className="block text-lg font-bold text-gold">{formatPrice(base)}</span>
                      </div>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                <BookVisitButton serviceSlug={service.slug} durationMinutes={selectedDuration} size="lg" className="w-full sm:w-auto">
                  {t("servicePage.book")}
                </BookVisitButton>
                <Link to="/#services" className="inline-flex min-h-[52px] w-full items-center justify-center rounded-[2px] bg-black/20 px-7 font-sans text-[0.75rem] font-medium uppercase tracking-[0.15em] text-milk transition duration-300 hover:bg-[#24132f]/80 hover:text-milk sm:w-auto">
                  {t("servicePage.backToServices")}
                </Link>
              </div>
            </div>
          </ScrollAnimationWrapper>
        </div>

      </Container>

      <Footer navItems={navItems} linkToHome />
    </>
  );
}
