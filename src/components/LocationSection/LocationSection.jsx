import { ArrowUpRight, MapPin, Phone, TrainFront } from "lucide-react";
import Container from "../../ui/Container";
import SectionTitle from "../../ui/SectionTitle";
import SectionLabel from "../../ui/SectionLabel";
import BookVisitButton, { getBookingPath } from "../../ui/BookVisitButton";
import { Link } from "react-router-dom";
import { useTranslation } from "../../i18n/LanguageProvider";
import { useContent } from "../../context/ContentProvider";
import StudioMap from "./StudioMap";

const stepClass = "group flex min-h-12 w-full items-start gap-4 text-left outline-offset-4 focus-visible:outline focus-visible:outline-1 focus-visible:outline-gold md:flex-col md:items-center md:gap-4 md:px-4 md:text-center";

// Preserve the CMS map link; convert Google Maps search links into directions
// using their existing destination and optional place ID.
function getDirectionsLink(contact) {
  const fallback = [contact.street, contact.city].filter(Boolean).join(", ");
  try {
    const source = new URL(contact.mapsLink);
    if (source.hostname === "www.google.com" && source.pathname.startsWith("/maps/search")) {
      const query = new URLSearchParams({ api: "1", destination: source.searchParams.get("query") || fallback });
      const placeId = source.searchParams.get("query_place_id");
      if (placeId) query.set("destination_place_id", placeId);
      return "https://www.google.com/maps/dir/?" + query.toString();
    }
    if (source.protocol === "https:" && source.hostname === "www.google.com" && source.pathname.startsWith("/maps/dir")) return source.href;
  } catch {
    // Invalid/missing CMS URL: use the studio address.
  }
  return "https://www.google.com/maps/dir/?" + new URLSearchParams({ api: "1", destination: fallback });
}

export default function LocationSection() {
  const { t, lang } = useTranslation();
  const { contact, getLocaleSection } = useContent();
  const visit = getLocaleSection(lang, "visit", t("visit"));
  const steps = visit.steps ?? [];
  const directions = getDirectionsLink(contact);

  return (
    <section id="visit" className="bg-transparent py-12 md:py-16">
      <Container>
        <div className="mx-auto max-w-5xl">
          <SectionTitle label={visit.label} description={visit.description} className="!mb-0">
            {visit.title}
          </SectionTitle>

          <ol className="mx-auto mt-8 grid max-w-4xl md:mt-10 md:grid-flow-col md:auto-cols-fr">
            {steps.map((step, index) => {
              const action = ["ritual", "book", "arrive"].includes(step.id)
                ? step.id
                : ["ritual", "book", "arrive"][index];
              const contents = (
                <>
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-gold/45 font-display text-[22px] leading-none lining-nums tabular-nums text-gold transition-colors group-hover:border-gold group-hover:bg-gold/5">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="min-w-0 pt-0.5 md:pt-0">
                    <span className="block font-display text-[23px] leading-tight text-milk transition-colors group-hover:text-gold md:text-[24px]">{step.title}</span>
                    <span className="mt-1.5 block text-[15px] leading-relaxed text-stone md:text-base">{step.description}</span>
                  </span>
                </>
              );
              return (
                <li
                  key={step.id ?? index}
                  className="relative min-w-0 pb-5 last:pb-0 after:pointer-events-none after:absolute after:bottom-0 after:left-[23px] after:top-12 after:w-px after:bg-gold/25 after:content-[''] last:after:hidden md:pb-0 md:after:bottom-auto md:after:left-[calc(50%+24px)] md:after:top-[23px] md:after:h-px md:after:w-[calc(100%-48px)]"
                >
                  {action === "book" ? (
                    <Link to={getBookingPath()} className={stepClass}>{contents}</Link>
                  ) : (
                    <a href={action === "ritual" ? "#services" : "#visit-location"} className={stepClass}>{contents}</a>
                  )}
                </li>
              );
            })}
          </ol>

          <div id="visit-location" className="mt-8 grid scroll-mt-24 gap-7 border-t border-gold/20 pt-8 md:mt-10 md:gap-9 md:pt-10 lg:grid-cols-2 lg:items-center lg:gap-12">
            <div className="order-2 min-w-0 lg:order-1">
              <StudioMap
                key={contact.lat + "," + contact.lng}
                lat={contact.lat}
                lng={contact.lng}
                address={contact.street}
                city={contact.city}
                mapsLink={contact.mapsLink || directions}
                directionsLink={directions}
                openLabel={visit.openMaps}
                directionsLabel={visit.maps}
                mapTitle={visit.mapTitle}
              />
            </div>

            <div className="order-1 min-w-0 lg:order-2">
              <SectionLabel>{visit.locationLabel}</SectionLabel>
              <address className="mt-3 not-italic">
                <h3 className="font-display text-[29px] leading-tight text-milk md:text-[32px]">{contact.street}</h3>
                <p className="mt-1 text-[15px] text-stone">{contact.city}</p>
              </address>
              <div className="mt-4 space-y-3 text-[15px] leading-relaxed text-stone">
                <p className="flex items-start gap-3">
                  <TrainFront aria-hidden="true" strokeWidth={1.5} className="mt-0.5 h-[18px] w-[18px] shrink-0 text-gold" />
                  <span>{visit.metro}</span>
                </p>
                <a href={"tel:" + contact.phone} className="flex w-fit min-h-11 items-center gap-3 font-medium text-gold transition-colors hover:text-milk">
                  <Phone aria-hidden="true" strokeWidth={1.5} className="h-[18px] w-[18px] shrink-0" />
                  {contact.phoneDisplay || contact.phone}
                </a>
                {visit.entrance && (
                  <p className="flex items-start gap-3">
                    <MapPin aria-hidden="true" strokeWidth={1.5} className="mt-0.5 h-[18px] w-[18px] shrink-0 text-gold" />
                    <span>{visit.entrance}</span>
                  </p>
                )}
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
                <a href={directions} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-12 items-center gap-2 border-b border-gold/35 text-sm font-medium text-gold transition-colors hover:border-gold hover:text-milk">
                  {visit.maps}<ArrowUpRight aria-hidden="true" strokeWidth={1.5} className="h-4 w-4" />
                </a>
                <BookVisitButton size="sm" className="!min-h-12">{visit.book}</BookVisitButton>
              </div>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
