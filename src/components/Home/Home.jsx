import { useState } from "react";
import { FaStar } from "react-icons/fa";
import { Autoplay, EffectFade } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import BookVisitButton from "../../ui/BookVisitButton";
import Container from "../../ui/Container";
import SiteImage from "../../ui/SiteImage";
import { useContent } from "../../context/ContentProvider";
import { useTranslation } from "../../i18n/LanguageProvider";
import { BOOKSY_URL } from "../../constants/theme";

import "swiper/css";
import "swiper/css/effect-fade";

function Home() {
  const { t, lang } = useTranslation();
  const { getHeroSlides } = useContent();
  const slides = getHeroSlides(lang, t("announcements.items") ?? []);
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);
  const activeSlide = slides[activeSlideIndex] ?? slides[0];

  return (
    <section id="home" className="relative z-[1] h-[58svh] min-h-[520px] max-h-[760px] overflow-hidden bg-[#0B060E] text-[#F4EEE8]">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_68%_48%,rgba(66,27,91,0.28),transparent_44%)]" aria-hidden="true" />

      <div className="pointer-events-none absolute inset-y-0 left-0 z-0 hidden w-[58%] overflow-hidden sm:block" aria-hidden="true">
        <SiteImage
          src="/NUARR-dark-purple-silk-poster.webp"
          alt=""
          fill
          loading="eager"
          fetchPriority="high"
          className="object-cover object-center opacity-75"
        />
        <div className="absolute inset-0 bg-[linear-gradient(90deg,transparent_0%,transparent_42%,rgba(11,6,14,0.34)_70%,#0B060E_100%)]" />
      </div>

      <div className="absolute inset-y-0 right-0 z-0 w-full overflow-hidden sm:w-[78%] lg:w-[72%]" aria-hidden="true">
        <Swiper
          className="h-full w-full"
          modules={[Autoplay, EffectFade]}
          effect="fade"
          fadeEffect={{ crossFade: true }}
          speed={1000}
          loop={slides.length > 1}
          autoplay={{ delay: 6500, disableOnInteraction: false }}
          onRealIndexChange={(swiper, realIndex) => {
            setActiveSlideIndex(realIndex ?? swiper.realIndex ?? 0);
          }}
        >
          {slides.map((slide, index) => (
            <SwiperSlide key={`${slide.title}-${slide.img}`}>
              <SiteImage
                src={slide.img}
                alt={slide.title}
                fill
                loading={index === 0 ? "eager" : "lazy"}
                fetchPriority={index === 0 ? "high" : "auto"}
                className="object-cover object-[60%_center] opacity-70 lg:object-center"
              />
            </SwiperSlide>
          ))}
        </Swiper>
      </div>

      <div
        className="pointer-events-none absolute inset-0 z-10 bg-[linear-gradient(180deg,rgba(11,6,14,0.2)_0%,rgba(11,6,14,0.12)_45%,rgba(11,6,14,0.78)_100%)] sm:bg-[linear-gradient(90deg,rgba(11,6,14,0.48)_0%,rgba(11,6,14,0.5)_24%,rgba(11,6,14,0.72)_40%,rgba(11,6,14,0.34)_58%,rgba(11,6,14,0.08)_78%,rgba(11,6,14,0.24)_100%),linear-gradient(0deg,rgba(11,6,14,0.58),transparent_48%,rgba(11,6,14,0.2))]"
        aria-hidden="true"
      />

      <Container className="relative z-20 flex h-full items-end pb-16 pt-28 sm:items-center sm:pb-12 lg:pt-24">
        <div className="max-w-[35rem]">
          <p className="mb-5 text-[10px] font-medium uppercase tracking-[0.3em] text-[#C6AA78] sm:text-xs">
            NUARR · WARSZAWA
          </p>
          <p
            key={`hero-title-${activeSlideIndex}-${activeSlide?.title ?? ""}`}
            className="mb-2 max-w-md font-display text-xl leading-tight text-[#F4EEE8]/90 animate-in fade-in duration-700 sm:text-2xl"
            aria-live="polite"
          >
            {activeSlide?.title}
          </p>
          <h1 className="max-w-[34rem] font-display text-[2.75rem] font-normal leading-[0.98] tracking-[-0.035em] text-[#F4EEE8] text-balance sm:text-6xl lg:text-[5.25rem]">
            Sztuka głębokiego relaksu.
          </h1>
          <p className="mt-6 max-w-sm font-sans text-base leading-relaxed text-[#d0c8c0] sm:text-lg">
            Masaż premium w sercu Warszawy.
          </p>
          <p
            key={activeSlide?.title ?? activeSlideIndex}
            className="mt-3 max-w-md text-sm leading-relaxed text-[#d0c8c0]/80 animate-in fade-in duration-700"
            aria-live="polite"
          >
            {activeSlide?.news}
          </p>

          <div className="mt-9 flex flex-col items-start gap-4 sm:flex-row sm:items-center">
            <BookVisitButton size="lg">Zarezerwuj wizytę</BookVisitButton>
            <a
              href="#services"
              className="inline-flex min-h-[48px] items-center justify-center border border-[#C6AA78]/55 px-6 py-3.5 text-[0.7rem] font-medium uppercase tracking-[0.16em] text-[#F4EEE8] transition-all duration-500 ease-luxury hover:border-[#C6AA78]/25 hover:bg-[#24132f]/80 hover:text-white"
            >
              Poznaj rytuały
            </a>
          </div>

          <a
            href={BOOKSY_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-8 inline-flex items-center gap-3 text-sm text-[#d0c8c0] transition-colors duration-500 hover:text-[#F4EEE8]"
          >
            <span className="flex gap-1 text-[#C6AA78]" aria-label="5 gwiazdek na Booksy">
              {Array.from({ length: 5 }, (_, index) => <FaStar key={index} className="h-3.5 w-3.5" aria-hidden="true" />)}
            </span>
            <span><strong className="font-medium text-[#F4EEE8]">5.0</strong> · Booksy</span>
          </a>
        </div>
      </Container>

      <div className="pointer-events-none absolute bottom-7 left-1/2 hidden -translate-x-1/2 items-center gap-3 text-[10px] uppercase tracking-[0.24em] text-[#d0c8c0]/70 sm:flex" aria-hidden="true">
        <span className="h-px w-8 bg-[#C6AA78]/60" />
        <span>Odkryj NUARR</span>
        <span className="h-px w-8 bg-[#C6AA78]/60" />
      </div>
    </section>
  );
}

export default Home;
