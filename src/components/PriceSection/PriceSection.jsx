import { useMemo, useState } from "react";
import Container from "../../ui/Container";
import SectionTitle from "../../ui/SectionTitle";
import ScrollAnimationWrapper from "../../ui/ScrollAnimationWrapper";
import BookVisitButton from "../../ui/BookVisitButton";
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

  const filtered = useMemo(() => {
    return services
      .map((service) => {
        const price = getServicePrice(service, selectedTime);
        if (price === null || price === undefined || price <= 0) return null;
        return {
          ...service,
          activePrice: price,
        };
      })
      .filter(Boolean);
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

        {filtered.length === 0 ? (
          <ScrollAnimationWrapper>
            <p className="text-center text-sm text-muted">{t("pricing.empty")}</p>
          </ScrollAnimationWrapper>
        ) : (
          <div className="mx-auto max-w-3xl overflow-hidden rounded-card bg-transparent shadow-none backdrop-blur-0">
            <ul className="divide-y divide-spa-brown/10">
              {filtered.map((service, index) => (
                <li key={service.slug}>
                  <ScrollAnimationWrapper
                    delay={index * 0.05}
                    className="flex items-center justify-between gap-6 px-6 py-5 sm:px-8 sm:py-6"
                  >
                    <h3 className="font-display text-lg text-milk sm:text-xl">{service.title}</h3>
                    <div className="shrink-0 text-right">
                      <span className="text-lg font-bold tabular-nums text-gold sm:text-xl">
                        {service.activePrice} {t("common.pln")}
                      </span>
                    </div>
                  </ScrollAnimationWrapper>
                </li>
              ))}
            </ul>
          </div>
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
