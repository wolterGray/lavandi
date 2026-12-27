import { useCallback, useEffect, useState } from "react";
import SiteImage from "../../ui/SiteImage";
import Container from "../../ui/Container";
import ScrollAnimationWrapper from "../../ui/ScrollAnimationWrapper";
import { useTranslation } from "../../i18n/LanguageProvider";
import { useContent } from "../../context/ContentProvider";

export default function GallerySection() {
  const { t } = useTranslation();
  const { gallery: galleryImages } = useContent();
  const [activeIndex, setActiveIndex] = useState(null);

  const closeLightbox = useCallback(() => setActiveIndex(null), []);

  useEffect(() => {
    if (activeIndex === null) return undefined;

    const onKeyDown = (event) => {
      if (event.key === "Escape") closeLightbox();
    };

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [activeIndex, closeLightbox]);

  const activeImage = activeIndex !== null ? galleryImages[activeIndex] : null;

  return (
    <>
      <section id="gallery" className="bg-transparent py-14 md:py-16">
        <Container>
          <ScrollAnimationWrapper>
            <div className="mx-auto max-w-5xl">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-gold">
                    {t("gallery.label")}
                  </p>
                  <h2 className="mt-2 font-display text-[1.75rem] leading-tight text-milk sm:text-3xl">
                    {t("gallery.title")}
                  </h2>
                </div>
                <p className="max-w-[16rem] text-sm leading-relaxed text-stone">{t("gallery.description")}</p>
              </div>

              <div className="mt-6 overflow-hidden rounded-card bg-transparent">
                <div className="grid auto-rows-[112px] grid-cols-2 gap-0 bg-transparent p-0 sm:auto-rows-[150px] sm:grid-cols-3 lg:auto-rows-[175px]">
                  {galleryImages.map((image, index) => (
                    <button
                      key={`${image.src}-${index}`}
                      type="button"
                      onClick={() => setActiveIndex(index)}
                      className={`group relative min-h-0 overflow-hidden bg-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-gold/50 ${index === 0 ? "col-span-2 row-span-2" : ""}`}
                      aria-label={t(`gallery.items.${image.altKey}`)}
                    >
                      <SiteImage
                        src={image.src}
                        alt={t(`gallery.items.${image.altKey}`)}
                        fill
                        className="object-cover group-hover:scale-[1.05]"
                        loading={index < 3 ? "eager" : "lazy"}
                      />
                      <span
                        aria-hidden="true"
                        className="absolute inset-0 bg-void/20 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                      />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </ScrollAnimationWrapper>
        </Container>
      </section>

      {activeImage && (
        <div
          className="gallery-lightbox fixed inset-0 z-[200] flex items-center justify-center bg-void/88 p-4 backdrop-blur-xl sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label={t(`gallery.items.${activeImage.altKey}`)}
          onClick={closeLightbox}
        >
          <button
            type="button"
            onClick={closeLightbox}
            className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full border border-white/15 text-lg text-milk/80 transition hover:border-gold/40 hover:text-gold sm:right-6 sm:top-6"
            aria-label={t("gallery.close")}
          >
            ×
          </button>
          <SiteImage
            src={activeImage.src}
            alt={t(`gallery.items.${activeImage.altKey}`)}
            wrapperClassName="max-h-[88vh] max-w-[min(920px,100%)]"
            className="max-h-[88vh] max-w-[min(920px,100%)] rounded-card object-contain shadow-spa-hover"
            onClick={(event) => event.stopPropagation()}
          />
        </div>
      )}
    </>
  );
}
