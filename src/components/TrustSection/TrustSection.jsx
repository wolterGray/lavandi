import { ArrowRight, BadgeCheck, HandHeart, Leaf, MapPin } from "lucide-react";
import { Link } from "react-router-dom";
import Container from "../../ui/Container";
import SectionTitle from "../../ui/SectionTitle";
import ScrollAnimationWrapper from "../../ui/ScrollAnimationWrapper";
import { getBookingPath } from "../../ui/BookVisitButton";
import { useTranslation } from "../../i18n/LanguageProvider";
import { useContent } from "../../context/ContentProvider";

const benefitIcons = [HandHeart, BadgeCheck, Leaf];
const gridColumns = ["", "md:grid-cols-1", "md:grid-cols-2", "md:grid-cols-3"];
const infoLinkClass = "group flex min-h-12 min-w-0 items-center justify-center gap-2 px-2 py-2 text-center font-sans text-sm font-medium leading-snug text-gold transition-colors duration-300 hover:text-milk focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold md:gap-3 md:text-base";

export default function TrustSection() {
  const { t, lang } = useTranslation();
  const { getLocaleSection } = useContent();
  const trust = getLocaleSection(lang, "trust", t("trust"));
  const items = (trust.items ?? []).slice(0, benefitIcons.length);

  if (!items.length) return null;

  return (
    <section id="trust" className="trust-section bg-cream py-12 md:py-16">
      <Container>
        <div className="mx-auto max-w-6xl">
          <ScrollAnimationWrapper>
            <SectionTitle label={trust.label} description={trust.description} className="!mb-0">
              {trust.title}
            </SectionTitle>
          </ScrollAnimationWrapper>

          <ul className={`mt-6 grid divide-y divide-gold/[0.18] md:mt-10 md:divide-x md:divide-y-0 ${gridColumns[items.length]}`}>
            {items.map((item, index) => {
              const Icon = benefitIcons[index];
              return (
                <li key={index} className="min-w-0">
                  <ScrollAnimationWrapper
                    delay={index * 0.06}
                    className="grid grid-cols-[2rem_minmax(0,1fr)] items-start gap-4 py-5 md:flex md:h-full md:flex-col md:items-center md:gap-0 md:px-6 md:py-2 md:text-center lg:px-9"
                  >
                    <Icon aria-hidden="true" strokeWidth={1.4} className="mt-1 h-8 w-8 shrink-0 text-gold md:mt-0 md:h-9 md:w-9" />
                    <div className="min-w-0 md:mt-4">
                      <h3 className="font-display text-[22px] font-semibold leading-tight text-milk md:text-[24px]">{item.title}</h3>
                      <p className="mt-2 text-[15px] leading-relaxed text-stone md:mx-auto md:max-w-[19rem] md:text-base">{item.text}</p>
                    </div>
                  </ScrollAnimationWrapper>
                </li>
              );
            })}
          </ul>

          <ScrollAnimationWrapper delay={0.12} className="mx-auto mt-3 grid max-w-3xl grid-cols-2 divide-x divide-gold/[0.18] border-t border-gold/[0.18] pt-3 md:mt-9 md:pt-4">
            <Link to="/#visit" className={infoLinkClass}>
              <MapPin aria-hidden="true" strokeWidth={1.5} className="h-5 w-5 shrink-0 text-gold" />
              <span>{trust.locationLabel || t("trust.locationLabel")}</span>
            </Link>
            <Link to={getBookingPath()} className={infoLinkClass}>
              <span>{trust.bookingLabel || t("trust.bookingLabel")}</span>
              <ArrowRight aria-hidden="true" strokeWidth={1.5} className="h-4 w-4 shrink-0 text-gold transition-transform duration-300 motion-safe:group-hover:translate-x-0.5" />
            </Link>
          </ScrollAnimationWrapper>
        </div>
      </Container>
    </section>
  );
}
