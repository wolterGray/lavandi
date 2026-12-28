import { useRef, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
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
    ? <span className="text-gold" key={i}>{part}</span> : part);
}

export default function ReviewsSection() {
  const { t } = useTranslation();
  const { reviews } = useContent();
  const items = reviews.filter((review) => review?.text?.trim());
  const [selected, setSelected] = useState(null);
  const touch = useRef(null);
  const count = items.length;
  if (!count) return null;
  const index = selected === null ? Math.max(0, items.findIndex((review) => review.text.length > 80)) : selected % count;
  const step = (direction) => setSelected((index + direction + count) % count);
  const preview = (direction) => {
    if (count < 2 || (count === 2 && direction < 0)) return <div className="hidden md:block" />;
    const review = items[(index + direction + count) % count];
    return <button type="button" className="review-preview" onClick={() => step(direction)}>
      <span className="line-clamp-3 font-display text-lg leading-relaxed">„{review.text}”</span>
      <span className="mt-3 block text-xs">{review.name}</span>
    </button>;
  };
  return <section id="opinie" aria-label={t("reviews.label")} className="section-padding bg-cream">
    <Container>
      <SectionTitle label={t("reviews.label")}>{t("reviews.title")}</SectionTitle>
      <p className="flex items-center justify-center gap-2 text-sm text-stone">
        <FaStar className="text-gold" aria-hidden="true" />
        <strong className="text-milk">{t("reviews.rating")}</strong> · {t("reviews.count", { count: reviews.length })}
      </p>
      <div className="review-stage">
        {preview(-1)}
        <div className="review-stack" aria-live="polite"
          onTouchStart={(e) => { touch.current = e.touches.length === 1 ? [e.touches[0].clientX, e.touches[0].clientY] : null; }}
          onTouchCancel={() => { touch.current = null; }}
          onTouchEnd={(e) => {
            if (!touch.current) return;
            const dx = e.changedTouches[0].clientX - touch.current[0];
            const dy = e.changedTouches[0].clientY - touch.current[1];
            touch.current = null;
            if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) step(dx < 0 ? 1 : -1);
          }}>
          {items.map((review, i) => <figure key={i} aria-hidden={i !== index} className="review-quote">
            <blockquote className="font-display text-xl leading-relaxed text-milk sm:text-2xl">„<Quote review={review} />”</blockquote>
            <figcaption className="mt-5 text-sm text-stone">{review.name}</figcaption>
          </figure>)}
        </div>
        {preview(1)}
      </div>
      {count > 1 && <div className="flex items-center justify-center gap-5">
        <button className="review-arrow" aria-label="Poprzednia opinia" onClick={() => step(-1)}><ArrowLeft size={17} /></button>
        <span className="text-xs tabular-nums tracking-widest text-stone">{index + 1} / {count}</span>
        <button className="review-arrow" aria-label="Następna opinia" onClick={() => step(1)}><ArrowRight size={17} /></button>
      </div>}
      <div className="mt-6 text-center"><a href={BOOKSY_URL} target="_blank" rel="noreferrer" className="text-sm text-gold hover:underline">{t("reviews.seeAllOnBooksy", { count: reviews.length })}</a></div>
    </Container>
  </section>;
}
