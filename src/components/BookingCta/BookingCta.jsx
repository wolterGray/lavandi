import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { useTranslation } from "../../i18n/LanguageProvider";
import { useContent } from "../../context/ContentProvider";
import Container from "../../ui/Container";
import SiteImage from "../../ui/SiteImage";
import { getBookingPath } from "../../ui/BookVisitButton";
import "./BookingCta.css";

export default function BookingCta() {
  const { t, lang } = useTranslation();
  const { getLocaleSection } = useContent();
  const defaults = t("bookingCta");
  const copy = getLocaleSection(lang, "bookingCta", defaults);
  const reducedMotion = useReducedMotion();

  return (
    <section className="booking-cta" aria-labelledby="booking-cta-title">
      <div className="booking-cta__media" aria-hidden="true">
        <SiteImage
          src={copy.img || defaults.img}
          alt=""
          loading="lazy"
          decoding="async"
          fill
          showSkeleton={false}
          className="booking-cta__photograph motion-reduce:!transition-none"
        />
      </div>
      <Container className="booking-cta__inner">
        <motion.div
          className="booking-cta__content"
          initial={reducedMotion ? false : { opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={reducedMotion ? { duration: 0 } : { duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        >
          <p className="booking-cta__label">{copy.label}</p>
          <h2 id="booking-cta-title">{copy.title}</h2>
          <p className="booking-cta__text">{copy.subtitle}</p>
          <Link className="booking-cta__button" to={getBookingPath()}>
            <span>{copy.cta}</span>
            <ArrowRight aria-hidden="true" size={18} strokeWidth={1.6} />
          </Link>
        </motion.div>
      </Container>
    </section>
  );
}
