import { useId, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { Helmet } from "react-helmet";
import Container from "../../ui/Container";
import SectionLabel from "../../ui/SectionLabel";
import { useTranslation } from "../../i18n/LanguageProvider";
import { useContent } from "../../context/ContentProvider";
import { SCROLL_REVEAL_EASE } from "../../ui/ScrollAnimationWrapper";

function FaqItem({ index, question, answer, isOpen, onToggle, reducedMotion }) {
  const id = useId();
  const questionId = id + "-question";
  const answerId = id + "-answer";

  return (
    <li className="border-b border-[#C6A875]/20">
      <h3 className="m-0">
        <button
          id={questionId}
          type="button"
          data-faq-trigger
          aria-expanded={isOpen}
          aria-controls={answerId}
          onClick={onToggle}
          className="group grid min-h-[56px] w-full grid-cols-[1.65rem_minmax(0,1fr)_1.25rem] items-start gap-3 py-4 text-left outline-offset-2 focus-visible:outline focus-visible:outline-1 focus-visible:outline-[#C6A875] md:grid-cols-[2rem_minmax(0,1fr)_1.5rem] md:gap-5 md:py-4"
        >
          <span aria-hidden="true" className="pt-[3px] font-sans text-[12px] font-medium leading-[1.6] tabular-nums text-[#C6A875] md:text-[13px]">
            {String(index + 1).padStart(2, "0")}
          </span>
          <span className={`min-w-0 break-words font-display text-[18px] font-medium leading-[1.45] transition-colors group-hover:text-[#C6A875] motion-reduce:transition-none md:text-[21px] ${isOpen ? "text-[#C6A875]" : "text-[#F0E5D7]"}`}>
            {question}
          </span>
          <span aria-hidden="true" className="relative mt-[4px] flex h-5 w-5 shrink-0 items-center justify-center justify-self-end text-[#C6A875]">
            <span className="absolute h-px w-[15px] bg-current" />
            <motion.span
              initial={false}
              animate={{ scaleY: isOpen ? 0 : 1 }}
              transition={{ duration: reducedMotion ? 0 : 0.24, ease: SCROLL_REVEAL_EASE }}
              className="absolute h-[15px] w-px bg-current"
            />
          </span>
        </button>
      </h3>

      <motion.div
        id={answerId}
        role="region"
        aria-labelledby={questionId}
        aria-hidden={!isOpen}
        initial={false}
        animate={{ height: isOpen ? "auto" : 0, opacity: isOpen ? 1 : 0 }}
        transition={{ duration: reducedMotion ? 0 : 0.32, ease: SCROLL_REVEAL_EASE }}
        className="overflow-hidden"
      >
        <p className="break-words whitespace-pre-line pb-5 pl-[2.4rem] pr-8 font-sans text-[15.5px] leading-[1.75] text-[#C4B8AA] md:pb-6 md:pl-[3.25rem] md:pr-11 md:text-base md:leading-[1.8]">
          {answer}
        </p>
      </motion.div>
    </li>
  );
}

function handleAccordionKeyDown(event) {
  if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) return;
  const trigger = event.target.closest("[data-faq-trigger]");
  if (!trigger) return;
  const triggers = Array.from(event.currentTarget.querySelectorAll("[data-faq-trigger]"));
  const index = triggers.indexOf(trigger);
  if (index < 0) return;
  event.preventDefault();
  const next = event.key === "Home" ? 0
    : event.key === "End" ? triggers.length - 1
    : (index + (event.key === "ArrowDown" ? 1 : -1) + triggers.length) % triggers.length;
  triggers[next]?.focus();
}

export default function FaqSection() {
  const { t, lang } = useTranslation();
  const { getFaqItems } = useContent();
  const faqItems = getFaqItems(lang, t("faq.items") ?? []);
  const [openIndex, setOpenIndex] = useState(null);
  const reducedMotion = useReducedMotion();

  // Derive both the rendered FAQ and structured data from the same CMS list.
  const schema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqItems
      .filter((item) => typeof item?.question === "string" && item.question.trim() && typeof item?.answer === "string" && item.answer.trim())
      .map((item) => ({
        "@type": "Question",
        name: item.question,
        acceptedAnswer: { "@type": "Answer", text: item.answer },
      })),
  };

  return (
    <section id="faq" className="bg-transparent py-12 md:py-16">
      {!!schema.mainEntity.length && (
        <Helmet>
          <script type="application/ld+json">{JSON.stringify(schema).replace(/</g, "\\u003c")}</script>
        </Helmet>
      )}
      <Container>
        <div className="mx-auto max-w-[864px]">
          <div className="flex flex-col items-center gap-3 text-center">
            <SectionLabel>{t("faq.label")}</SectionLabel>
            <h2 className="section-heading text-balance">{t("faq.title")}</h2>
            <p className="text-[15.5px] leading-relaxed text-[#C4B8AA] md:text-[17px]">{t("faq.description")}</p>
          </div>

          <ul className="mt-7 border-t border-[#C6A875]/20 md:mt-10" onKeyDown={handleAccordionKeyDown}>
            {faqItems.map((item, index) => (
              <FaqItem
                key={item.id ?? item.question + "-" + index}
                index={index}
                question={item.question}
                answer={item.answer}
                isOpen={openIndex === index}
                onToggle={() => setOpenIndex((current) => current === index ? null : index)}
                reducedMotion={reducedMotion}
              />
            ))}
          </ul>

          <div className="mt-7 text-center md:mt-8">
            <p className="text-[15px] text-[#C4B8AA]">{t("faq.contactPrompt")}</p>
            <a href="#visit-location" className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-[#C6A875] underline decoration-[#C6A875]/35 underline-offset-[6px] transition-colors hover:text-[#F0E5D7] focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-[#C6A875] motion-reduce:transition-none">
              {t("faq.contactAction")} <ArrowRight aria-hidden="true" strokeWidth={1.5} className="h-4 w-4" />
            </a>
          </div>
        </div>
      </Container>
    </section>
  );
}
