export const DEFAULT_GA_ID = import.meta.env.VITE_GA_ID || "G-NYM3P4FJJE";

export function resolveGaId(siteSettings) {
  if (siteSettings?.analyticsEnabled === false) return null;
  const configured = siteSettings?.googleAnalyticsId?.trim();
  return configured || DEFAULT_GA_ID;
}

export function hasAnalyticsConsent() {
  try {
    return localStorage.getItem("nuar_consent") === "granted";
  } catch {
    return false;
  }
}

export const ANALYTICS_CONSENT_GRANTED = "nuarr:analytics-consent-granted";

// Analytics must never interrupt a booking or navigation, or send custom events without consent.
export function trackAnalyticsEvent(eventName, gaId, parameters = {}) {
  if (!gaId || typeof window.gtag !== "function" || !hasAnalyticsConsent()) return false;
  try {
    window.gtag("event", eventName, { ...parameters, send_to: gaId });
    return true;
  } catch {
    return false;
  }
}

export function trackPageView(path, title, gaId) {
  return trackAnalyticsEvent("page_view", gaId, {
    page_path: path,
    page_title: title,
  });
}

export function trackContactLink(href, gaId) {
  if (!href) return false;
  if (/^tel:/i.test(href)) return trackAnalyticsEvent("phone_click", gaId);
  try {
    const url = new URL(href, window.location.href);
    if (url.protocol === "https:" &&
        (url.hostname === "booksy.com" || url.hostname.endsWith(".booksy.com"))) {
      return trackAnalyticsEvent("booksy_click", gaId);
    }
  } catch {
    // Invalid hyperlink: ignore it without affecting navigation.
  }
  return false;
}

export function configureAnalytics(gaId) {
  if (!gaId || !window.gtag) return;
  window.gtag("config", gaId, { send_page_view: false });
}
