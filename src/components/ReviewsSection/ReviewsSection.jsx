import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { FaStar } from "react-icons/fa";
import Container from "../../ui/Container";
import SectionTitle from "../../ui/SectionTitle";
import { useTranslation } from "../../i18n/LanguageProvider";
import { useContent } from "../../context/ContentProvider";
import { BOOKSY_URL } from "../../constants/theme";
import "./reviews.css";

function Quote({ review }) {
  const sentences = review.text.match(/[^.!?。！？]+[.!?。！？]*|[.!?。！？]+/gu) || [review.text];
  const accent = sentences.findIndex((part) => part.trim().length >= 18 && part.length <= 95);
  return sentences.map((part, i) => i === accent || (accent < 0 && sentences.length === 1 && part.length <= 95)
    ? <span className="text-[#c6a875]" key={i}>{part}</span> : part);
}

export default function ReviewsSection() {
  const { t, lang } = useTranslation();
  const { reviews, contact } = useContent();
  const items = reviews.filter((review) => review?.text?.trim());
  const [selected, setSelected] = useState(null);
  const [expanded, setExpanded] = useState(false);
  const [clipped, setClipped] = useState(false);
  const quoteRef = useRef(null);
  const touch = useRef(null);
  const count = items.length;
  const index = count ? selected === null ? Math.max(0, items.findIndex((review) => review.text.length > 80)) : selected % count : 0;
  const review = items[index];

  useEffect(() => {
    const quote = quoteRef.current;
    if (!quote || expanded) return;
    let active = true;
    const measure = () => {
      if (active) setClipped(quote.scrollHeight > quote.clientHeight + 1);
    };
    const observer = new ResizeObserver(measure);
    observer.observe(quote);
    measure();
    document.fonts?.ready.then(measure);
    return () => { active = false; observer.disconnect(); };
  }, [review?.text, expanded]);

  if (!count) return null;
  const ratings = items.map((item) => Number(item.rating)).filter((rating) => Number.isFinite(rating) && rating >= 1 && rating <= 5);
  const rating = ratings.length ? (ratings.reduce((sum, value) => sum + value, 0) / ratings.length).toFixed(1) : t("reviews.rating");
  const countForm = new Intl.PluralRules(lang).select(count);
  const countKey = countForm === "one" ? "reviews.displayedCountOne" : countForm === "few" ? "reviews.displayedCountFew" : "reviews.displayedCount";
  const step = (direction) => {
    setExpanded(false);
    setSelected((index + direction + count) % count);
  };

  return (
    <section id="opinie" aria-label={t("reviews.label")} className="bg-transparent py-10 md:py-12">
      <Container>
        <div className="mx-auto max-w-[930px]">
          <SectionTitle label={t("reviews.label")} className="!mb-0">{t("reviews.title")}</SectionTitle>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-[13px] text-[#c4b8aa] sm:text-sm">
            <span className="flex items-center gap-1 text-[#c6a875]" aria-hidden="true">
              {Array.from({ length: 5 }, (_, i) => <FaStar key={i} size={13} className={i < Math.round(Number(rating)) ? "" : "opacity-30"} />)}
            </span>
            <strong className="text-[#f0e5d7]">{rating} / 5</strong>
            <span aria-hidden="true" className="text-[#c6a875]/50">·</span>
            <span>{t(countKey, { count })}</span>
          </div>

          <div className={`review-stage mt-6 ${count === 1 ? "review-stage--single" : ""}`}>
            <div className="review-stack" aria-live="polite" aria-atomic="true"
              onTouchStart={(e) => { touch.current = e.touches.length === 1 ? [e.touches[0].clientX, e.touches[0].clientY] : null; }}
              onTouchCancel={() => { touch.current = null; }}
              onTouchEnd={(e) => {
                if (!touch.current) return;
                const dx = e.changedTouches[0].clientX - touch.current[0];
                const dy = e.changedTouches[0].clientY - touch.current[1];
                touch.current = null;
                if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) step(dx < 0 ? 1 : -1);
              }}>
              <figure className="review-quote mx-auto w-full max-w-[720px]">
                <blockquote id="active-review-text" ref={quoteRef} className={`review-text font-display text-[22px] leading-[1.42] text-[#f0e5d7] md:text-[26px] ${expanded ? "review-text--expanded" : ""}`}>
                  „<Quote review={review} />”
                </blockquote>
                {(clipped || expanded) && (
                  <button type="button" aria-expanded={expanded} aria-controls="active-review-text" onClick={() => setExpanded(!expanded)} className="mt-1 min-h-9 text-xs font-medium text-[#c6a875] underline decoration-[#c6a875]/35 underline-offset-4 hover:text-[#f0e5d7] focus-visible:outline focus-visible:outline-gold">
                    {expanded ? t("reviews.readLess") : t("reviews.readFull")}
                  </button>
                )}
                <figcaption className="mt-3 text-[14px] font-medium text-[#c4b8aa]">{review.name}</figcaption>
              </figure>
            </div>

            {count > 1 && (
              <>
                <button type="button" className="review-arrow review-previous" aria-label={t("reviews.previous")} onClick={() => step(-1)}><ArrowLeft size={18} strokeWidth={1.5} aria-hidden="true" /></button>
                <button type="button" className="review-arrow review-next" aria-label={t("reviews.next")} onClick={() => step(1)}><ArrowRight size={18} strokeWidth={1.5} aria-hidden="true" /></button>
              </>
            )}

            <div className="review-meta">
              {count > 1 && <span className="text-xs tabular-nums text-[#c4b8aa]" aria-live="polite">{index + 1} / {count}</span>}
              <a href={contact?.booksyUrl || BOOKSY_URL} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-9 items-center gap-1.5 text-[13px] font-medium text-[#c6a875] underline decoration-[#c6a875]/35 underline-offset-4 hover:text-[#f0e5d7] focus-visible:outline focus-visible:outline-gold sm:text-sm">
                {t("reviews.externalLink")}<ArrowUpRight size={14} strokeWidth={1.5} aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
