import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import pl from "./locales/pl.json";
import servicesDefault from "../data/services.json";
import { useContent } from "../context/ContentProvider";
import { getServiceSeo, hasCuratedSeo } from "../utils/serviceSeo";

export const LANGUAGES = [{ code: "pl", label: "PL", icon: "/lang-icon/pl.svg" }];

const messages = { pl };

const LanguageContext = createContext(null);

function getNested(obj, path) {
  return path.split(".").reduce((acc, key) => acc?.[key], obj);
}

function interpolate(str, vars = {}) {
  if (typeof str !== "string") return str;
  return str.replace(/\{\{(\w+)\}\}/g, (_, key) =>
    vars[key] !== undefined ? String(vars[key]) : `{{${key}}}`
  );
}

export function LanguageProvider({ children }) {
  const { services: servicesBase, getServiceTexts } = useContent();
  const [lang] = useState("pl");

  const setLang = useCallback(() => {}, []);

  useEffect(() => {
    document.documentElement.lang = "pl";
  }, [lang]);

  const t = useCallback(
    (key, vars) => {
      const value = getNested(messages.pl, key);
      if (typeof value === "string") return interpolate(value, vars);
      return value;
    },
    []
  );

  const localizedServices = useMemo(
    () =>
      servicesBase.map((service) => {
        const texts = getServiceTexts("pl", service.slug, t);
        const localized = {
          ...service,
          title: (texts?.title && typeof texts.title === "string" && texts.title.trim()) || service.title,
          desc: (texts?.desc && typeof texts.desc === "string" && texts.desc.trim()) || service.desc,
          seoTitle: (texts?.seoTitle && typeof texts.seoTitle === "string" && texts.seoTitle.trim()) || service.seoTitle,
          seoDescription: (texts?.seoDescription && typeof texts.seoDescription === "string" && texts.seoDescription.trim()) || service.seoDescription,
        };
        if (!hasCuratedSeo(service.slug)) return localized;
        const seo = getServiceSeo(localized, service);
        return { ...localized, seoTitle: seo.title, seoDescription: seo.description };
      }),
    [t, servicesBase, getServiceTexts]
  );

  const value = useMemo(
    () => ({ lang, setLang, t, localizedServices }),
    [lang, setLang, t, localizedServices]
  );

  return (
    <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
  );
}

export function useTranslation() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error("useTranslation must be used within LanguageProvider");
  return ctx;
}

export function getLocalizedService(slug) {
  const base = servicesDefault.find((s) => s.slug === slug);
  if (!base) return null;
  const msg = messages.pl;
  const item = msg.servicesItems?.[slug];
  return {
    ...base,
    title: item?.title ?? base.title,
    desc: item?.desc ?? base.desc,
    seoTitle: item?.seoTitle ?? base.seoTitle,
    seoDescription: item?.seoDescription ?? base.seoDescription,
  };
}
