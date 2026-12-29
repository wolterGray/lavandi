import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import { ANALYTICS_CONSENT_GRANTED, configureAnalytics, resolveGaId, trackContactLink, trackPageView } from "../utils/analytics";

export function usePageAnalytics(siteSettings) {
  const location = useLocation();
  const gaId = resolveGaId(siteSettings);
  const lastView = useRef(null);

  useEffect(() => {
    if (!gaId) return;
    configureAnalytics(gaId);
  }, [gaId]);

  useEffect(() => {
    const path = `${location.pathname}${location.search}${location.hash}`;
    const key = `${gaId}|${path}`;
    const sendView = () => {
      if (lastView.current !== key && trackPageView(path, document.title, gaId)) {
        lastView.current = key;
      }
    };
    sendView();
    // The initial SPA page view otherwise goes missing when consent is granted after mount.
    window.addEventListener(ANALYTICS_CONSENT_GRANTED, sendView);
    return () => window.removeEventListener(ANALYTICS_CONSENT_GRANTED, sendView);
  }, [gaId, location.pathname, location.search, location.hash]);

  useEffect(() => {
    if (!gaId) return;
    const handleClick = (event) => {
      if (event.defaultPrevented || (event.type === "auxclick" && event.button !== 1)) return;
      const link = event.target instanceof Element ? event.target.closest("a[href]") : null;
      if (link) trackContactLink(link.getAttribute("href"), gaId);
    };
    document.addEventListener("click", handleClick);
    document.addEventListener("auxclick", handleClick);
    return () => {
      document.removeEventListener("click", handleClick);
      document.removeEventListener("auxclick", handleClick);
    };
  }, [gaId]);
}
