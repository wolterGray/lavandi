import { motion, useReducedMotion } from "framer-motion";
import Container from "../../ui/Container";
import SectionTitle from "../../ui/SectionTitle";
import ScrollAnimationWrapper from "../../ui/ScrollAnimationWrapper";
import { useStatsInView } from "../../hooks/useCountUp";
import { useTranslation } from "../../i18n/LanguageProvider";
import { useContent } from "../../context/ContentProvider";

export default function StatsSection() {
  const { t, lang } = useTranslation();
  const { getLocaleSection } = useContent();
  const stats = getLocaleSection(lang, "stats", t("stats"));
  // The rituals statistic remains in the CMS; only the homepage omits it.
  const items = (stats.items ?? []).filter((item) => item.id !== "rituals").slice(0, 4);
  const [ref, inView] = useStatsInView();
  const reducedMotion = useReducedMotion();
  const numberFormat = new Intl.NumberFormat(lang, {
    useGrouping: "always",
    maximumFractionDigits: 20,
  });

  if (!items.length) return null;

  return (
    <section id="stats" className="bg-surface py-12 md:py-16">
      <Container>
        <div className="mx-auto max-w-6xl">
          <ScrollAnimationWrapper>
            <SectionTitle label={stats.label} description={stats.description} className="!mb-0">
              {stats.title}
            </SectionTitle>
          </ScrollAnimationWrapper>

          <ul ref={ref} className="mt-7 grid grid-cols-2 md:mt-10 md:grid-cols-4">
            {items.map((item, index) => {
              const value = Number(item.value);
              const formattedValue = Number.isFinite(value)
                ? numberFormat.format(value)
                : String(item.value ?? "");
              return (
                <li
                  key={item.id ?? item.label}
                  className={`min-w-0 border-gold/[0.18] px-3 py-5 text-center md:px-4 md:py-3 ${index % 2 ? "border-l" : ""} ${index >= 2 ? "border-t md:border-t-0" : ""} ${index > 0 ? "md:border-l" : ""}`}
                >
                  <motion.p
                    initial={reducedMotion ? false : { opacity: 0, y: 5 }}
                    animate={reducedMotion || inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 5 }}
                    transition={reducedMotion ? { duration: 0 } : { duration: 0.65, delay: index * 0.06, ease: [0.22, 1, 0.36, 1] }}
                    className="break-words font-display text-[38px] font-semibold leading-none lining-nums tabular-nums text-gold md:text-[48px] lg:text-[54px]"
                  >
                    {item.prefix}{formattedValue}{item.suffix}
                  </motion.p>
                  <p className="mx-auto mt-2 max-w-[13rem] text-sm font-medium leading-relaxed text-stone md:mt-3 md:text-base">
                    {item.label}
                  </p>
                </li>
              );
            })}
          </ul>
        </div>
      </Container>
    </section>
  );
}
