import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import SiteImage from "../../ui/SiteImage";
import Container from "../../ui/Container";
import SectionTitle from "../../ui/SectionTitle";
import ScrollAnimationWrapper from "../../ui/ScrollAnimationWrapper";
import Button from "../../ui/Button";
import { useTranslation } from "../../i18n/LanguageProvider";
import { useContent } from "../../context/ContentProvider";

export default function TeamSections() {
  const { t, lang } = useTranslation();
  const { team, getLocaleSection, getTeamMemberContent } = useContent();
  const teamCopy = getLocaleSection(lang, "team", t("team"));
  const members = team.filter((person) => person?.active !== false);
  const [activeId, setActiveId] = useState(null);
  const activeMember = members.find((p) => p.id === activeId);
  const trackRef = useRef(null);
  const triggerRef = useRef(null);
  const dialogRef = useRef(null);
  const reducedMotion = useReducedMotion();
  const [navigation, setNavigation] = useState({ previous: false, next: false });

  const measureTrack = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    const previous = track.scrollLeft > 2;
    const next = track.scrollLeft + track.clientWidth < track.scrollWidth - 2;
    setNavigation((current) => current.previous === previous && current.next === next ? current : { previous, next });
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const observer = new ResizeObserver(measureTrack);
    observer.observe(track);
    measureTrack();
    return () => observer.disconnect();
  }, [measureTrack, members.length]);

  const moveGallery = (direction) => {
    const track = trackRef.current;
    if (!track?.firstElementChild) return;
    const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
    track.scrollBy({
      left: direction * (track.firstElementChild.getBoundingClientRect().width + gap),
      behavior: reducedMotion ? "instant" : "smooth",
    });
  };
  const activeContent = activeMember ? getTeamMemberContent(lang, activeMember, t) : null;

  useEffect(() => {
    if (!activeMember) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    dialogRef.current?.querySelector("button")?.focus({ preventScroll: true });
    const trigger = triggerRef.current;
    return () => {
      document.body.style.overflow = previousOverflow;
      trigger?.focus({ preventScroll: true });
    };
  }, [activeMember]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") setActiveId(null);
      if (e.key === "Tab" && dialogRef.current) {
        e.preventDefault();
        dialogRef.current.querySelector("button")?.focus();
      }
    };
    if (activeId) document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [activeId]);

  if (!members.length) return null;

  return (
    <section id="team" className="bg-transparent py-12 md:py-16">
      <Container>
        <ScrollAnimationWrapper>
          <SectionTitle label={teamCopy.label} description={teamCopy.description} className="!mb-0">
            {teamCopy.title}
          </SectionTitle>
        </ScrollAnimationWrapper>

        <div className="mx-auto mt-8 max-w-[1024px] md:mt-10">
          <ul
            ref={trackRef}
            onScroll={measureTrack}
            aria-label={teamCopy.label}
            className="flex snap-x snap-mandatory gap-5 overflow-x-auto overscroll-x-contain pb-2 [justify-content:safe_center] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:gap-8"
          >
            {members.map((person) => {
              const member = getTeamMemberContent(lang, person, t);
              const specialty = member.specialties?.[0];
              return (
                <li
                  key={person.id}
                  className={`min-w-0 max-w-[320px] shrink-0 snap-start ${members.length === 1 ? "basis-full" : "basis-[calc(100%-2.5rem)] sm:basis-[calc((100%-2rem)/2)] lg:basis-[calc((100%-4rem)/3)]"}`}
                >
                  <button
                    type="button"
                    onClick={(event) => {
                      triggerRef.current = event.currentTarget;
                      setActiveId(person.id);
                    }}
                    className="group flex h-full w-full cursor-pointer flex-col text-left focus-visible:outline focus-visible:outline-1 focus-visible:-outline-offset-2 focus-visible:outline-gold"
                    aria-label={t("team.learnMoreAbout", { name: person.name })}
                  >
                    <div className="relative aspect-[4/5] w-full overflow-hidden">
                      <SiteImage
                        src={person.img}
                        alt={person.name}
                        fill
                        className="object-cover object-top motion-reduce:!transition-none [@media(hover:hover)]:motion-safe:group-hover:scale-[1.035]"
                        loading="lazy"
                      />
                    </div>
                    <div className="flex w-full flex-1 items-start justify-between gap-3 pb-4 pt-4 sm:pt-5">
                      <div className="min-w-0">
                        <h3 className="break-words font-display text-[27px] leading-tight text-milk sm:text-[30px]">{person.name}</h3>
                        <p className="mt-1 text-[14px] leading-relaxed text-gold sm:text-[15px]">{member.roleLabel}{specialty ? ` · ${specialty}` : ""}</p>
                      </div>
                      <ArrowUpRight aria-hidden="true" strokeWidth={1.4} className="mt-1 h-5 w-5 shrink-0 text-gold motion-safe:transition-transform motion-safe:group-hover:-translate-y-0.5 motion-safe:group-hover:translate-x-0.5" />
                    </div>
                    <span className="flex min-h-11 w-full items-center border-t border-gold/20 text-sm text-stone transition-colors group-hover:text-gold motion-reduce:transition-none">
                      {teamCopy.learnMore}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>

          {(navigation.previous || navigation.next) && (
            <div className="mt-3 flex justify-center gap-3">
              {[
                { direction: -1, enabled: navigation.previous, label: t("team.previous"), Icon: ArrowLeft },
                { direction: 1, enabled: navigation.next, label: t("team.next"), Icon: ArrowRight },
              ].map(({ direction, enabled, label, Icon }) => (
                <button
                  key={direction}
                  type="button"
                  aria-label={label}
                  disabled={!enabled}
                  onClick={() => moveGallery(direction)}
                  className="flex h-11 w-11 items-center justify-center border-b border-gold/30 text-gold transition-colors hover:border-gold disabled:cursor-default disabled:opacity-30 motion-reduce:transition-none"
                >
                  <Icon aria-hidden="true" strokeWidth={1.4} className="h-5 w-5" />
                </button>
              ))}
            </div>
          )}
        </div>
      </Container>

      <AnimatePresence>
        {activeMember && activeContent && (
          <>
            <motion.button type="button" aria-label={t("team.close")} className="fixed inset-0 z-50 bg-void/40 backdrop-blur-sm" initial={reducedMotion ? false : { opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={reducedMotion ? { duration: 0 } : undefined} onClick={() => setActiveId(null)} />
            <motion.div ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby="team-modal-title" initial={reducedMotion ? false : { opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: reducedMotion ? 0 : 16 }} transition={reducedMotion ? { duration: 0 } : undefined} className="fixed inset-x-4 top-[10%] z-50 mx-auto max-h-[80vh] max-w-lg overflow-y-auto rounded-card bg-surface p-6 sm:p-8">
              <div className="flex items-start gap-5">
                <div className="relative h-24 w-20 shrink-0 overflow-hidden rounded-card ring-1 ring-border/30">
                  <SiteImage
                    src={activeMember.img}
                    alt={activeMember.name}
                    fill
                    className="object-cover object-top"
                  />
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.14em] text-gold">{activeContent.roleLabel}</p>
                  <h3 id="team-modal-title" className="mt-1 font-display text-2xl text-milk">{activeMember.name}</h3>
                </div>
              </div>
              {activeContent.bio && <p className="mt-6 text-sm leading-relaxed text-stone">{activeContent.bio}</p>}
              {activeContent.specialties?.length > 0 && <div className="mt-6">
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-muted">{t("team.specialties")}</p>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {(activeContent.specialties ?? []).map((item) => (
                    <li key={item} className="rounded-pill border border-border/10 px-3 py-1 text-xs text-stone">{item}</li>
                  ))}
                </ul>
              </div>}
              <Button variant="secondary" size="sm" className="mt-8 w-full" onClick={() => setActiveId(null)}>{t("team.close")}</Button>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </section>
  );
}
