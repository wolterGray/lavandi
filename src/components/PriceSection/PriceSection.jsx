import { useMemo, useState } from "react";
import Container from "../../ui/Container";
import SectionTitle from "../../ui/SectionTitle";
import ScrollAnimationWrapper from "../../ui/ScrollAnimationWrapper";
import { Link } from "react-router-dom";
import BookVisitButton, { getBookingPath } from "../../ui/BookVisitButton";
import { useTranslation } from "../../i18n/LanguageProvider";

const ALL_TIMES = ["60", "90", "120"];

const getServicePrice = (service, timeStr) => {
  const timeNum = Number(timeStr);
  const tierMap = service.prices?.master;
  if (tierMap && typeof tierMap[timeNum] === "number") {
    return tierMap[timeNum];
  }

  const timeIdx = service.time?.indexOf(timeNum);
  if (timeIdx !== undefined && timeIdx >= 0) {
    return service.price?.[timeIdx];
  }

  return null;
};

function PriceSection({ services = [] }) {
  const { t } = useTranslation();
  const [selectedTime, setSelectedTime] = useState("60");

  const groups = useMemo(() => {
    const byPrice = new Map();
    for (const service of services) {
      const price = Number(getServicePrice(service, selectedTime));
      if (!Number.isFinite(price) || price <= 0) continue;
      if (!byPrice.has(price)) byPrice.set(price, []);
      byPrice.get(price).push(service);
    }
    return [...byPrice].sort(([a], [b]) => a - b);
  }, [services, selectedTime]);

  return (
    <section id="prices" className="price-section section-padding bg-[rgba(0,0,0,0.8)]">
      <Container>
        <ScrollAnimationWrapper>
          <SectionTitle label={t("pricing.label")} description={t("pricing.description")}>
            {t("pricing.title")}
          </SectionTitle>
          <div className="spa-divider" />

          {/* Duration Pills */}
          <div className="mb-8 flex flex-wrap justify-center gap-3">
            {ALL_TIMES.map((time) => {
              const active = selectedTime === time;
              return (
                <button
                  key={time}
                  type="button"
                  onClick={() => setSelectedTime(time)}
                  aria-pressed={active}
                  className={[
                    "rounded-[2px] px-6 py-2.5 text-[0.75rem] font-medium uppercase tracking-[0.15em] transition-all duration-300 border",
                    active
                      ? "bg-gold text-void border-gold"
                      : "bg-card text-stone border-border/40 hover:border-gold/40 hover:text-gold",
                  ].join(" ")}
                >
                  {time} {t("common.min")}
                </button>
              );
            })}
          </div>
        </ScrollAnimationWrapper>

        {groups.length === 0 ? (
          <ScrollAnimationWrapper>
            <p className="text-center text-sm text-muted">{t("pricing.empty")}</p>
          </ScrollAnimationWrapper>
        ) : (
          <dl className="mx-auto max-w-4xl divide-y divide-gold/20">
            {groups.map(([price, treatments]) => (
              <div key={price} className="grid grid-cols-[5.5rem_minmax(0,1fr)] gap-x-3 py-3 sm:grid-cols-[7rem_minmax(0,1fr)] sm:gap-x-8">
                <dt className="pt-2 text-[20px] font-bold leading-tight tabular-nums text-[#E8E3DC] md:text-[22px]">{price} {t("common.pln")}</dt>
                <dd>
                  <ul className="grid sm:grid-cols-2 sm:gap-x-6">
                    {treatments.map((service) => (
                      <li key={service.slug}>
                        <Link to={getBookingPath(service.slug, selectedTime)}
                          className="group flex min-h-11 items-center gap-2 py-2 font-display text-[17px] leading-snug text-[#E8E3DC] transition-colors hover:text-gold focus-visible:text-gold md:text-[20px]">
                          <span className="min-w-0 break-words">{service.title}</span>
                          <span aria-hidden="true" className="shrink-0 text-sm opacity-0 transition-opacity [@media(hover:hover)]:group-hover:opacity-100 group-focus-visible:opacity-100">→</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </dd>
              </div>
            ))}
          </dl>
        )}

        <ScrollAnimationWrapper delay={0.12} className="mt-10 flex justify-center">
          <BookVisitButton size="lg">{t("services.book")}</BookVisitButton>
        </ScrollAnimationWrapper>
        <ScrollAnimationWrapper delay={0.1}>
          <p className="mt-8 text-center text-xs text-muted">{t("pricing.footer")}</p>
        </ScrollAnimationWrapper>
      </Container>
    </section>
  );
}

export default PriceSection;
