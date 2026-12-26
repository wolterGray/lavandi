import { useEffect, useState } from "react";
import { Link as RouterLink } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import LogoNuar from "../../ui/LogoNuar";
import Container from "../../ui/Container";
import { useTranslation } from "../../i18n/LanguageProvider";
import BookVisitButton from "../../ui/BookVisitButton";
import { PHONE, PHONE_DISPLAY } from "../../constants/theme";

function NavLink({ label, path, to, className, onClick, linkToHome, offset = -80 }) {
  const base = `cursor-pointer ${className ?? ""}`;
  if (to) {
    return (
      <RouterLink to={to} className={base} onClick={onClick}>
        {label}
      </RouterLink>
    );
  }
  if (linkToHome) {
    return (
      <a href={`/#${path}`} className={base} onClick={onClick}>
        {label}
      </a>
    );
  }
  const handleSectionClick = (event) => {
    const target = document.getElementById(path);
    if (!target) return;
    event.preventDefault();
    const top = target.getBoundingClientRect().top + window.scrollY + offset;
    window.scrollTo({ top, behavior: "smooth" });
    onClick?.(event);
  };

  return <a href={`/#${path}`} className={base} onClick={handleSectionClick}>{label}</a>;
}

export default function Header({
  navItems,
  linkToHome = false,
  hideBookButton = false,
}) {
  const { t } = useTranslation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    document.body.style.overflow = mobileMenuOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [mobileMenuOpen]);

  useEffect(() => {
    const onKey = (e) => { if (e.key === "Escape") setMobileMenuOpen(false); };
    if (mobileMenuOpen) document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [mobileMenuOpen]);

  return (
    <>
      <header
        className="relative z-50 h-[68px] w-full md:h-[70px] lg:h-[74px]"
      >
        <div
          className={`fixed inset-x-0 top-0 z-50 w-full transition-all duration-300 ${
            "bg-[rgba(12,12,14,0.65)] backdrop-blur-[12px] shadow-header border-b border-[rgba(197,160,89,0.1)]"
          }`}
        >
          <Container className="flex items-center justify-between gap-3 py-3.5 lg:py-4">
          <div className="w-[92px] shrink-0 sm:w-[108px]">
            {linkToHome ? (
              <RouterLink to="/"><LogoNuar className="block h-auto w-full !mb-0" /></RouterLink>
            ) : (
              <LogoNuar className="block h-auto w-full !mb-0" />
            )}
          </div>

          <nav className="hidden items-center gap-8 lg:flex" aria-label={t("nav.mainNav")}>
            {navItems.map(({ label, path, to }) => (
              <NavLink
                key={to ?? path}
                label={label}
                path={path}
                to={to}
                linkToHome={linkToHome}
                className="font-outfit text-[0.75rem] font-normal uppercase tracking-[0.14em] text-[#D8D4CE] transition hover:text-gold"
              />
            ))}
          </nav>

          <div className="flex items-center gap-2 sm:gap-3">
            {!hideBookButton && (
              <BookVisitButton size="sm" className="hidden border-[rgba(197,160,89,0.42)] bg-[rgba(12,12,14,0.55)] !text-[#F3F1ED] hover:border-gold hover:bg-[rgba(12,12,14,0.72)] hover:!text-[#F3F1ED] hover:brightness-100 md:inline-flex">
                {t("nav.book")}
              </BookVisitButton>
            )}
            <button
              type="button"
              className="inline-flex h-10 w-10 items-center justify-center rounded-[2px] border border-[rgba(255,255,255,0.08)] text-milk lg:hidden"
              onClick={() => setMobileMenuOpen(true)}
              aria-label={t("nav.menu")}
              aria-expanded={mobileMenuOpen}
            >
              <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
                <path strokeLinecap="round" d="M4 7h16M4 12h16M4 18h16" />
              </svg>
            </button>
          </div>
          </Container>
        </div>
      </header>

      <AnimatePresence>
        {mobileMenuOpen && (
          <>
            <motion.button
              aria-label={t("nav.close")}
              className="fixed inset-0 z-50 bg-void/70 backdrop-blur-sm"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileMenuOpen(false)}
            />
            <motion.nav
              role="dialog"
              aria-modal="true"
              initial={{ opacity: 0, x: "100%" }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: "100%" }}
              className="fixed inset-y-0 right-0 z-50 flex w-full max-w-sm flex-col border-l border-border bg-void p-6 shadow-spa-hover"
            >
              <div className="flex items-center justify-between gap-3">
                <LogoNuar className="w-[92px] !mb-0" />
                <div className="flex items-center gap-2">
                  <button type="button" aria-label={t("nav.close")} onClick={() => setMobileMenuOpen(false)} className="p-2 text-stone hover:text-milk">✕</button>
                </div>
              </div>
              <ul className="mt-10 flex flex-1 flex-col gap-4">
                {navItems.map(({ label, path, to }) => (
                  <li key={to ?? path}>
                    <NavLink label={label} path={path} to={to} linkToHome={linkToHome} onClick={() => setMobileMenuOpen(false)} className="font-outfit text-2xl font-medium uppercase tracking-[0.12em] text-milk" />
                  </li>
                ))}
              </ul>
              <div className="space-y-3 border-t border-border pt-6">
                <BookVisitButton className="w-full" onClick={() => setMobileMenuOpen(false)}>
                  {t("nav.bookVisit")}
                </BookVisitButton>
                <a href={`tel:${PHONE}`} className="block text-center text-sm text-stone">{PHONE_DISPLAY}</a>
              </div>
            </motion.nav>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
