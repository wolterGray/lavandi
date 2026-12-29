import { useEffect, useRef, useState } from "react";
import Button from "./Button";
import { useTranslation } from "../i18n/LanguageProvider";
import { useContent } from "../context/ContentProvider";
import { ANALYTICS_CONSENT_GRANTED, configureAnalytics, resolveGaId, trackAnalyticsEvent } from "../utils/analytics";

const LS_KEY = "nuar_consent";
const FOCUSABLE = 'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])';

export default function ConsentBanner() {
  const { t } = useTranslation();
  const { siteSettings } = useContent();
  const gaId = resolveGaId(siteSettings);
  const [visible, setVisible] = useState(false);
  const dialogRef = useRef(null);

  useEffect(() => {
    const saved = localStorage.getItem(LS_KEY);
    if (!saved) setVisible(true);
    if (saved === "granted" && gaId) {
      if (window.gtag) {
        window.gtag("consent", "update", { ad_storage: "granted", analytics_storage: "granted" });
      }
      configureAnalytics(gaId);
    }
  }, [gaId]);

  useEffect(() => {
    if (!visible || !dialogRef.current) return;
    const dialog = dialogRef.current;
    const focusable = dialog.querySelectorAll(FOCUSABLE);
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    first?.focus();
    const onKeyDown = (event) => {
      if (event.key !== "Tab" || focusable.length === 0) return;
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first?.focus();
      }
    };
    dialog.addEventListener("keydown", onKeyDown);
    return () => dialog.removeEventListener("keydown", onKeyDown);
  }, [visible]);

  const accept = () => {
    localStorage.setItem(LS_KEY, "granted");
    if (window.gtag && gaId) {
      window.gtag("consent", "update", { ad_storage: "granted", analytics_storage: "granted" });
      configureAnalytics(gaId);
      window.dispatchEvent(new Event(ANALYTICS_CONSENT_GRANTED));
      trackAnalyticsEvent("consent_accept", gaId, { consent_surface: "banner" });
    }
    setVisible(false);
  };

  const deny = () => {
    localStorage.setItem(LS_KEY, "denied");
    if (window.gtag) {
      window.gtag("consent", "update", { ad_storage: "denied", analytics_storage: "denied" });
      // No custom measurement event is sent after the visitor declines analytics.
    }
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div className="fixed inset-x-0 bottom-0 z-[1000] px-4 pb-4">
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="consent-title"
        aria-describedby="consent-desc"
        className="mx-auto max-w-3xl rounded-card bg-surface p-5 shadow-spa-hover sm:p-6"
      >
        <h3 id="consent-title" className="mb-2 text-sm font-bold text-milk">
          {t("consent.title")}
        </h3>
        <p id="consent-desc" className="text-sm leading-relaxed text-stone">
          {t("consent.description")}
        </p>
        <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center">
          <Button onClick={accept} size="sm">
            {t("consent.accept")}
          </Button>
          <Button onClick={deny} variant="secondary" size="sm">
            {t("consent.deny")}
          </Button>
          <a
            href="/polityka-prywatnosci.html"
            className="text-sm text-stone underline underline-offset-4 transition hover:text-gold sm:ml-auto"
            rel="noopener"
          >
            {t("consent.privacy")}
          </a>
        </div>
      </div>
    </div>
  );
}
