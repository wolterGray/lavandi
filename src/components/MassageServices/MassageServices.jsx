import {useCallback, useRef, useState} from "react";
import {Link, useNavigate} from "react-router-dom";
import SiteImage from "../../ui/SiteImage";
import Container from "../../ui/Container";
import {useTranslation} from "../../i18n/LanguageProvider";
import "./MassageServices.css";

function getFromPrice(service) {
  const idx = service.time.indexOf(60) >= 0 ? service.time.indexOf(60) : 0;
  const price = service.price[idx];
  return service.discount ? Math.round(price * (1 - service.discount / 100)) : price;
}

function getDuration(service) {
  const idx = service.time.indexOf(60) >= 0 ? service.time.indexOf(60) : 0;
  return service.time[idx];
}

function ServiceCard({service, index, onClick}) {
  const {t} = useTranslation();
  const navigate = useNavigate();
  const fromPrice = getFromPrice(service);
  const duration = getDuration(service);

  const handleClick = (event) => {
    const canNavigate = onClick?.(event) !== false;
    if (!canNavigate || event.defaultPrevented) return;
    event.preventDefault();
    navigate(`/uslugi/${service.slug}`);
  };

  return (
    <Link
      to={`/uslugi/${service.slug}`}
      className="massage-carousel-card group snap-start"
      onClick={handleClick}
      aria-label={service.title}>
      <div className="massage-carousel-image">
        <SiteImage
          src={service.img}
          alt={service.title}
          fill
          className="object-cover transition-transform duration-500 ease-luxury group-hover:scale-[1.035]"
          loading={index < 4 ? "eager" : "lazy"}
        />
      </div>
      <h3 className="massage-carousel-title mt-4 font-display leading-[1.08]">
        {service.title}
      </h3>
      <p className="massage-carousel-price mt-2 text-sm font-semibold tracking-[0.02em]">
        {duration} {t("common.min")} · {t("services.from")} {fromPrice} {t("common.pln")}
      </p>
    </Link>
  );
}

export default function MassageServices({services = []}) {
  const {t} = useTranslation();
  const trackRef = useRef(null);
  const dragRef = useRef({active: false, startX: 0, startScrollLeft: 0, moved: false});
  const [isDragging, setIsDragging] = useState(false);
  const [progress, setProgress] = useState(0);

  const updateProgress = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    const maxScroll = track.scrollWidth - track.clientWidth;
    setProgress(maxScroll > 0 ? track.scrollLeft / maxScroll : 0);
  }, []);

  const scrollByPage = (direction) => {
    const track = trackRef.current;
    if (!track) return;
    track.scrollBy({left: direction * track.clientWidth * 0.82, behavior: "smooth"});
  };

  const handlePointerDown = (event) => {
    if (event.pointerType !== "mouse" || event.button !== 0) return;
    const track = trackRef.current;
    if (!track) return;
    dragRef.current = {
      active: true,
      startX: event.clientX,
      startScrollLeft: track.scrollLeft,
      moved: false,
    };
    setIsDragging(true);
  };

  const handlePointerMove = (event) => {
    const track = trackRef.current;
    const drag = dragRef.current;
    if (!track || !drag.active) return;
    const distance = event.clientX - drag.startX;
    if (Math.abs(distance) > 5) drag.moved = true;
    if (drag.moved) {
      if (!track.hasPointerCapture?.(event.pointerId)) {
        track.setPointerCapture?.(event.pointerId);
      }
      event.preventDefault();
      track.scrollLeft = drag.startScrollLeft - distance;
    }
  };

  const handlePointerUp = (event) => {
    const track = trackRef.current;
    if (track?.hasPointerCapture?.(event.pointerId)) track.releasePointerCapture(event.pointerId);
    dragRef.current.active = false;
    setIsDragging(false);
    updateProgress();
  };

  const preventDragClick = (event) => {
    if (dragRef.current.moved) {
      event.preventDefault();
      event.stopPropagation();
      dragRef.current.moved = false;
      return false;
    }
    dragRef.current.moved = false;
    return true;
  };

  return (
    <section id="services" className="section-padding bg-transparent">
      <Container>
        <div className="massage-carousel-header">
          <div className="mb-8 flex flex-col items-center gap-3 text-center md:mb-10">
            <p className="section-label">Masaże</p>
            <h2 className="section-heading text-balance">Nasze usługi</h2>
          </div>
          <div className="massage-carousel-controls flex items-center gap-5 sm:gap-7">
            <button
              type="button"
              className="massage-carousel-arrow"
              onClick={() => scrollByPage(-1)}
              aria-label={t("services.prev")}>
              <span aria-hidden="true">←</span>
            </button>
            <button
              type="button"
              className="massage-carousel-arrow"
              onClick={() => scrollByPage(1)}
              aria-label={t("services.next")}>
              <span aria-hidden="true">→</span>
            </button>
          </div>
        </div>

        <div
          ref={trackRef}
          className={`massage-carousel ${isDragging ? "is-dragging" : ""}`}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onScroll={updateProgress}>
          {services.map((service, index) => (
            <ServiceCard
              key={service.slug}
              service={service}
              index={index}
              onClick={preventDragClick}
            />
          ))}
        </div>

        <div className="massage-carousel-progress" aria-hidden="true">
          <span style={{left: `${progress * 76}%`}} />
        </div>
      </Container>
    </section>
  );
}
