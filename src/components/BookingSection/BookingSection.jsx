import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, CalendarDays, Check, ChevronLeft, ChevronRight, Clock3, LoaderCircle } from "lucide-react";
import SiteImage from "../../ui/SiteImage";
import Container from "../../ui/Container";
import ScrollAnimationWrapper from "../../ui/ScrollAnimationWrapper";
import { useTranslation } from "../../i18n/LanguageProvider";
import { useContent } from "../../context/ContentProvider";
import Button from "../../ui/Button";
import { resolveGaId, trackAnalyticsEvent } from "../../utils/analytics";
import { fetchSiteBookingMasters, fetchSiteBookingSlots, submitSiteBookingRequest } from "../../utils/siteBookingApi";
import { defaultPhonePlaceholder, formatInternationalPhoneInput, validateInternationalPhoneInput } from "../../utils/internationalPhone";
import { updateStudioBrand } from "../../utils/studioBrand.mjs";
import { useSearchParams } from "react-router-dom";
import "./BookingSection.css";

const DAYS_IN_CAROUSEL = 28;
const DATE_SEARCH_BATCH_SIZE = 7;
const EN_PL_SERVICES = {
  "masaz-klasyczny": "Classic massage / Masaż klasyczny",
  "masaz-sportowy": "Sports massage / Masaż sportowy",
  "masaz-relaksacyjny": "Relaxing massage / Masaż relaksacyjny",
  "masaz-limfatyczny": "Lymphatic drainage / Masaż limfatyczny",
  "masaz-antycellulitowy": "Anti-cellulite massage / Masaż antycellulitowy",
  "masaz-twarzy-i-glowy": "Face & head massage / Masaż twarzy i głowy",
  "masaz-autorski": "Signature massage / Masaż autorski",
  "masaz-dla-dwojga": "Couples massage / Masaż dla dwojga",
};

const UK_EN_SERVICES = {
  "masaz-klasyczny": "Класичний масаж / Classic massage",
  "masaz-sportowy": "Спортивний масаж / Sports massage",
  "masaz-relaksacyjny": "Релаксуючий масаж / Relaxing massage",
  "masaz-limfatyczny": "Лімфодренажний масаж / Lymphatic drainage",
  "masaz-antycellulitowy": "Антицелюлітний масаж / Anti-cellulite massage",
  "masaz-twarzy-i-glowy": "Масаж обличчя та голови / Face & head massage",
  "masaz-autorski": "Авторський масаж / Signature massage",
  "masaz-dla-dwojga": "Масаж для двох / Couples massage",
};

const EN_PL_COPY = {
  anyMaster: "Any specialist / Dowolny specjalista",
  back: "Back / Wróć do terminu",
  callNow: "Call now / Zadzwoń teraz",
  date: "Choose a day / Wybierz dzień",
  dateLabel: "Date / Data",
  datePicker: "Other date / Inna data",
  dayStep: "Appointment / Termin",
  detailsStep: "Your details / Twoje dane",
  detailsSubtitle: "Enter your contact details so we can confirm your booking / Wprowadź swoje dane kontaktowe.",
  detailsTitle: "Your details / Twoje dane",
  disabledTitle: "Booking by phone / Rezerwacja telefoniczna",
  duration: "Duration / Czas trwania",
  durationLabel: "Duration / Czas trwania",
  durationUnit: "min",
  emailLabel: "E-mail",
  emailPlaceholder: "name@example.com",
  fallback: "Need a different time? / Nie widzisz odpowiedniej godziny?",
  formIntro: "Choose a treatment and a convenient time. We will contact you to confirm the visit / Wybierz zabieg i dogodny termin.",
  master: "Specialist / Specjalista",
  nameLabel: "Name / Imię",
  namePlaceholder: "Enter name / Wpisz imię",
  next: "Continue / Dalej",
  noServices: "No bookable treatments / Brak dostępnych usług",
  noSlots: "No available times for this day / Brak wolnych terminów w tym dniu",
  couplesUnavailable: "For a couples massage, two specialists must be available at the same time. Call us to arrange a visit / Na masaż dla dwojga potrzebnych jest dwóch dostępnych specjalistów w tym samym czasie. Zadzwoń, aby ustalić wizytę.",
  noteLabel: "Notes / Uwagi",
  notePlaceholder: "Special requests or details / Uwagi dotyczące wizyty...",
  optional: "optional / opcjonalnie",
  phoneLabel: "Phone / Telefon",
  previousDates: "Previous dates",
  previousTimes: "Previous times",
  price: "Price / Cena",
  requestNote: "This is a booking request — the NUARR team will confirm your visit / Wizyta zostanie potwierdzona przez zespół NUARR.",
  sectionLabel: "RESERVATION",
  selectDateHint: "Choose a day to view available times / Wybierz dzień, aby zobaczyć godziny",
  selectMaster: "Choose specialist / Wybierz specjalistę",
  selectService: "Choose treatment / Wybierz zabieg",
  service: "Treatment / Usługa",
  showLess: "Show less / Pokaż mniej",
  showMore: "Show all times / Pokaż wszystkie godziny",
  slotsLoading: "Checking availability… / Sprawdzanie dostępności…",
  submitBtn: "Send request / Wyślij prośbę",
  submitting: "Sending... / Wysyłanie…",
  summary: "Your selection / Twój wybór",
  summaryEyebrow: "YOUR RESERVATION / TWOJA REZERWACJA",
  time: "Available times / Dostępne godziny",
  timeLabel: "Time / Godzina",
  title: "Reserve a moment for yourself",
  nextDates: "Next dates",
  nextTimes: "Next times",
  viaBooksy: "Open Booksy / Otwórz Booksy"
};

const UK_EN_COPY = {
  anyMaster: "Будь-який спеціаліст / Any specialist",
  back: "Назад до терміну / Back to appointment",
  callNow: "Зателефонувати / Call now",
  date: "Оберіть день / Choose a day",
  dateLabel: "Дата / Date",
  datePicker: "Інша дата / Other date",
  dayStep: "Термін / Appointment",
  detailsStep: "Ваші дані / Your details",
  detailsSubtitle: "Введіть контактні дані, щоб ми могли підтвердити запис / Enter your contact details so we can confirm your booking.",
  detailsTitle: "Ваші дані / Your details",
  disabledTitle: "Запис телефоном / Booking by phone",
  duration: "Тривалість / Duration",
  durationLabel: "Тривалість / Duration",
  durationUnit: "хв",
  emailLabel: "E-mail",
  emailPlaceholder: "name@example.com",
  fallback: "Потрібен інший час? / Need a different time?",
  formIntro: "Оберіть послугу та зручний час. Ми зв'яжемося з вами для підтвердження запису / Choose a treatment and a convenient time.",
  master: "Спеціаліст / Specialist",
  nameLabel: "Ім'я / Name",
  namePlaceholder: "Введіть ім'я / Enter name",
  next: "Далі / Continue",
  noServices: "Немає доступних послуг / No bookable treatments",
  noSlots: "На цей день немає вільного часу / No available times for this day",
  couplesUnavailable: "Для масажу для двох потрібні два вільні спеціалісти одночасно. Зателефонуйте, щоб узгодити візит / For a couples massage, two specialists must be available at the same time. Call us to arrange a visit.",
  noteLabel: "Примітки / Notes",
  notePlaceholder: "Побажання або деталі запису / Special requests or details...",
  optional: "необов'язково / optional",
  phoneLabel: "Телефон / Phone",
  previousDates: "Попередні дати / Previous dates",
  previousTimes: "Попередній час / Previous times",
  price: "Ціна / Price",
  requestNote: "Це запит на запис — команда NUARR підтвердить ваш візит / This is a booking request — the NUARR team will confirm your visit.",
  sectionLabel: "БРОНЮВАННЯ",
  selectDateHint: "Оберіть день, щоб переглянути вільний час / Choose a day to view available times",
  selectMaster: "Оберіть спеціаліста / Choose specialist",
  selectService: "Оберіть послугу / Choose treatment",
  service: "Послуга / Treatment",
  showLess: "Показати менше / Show less",
  showMore: "Показати весь час / Show all times",
  slotsLoading: "Перевіряємо доступність… / Checking availability…",
  submitBtn: "Надіслати запит / Send request",
  submitting: "Надсилаємо... / Sending...",
  summary: "Ваш вибір / Your selection",
  summaryEyebrow: "ВАШЕ БРОНЮВАННЯ / YOUR RESERVATION",
  time: "Доступний час / Available times",
  timeLabel: "Час / Time",
  title: "Забронюйте мить для себе",
  nextDates: "Наступні дати / Next dates",
  nextTimes: "Наступний час / Next times",
  viaBooksy: "Відкрити Booksy / Open Booksy",
};
const LOCALES = { pl: "pl-PL", en: "en-GB", uk: "uk-UA" };
const DATE_LABELS = {
  en: {
    weekdays: ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"],
    months: ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"],
  },
  pl: {
    weekdays: ["NIE", "PON", "WTO", "ŚRO", "CZW", "PIĄ", "SOB"],
    months: ["STY", "LUT", "MAR", "KWI", "MAJ", "CZE", "LIP", "SIE", "WRZ", "PAŹ", "LIS", "GRU"],
  },
  uk: {
    weekdays: ["НЕД", "ПОН", "ВІВ", "СЕР", "ЧЕТ", "ПТН", "СУБ"],
    months: ["СІЧ", "ЛЮТ", "БЕР", "КВІ", "ТРА", "ЧЕР", "ЛИП", "СЕР", "ВЕР", "ЖОВ", "ЛИС", "ГРУ"],
  },
};

function getBilingualDateLabel(date, type, language) {
  const index = type === "weekdays" ? date.getDay() : date.getMonth();
  const primaryLanguage = language === "uk" ? "uk" : "pl";
  return `${DATE_LABELS[primaryLanguage][type][index]} / ${DATE_LABELS.en[type][index]}`;
}

function getAvailabilityErrorCopy(language, status) {
  if (status === 429) {
    return language === "uk" ? UK_EN_COPY.slotsLoading : EN_PL_COPY.slotsLoading;
  }
  return language === "uk"
    ? "Не вдалося перевірити доступність. Спробуйте ще раз / Could not check availability. Try again."
    : "Could not check availability. Try again / Nie udało się sprawdzić dostępności. Spróbuj ponownie.";
}

function toInputDate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}
function fromInputDate(value) {
  const [year, month, day] = String(value).split("-").map(Number);
  return new Date(year, month - 1, day);
}
function addDays(value, amount) {
  const date = typeof value === "string" ? fromInputDate(value) : new Date(value);
  date.setDate(date.getDate() + amount);
  return toInputDate(date);
}
function getTodayInputDate() { return toInputDate(new Date()); }
const isBookableDuration = (minutes) => Number.isInteger(minutes) && minutes >= 15 && minutes !== 75;

function getServiceDurations(service) {
  const options = service?.durations ?? (service?.time ?? []).map((minutes) => ({ minutes: Number(minutes) }));
  return options.filter(({ minutes }) => isBookableDuration(minutes));
}
function getBookingServiceOptions(services, bilingualServices, durationUnit) {
  const options = services.map((service) => ({
    ...service,
    label: updateStudioBrand(bilingualServices[service.slug] || service.title),
  }));
  const counts = new Map();
  for (const { label } of options) counts.set(label, (counts.get(label) ?? 0) + 1);

  return options.map((service) => {
    if (counts.get(service.label) < 2 || !service.durations?.length) return service;
    const durations = service.durations.map(({ minutes }) => minutes).join(", ");
    const prices = service.durations.map(({ price }) => price);
    const min = Math.min(...prices);
    const max = Math.max(...prices);
    const price = min === max ? min : `${min}–${max}`;
    return { ...service, label: `${service.label} · ${durations} ${durationUnit} · ${price} zł` };
  });
}
function normalizeSlotTime(value) { return String(value ?? "").trim().slice(0, 5); }
function getSlotKey(slot) { return `${slot.startTime}|${slot.master}`; }
const NORMALIZE_MASTER_DISPLAY = {
  "ольга": "Olha", "максим": "Max", "олексана": "Oksana", "оксана": "Oksana",
  "olga": "Olha", "max": "Max", "oleksana": "Oksana", "oksana": "Oksana",
};
function formatMasterDisplay(value) {
  const raw = String(value ?? "").trim();
  return NORMALIZE_MASTER_DISPLAY[raw.toLowerCase()] || raw;
}
function masterKey(value) {
  return formatMasterDisplay(value).trim().toLowerCase();
}
function sortMasters(masters, preferred = "Oksana") {
  const priority = { [masterKey(preferred)]: 0, oksana: 1, max: 2, olha: 3 };
  return [...new Set(masters)].sort((a, b) =>
    (priority[masterKey(a)] ?? 2) - (priority[masterKey(b)] ?? 2) ||
    String(a).localeCompare(String(b))
  );
}
function getSlotColumns() {
  if (typeof window === "undefined") return 8;
  if (window.innerWidth <= 360) return 2;
  if (window.innerWidth <= 768) return 3;
  if (window.innerWidth <= 900) return 4;
  return 8;
}
function Field({ children, className = "", id, label, optional }) {
  return <label className={`booking-field ${className}`.trim()} htmlFor={id}><span>{label}{optional ? <small>{optional}</small> : null}</span>{children}</label>;
}

export default function BookingSection({ isStandalone = false }) {
  const { t, lang, localizedServices } = useTranslation();
  const [searchParams] = useSearchParams();
  const { contact, siteSettings } = useContent();
  const isUkrainianMode = lang === "uk";
  const copy = isUkrainianMode ? UK_EN_COPY : EN_PL_COPY;
  const bilingualServices = isUkrainianMode ? UK_EN_SERVICES : EN_PL_SERVICES;
  const siteBookingEnabled = contact?.siteBookingEnabled !== false;
  const requestedServiceSlug = searchParams.get("service")?.trim() || "";
  const requestedDurationMinutes = searchParams.get("duration")?.trim() || "";
  const dateInputRef = useRef(null);
  const datesRef = useRef(null);
  const slotsRef = useRef(null);
  const dateSearchRequestRef = useRef(0);
  const [step, setStep] = useState(1);
  const [dateWindowStart, setDateWindowStart] = useState(getTodayInputDate);
  const [dateScroll, setDateScroll] = useState({ left: false, right: true });
  const [slotScroll, setSlotScroll] = useState({ left: false, right: false });
  const [slotColumns, setSlotColumns] = useState(getSlotColumns);
  const [knownMasters, setKnownMasters] = useState([]);
  const [servicesByMaster, setServicesByMaster] = useState({});
  const [bookingServicesByMaster, setBookingServicesByMaster] = useState(null);
  const [availabilityVersion, setAvailabilityVersion] = useState(0);
  const [form, setForm] = useState({ clientEmail: "", clientName: "", clientPhone: "", durationMinutes: requestedDurationMinutes, note: "", preferredDate: "", preferredMaster: "", preferredTime: "", serviceSlug: requestedServiceSlug });
  const [slots, setSlots] = useState([]);
  const [dateAvailability, setDateAvailability] = useState({});
  const [dateSearchLoading, setDateSearchLoading] = useState(false);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [slotsError, setSlotsError] = useState("");
  const [submitState, setSubmitState] = useState({ error: "", loading: false, success: false });

  useEffect(() => {
    fetchSiteBookingMasters()
      .then((data) => {
        const apiMasters = Array.isArray(data?.masters) && data.masters.length
          ? data.masters.map(formatMasterDisplay).filter(Boolean)
          : [];
        const configuredMaster = contact?.defaultBookingMaster?.trim() || "Oksana";
        const catalog = data?.bookingServicesByMaster || data?.servicesByMaster || {};
        const getMasterServices = (master) => Object.entries(catalog).find(([name]) =>
          masterKey(name) === masterKey(master)
        )?.[1] ?? [];
        const getSlug = (choice) => typeof choice === "string" ? choice : choice?.slug;
        // The existing public SEO URL stays stable; CRM may expose the treatment under its own slug.
        // Match the exact requested slug first, then the verified legacy alias if the current roster offers it.
        const aliases = { "masaz-relaksacyjny": "crm-service-4" };
        const hasSlug = (slug) => Boolean(slug) && apiMasters.some((master) =>
          getMasterServices(master).some((choice) => getSlug(choice) === slug)
        );
        const canonicalSlug = data?.bookingServicesByMaster && !hasSlug(requestedServiceSlug) && hasSlug(aliases[requestedServiceSlug])
          ? aliases[requestedServiceSlug]
          : requestedServiceSlug;
        const supportsService = (master, slug, duration = "") => {
          if (!slug) return true;
          return getMasterServices(master).some((choice) =>
            getSlug(choice) === slug && (!duration || typeof choice === "string" ||
              getServiceDurations(choice).some(({ minutes }) => String(minutes) === duration))
          );
        };
        const sortedMasters = sortMasters(apiMasters, configuredMaster);
        const preferredCandidates = [
          apiMasters.find((master) => masterKey(master) === masterKey(configuredMaster)),
          apiMasters.find((master) => masterKey(master) === "oksana"),
          ...apiMasters,
        ].filter(Boolean);
        const preferredMaster = preferredCandidates.find((master) =>
          supportsService(master, canonicalSlug, requestedDurationMinutes)
        ) || preferredCandidates.find((master) => supportsService(master, canonicalSlug))
          || preferredCandidates[0] || "";
        setKnownMasters(sortedMasters);
        if (data?.servicesByMaster && typeof data.servicesByMaster === "object") {
          setServicesByMaster(data.servicesByMaster);
        }
        if (data?.bookingServicesByMaster && typeof data.bookingServicesByMaster === "object") {
          setBookingServicesByMaster(data.bookingServicesByMaster);
        }
        if (preferredMaster) {
          setForm((current) => ({
            ...current,
            preferredMaster,
            durationMinutes: requestedDurationMinutes,
            serviceSlug: canonicalSlug || current.serviceSlug,
          }));
        }
      })
      .catch(() => {});
  }, [contact?.defaultBookingMaster, requestedDurationMinutes, requestedServiceSlug]);

  const availableServices = useMemo(() => {
    const masterKey = formatMasterDisplay(form.preferredMaster);
    const getMasterServices = (catalog) => Object.entries(catalog ?? {}).find(([name]) =>
      formatMasterDisplay(name) === masterKey
    )?.[1] ?? [];
    if (bookingServicesByMaster) {
      const services = getMasterServices(bookingServicesByMaster).map((service) => ({
        ...service,
        sourceTitle: service.title,
        title: localizedServices.find(({ slug }) => slug === service.slug)?.title || service.title,
      }));
      const currentService = localizedServices.find(({ slug }) => slug === form.serviceSlug);
      return currentService && !services.some(({ slug }) => slug === currentService.slug) ? [...services, currentService] : services;
    }
    const allowed = getMasterServices(servicesByMaster);
    return localizedServices.filter((service) => allowed.includes(service.slug) && getServiceDurations(service).length);
  }, [bookingServicesByMaster, form.preferredMaster, form.serviceSlug, localizedServices, servicesByMaster]);

  const serviceOptions = useMemo(
    () => getBookingServiceOptions(availableServices, bilingualServices, copy.durationUnit),
    [availableServices, bilingualServices, copy.durationUnit],
  );
  const selectedService = availableServices.find(({ slug }) => slug === form.serviceSlug)
    ?? localizedServices.find(({ slug }) => slug === form.serviceSlug)
    ?? null;
  const selectedServiceSlug = selectedService?.slug ?? "";
  const isCouplesService = selectedServiceSlug === "masaz-dla-dwojga";
  const selectedServiceApiName = selectedService?.sourceTitle ||
    EN_PL_SERVICES[selectedServiceSlug]?.split(" / ").at(-1) || selectedService?.title || "";
  const selectedServiceLabel = updateStudioBrand(bilingualServices[selectedService?.slug] || selectedService?.title);
  const durationOptions = useMemo(() => getServiceDurations(selectedService), [selectedService]);
  const selectedDuration = durationOptions.find(({ minutes }) => String(minutes) === form.durationMinutes);
  const selectedServiceId = selectedDuration?.serviceId;
  const dateOptions = useMemo(() => Array.from({ length: DAYS_IN_CAROUSEL }, (_, index) => addDays(dateWindowStart, index)), [dateWindowStart]);

  useEffect(() => {
    setForm((current) => {
      if (!current.serviceSlug) {
        if (!current.durationMinutes && !current.preferredTime) return current;
        return { ...current, durationMinutes: "", preferredTime: "" };
      }
      const valid = durationOptions.some((item) => String(item.minutes) === String(current.durationMinutes));
      if (!valid) {
        if (!current.durationMinutes && !current.preferredTime) return current;
        return { ...current, durationMinutes: "", preferredTime: "" };
      }
      return current;
    });
  }, [durationOptions]);
  useEffect(() => {
    if (!siteBookingEnabled || !selectedServiceSlug || !selectedDuration || !form.preferredMaster) {
      setDateSearchLoading(false);
      setDateAvailability({});
      return undefined;
    }

    const controller = new AbortController();
    const requestId = ++dateSearchRequestRef.current;
    const findNearestAvailableDate = async () => {
      setDateSearchLoading(true);
      setSlotsError("");
      setSlots([]);
      setDateAvailability({});
      setForm((current) => ({ ...current, preferredDate: "", preferredTime: "" }));

      try {
        const today = getTodayInputDate();
        for (let offset = 0; offset < DAYS_IN_CAROUSEL; offset += DATE_SEARCH_BATCH_SIZE) {
          const dates = Array.from(
            { length: Math.min(DATE_SEARCH_BATCH_SIZE, DAYS_IN_CAROUSEL - offset) },
            (_, index) => addDays(today, offset + index)
          );
          const results = await Promise.all(dates.map(async (preferredDate) => {
            try {
              const data = await fetchSiteBookingSlots({
                durationMinutes: Number(form.durationMinutes),
                preferredDate,
                preferredMaster: form.preferredMaster,
                serviceId: selectedServiceId,
                serviceName: selectedServiceApiName,
                serviceSlug: selectedServiceSlug,
              }, { signal: controller.signal });
              return { failed: false, preferredDate, slots: Array.isArray(data?.slots) ? data.slots : [] };
            } catch (error) {
              if (controller.signal.aborted) throw error;
              return { failed: true, preferredDate, slots: [] };
            }
          }));
          if (dateSearchRequestRef.current !== requestId) return;

          const successfulResults = results.filter((result) => !result.failed);
          setDateAvailability((current) => ({
            ...current,
            ...Object.fromEntries(successfulResults.map((result) => [result.preferredDate, result.slots.length > 0])),
          }));

          const nearest = successfulResults.find((result) => result.slots.length > 0);
          if (nearest) {
            setDateWindowStart(today);
            setForm((current) => ({ ...current, preferredDate: nearest.preferredDate, preferredTime: "" }));
            setDateSearchLoading(false);
            return;
          }
        }
      } catch {
        // An aborted search is expected when the selection changes quickly.
      } finally {
        if (!controller.signal.aborted && dateSearchRequestRef.current === requestId) setDateSearchLoading(false);
      }
    };

    findNearestAvailableDate();
    return () => controller.abort();
  }, [form.durationMinutes, form.preferredMaster, selectedDuration, selectedServiceApiName, selectedServiceId, selectedServiceSlug, siteBookingEnabled]);
  useEffect(() => {
    if (!siteBookingEnabled || !selectedServiceSlug || !selectedDuration || !form.preferredDate) { setSlots([]); return undefined; }
    const controller = new AbortController();
    setSlotsLoading(true); setSlotsError("");
    fetchSiteBookingSlots({ durationMinutes: Number(form.durationMinutes), preferredDate: form.preferredDate, preferredMaster: form.preferredMaster, serviceId: selectedServiceId, serviceName: selectedServiceApiName, serviceSlug: selectedServiceSlug }, { signal: controller.signal })
      .then((data) => {
        const rawSlots = Array.isArray(data?.slots) ? data.slots : [];
        const nextSlots = rawSlots.map((slot) => ({
          ...slot,
          master: formatMasterDisplay(slot.master),
        })).sort((a, b) => normalizeSlotTime(a.startTime).localeCompare(normalizeSlotTime(b.startTime)) || a.master.localeCompare(b.master));

        setSlots(nextSlots);
        setDateAvailability((current) => ({
          ...current,
          [form.preferredDate]: nextSlots.length > 0,
        }));
        const apiMasters = Array.isArray(data?.masters) && data.masters.length
          ? data.masters.map(formatMasterDisplay).filter(Boolean)
          : [...new Set(nextSlots.map((slot) => String(slot.master ?? "").trim()).filter(Boolean))];
        if (apiMasters.length) {
          setKnownMasters((current) => sortMasters([...current, ...apiMasters]));
        }
      })
      .catch((error) => {
        if (!controller.signal.aborted) {
          setSlots([]);
          setSlotsError(getAvailabilityErrorCopy(lang, error?.status));
        }
      })
      .finally(() => { if (!controller.signal.aborted) setSlotsLoading(false); });
    return () => controller.abort();
  }, [availabilityVersion, form.durationMinutes, form.preferredDate, form.preferredMaster, lang, selectedDuration, selectedServiceApiName, selectedServiceId, selectedServiceSlug, siteBookingEnabled]);

  const selectedSlot = slots.find((slot) => getSlotKey(slot) === form.preferredTime);
  const visibleSlots = useMemo(() => {
    if (form.preferredMaster) {
      return [...slots].sort(
        (a, b) =>
          normalizeSlotTime(a.startTime).localeCompare(normalizeSlotTime(b.startTime)) ||
          String(a.master).localeCompare(String(b.master))
      );
    }

    const bestByTime = new Map();
    for (const slot of slots) {
      const time = normalizeSlotTime(slot.startTime);
      const current = bestByTime.get(time);
      const slotPrice = Number(slot.finalPrice) || 0;
      const currentPrice = Number(current?.finalPrice) || 0;
      if (!current || slotPrice < currentPrice || (slotPrice === currentPrice && String(slot.master).localeCompare(String(current.master)) < 0)) {
        bestByTime.set(time, slot);
      }
    }

    return [...bestByTime.values()].sort((a, b) =>
      normalizeSlotTime(a.startTime).localeCompare(normalizeSlotTime(b.startTime))
    );
  }, [form.preferredMaster, slots]);
  const slotPages = useMemo(() => {
    const pageSize = slotColumns * 2;
    return Array.from({ length: Math.ceil(visibleSlots.length / pageSize) }, (_, index) => visibleSlots.slice(index * pageSize, (index + 1) * pageSize));
  }, [slotColumns, visibleSlots]);
  const hasMaster = Boolean(form.preferredMaster);
  const hasService = hasMaster && Boolean(selectedService);
  const hasDuration = hasService && Boolean(selectedDuration);
  const hasDate = hasDuration && Boolean(form.preferredDate);
  const hasTime = hasDate && Boolean(form.preferredTime && selectedSlot);
  const isAvailabilityLoading = dateSearchLoading || slotsLoading;
  const isReadyForDetails = hasTime && !slotsLoading;

  const hasName = form.clientName.trim().length >= 2;
  const isPhoneValid = validateInternationalPhoneInput(form.clientPhone).ok;
  const isReadyToSubmit = hasName && isPhoneValid && !submitState.loading;

  const slotFinalPrice = Number(selectedSlot?.finalPrice) || 0;
  const isSelectedSlotPremium = Number(selectedSlot?.premiumPercent) > 0 || Number(selectedSlot?.premiumAmount) > 0;
  const activePriceLabel = hasTime && slotFinalPrice > 0
    ? `${slotFinalPrice} zł`
    : "—";

  const updateField = (name, value) => {
    setSubmitState((current) => ({ ...current, error: "", success: false }));
    setForm((current) => {
      const next = {
        ...current,
        [name]: value,
        ...(["serviceSlug", "durationMinutes", "preferredDate", "preferredMaster"].includes(name) ? { preferredTime: "" } : null),
      };

      if (name === "serviceSlug") {
        next.durationMinutes = "";
        next.preferredDate = "";
      }
      if (name === "preferredMaster") {
        next.preferredDate = "";
      }

      return next;
    });
  };
  const handlePhoneChange = (event) => updateField("clientPhone", formatInternationalPhoneInput(event.target.value));
  const handleDurationChange = (minutes) => {
    setSubmitState((current) => ({ ...current, error: "", success: false }));
    setForm((current) => ({ ...current, durationMinutes: String(minutes), preferredDate: "", preferredTime: "" }));
  };
  const handleDateChange = (value) => {
    if (dateAvailability[value] === false) return;
    dateSearchRequestRef.current += 1;
    setDateSearchLoading(false);
    updateField("preferredDate", value);
    if (!dateOptions.includes(value)) setDateWindowStart(value);
  };
  const updateDateScroll = () => {
    const element = datesRef.current;
    if (!element) return;
    setDateScroll({ left: element.scrollLeft > 2, right: element.scrollLeft + element.clientWidth < element.scrollWidth - 2 });
  };
  const scrollDates = (direction) => datesRef.current?.scrollBy({ behavior: "smooth", left: direction * Math.max(260, datesRef.current.clientWidth * 0.8) });
  const updateSlotScroll = () => {
    const element = slotsRef.current;
    if (!element) return;
    setSlotScroll({ left: element.scrollLeft > 2, right: element.scrollLeft + element.clientWidth < element.scrollWidth - 2 });
  };
  const scrollSlots = (direction) => slotsRef.current?.scrollBy({ behavior: "smooth", left: direction * slotsRef.current.clientWidth });
  useEffect(() => {
    const handleResize = () => setSlotColumns(getSlotColumns());
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);
  useEffect(() => {
    slotsRef.current?.scrollTo({ left: 0 });
    const frame = window.requestAnimationFrame(updateSlotScroll);
    return () => window.cancelAnimationFrame(frame);
  }, [slotColumns, visibleSlots.length, form.preferredDate]);
  useEffect(() => {
    const frame = window.requestAnimationFrame(updateDateScroll);
    return () => window.cancelAnimationFrame(frame);
  }, [dateWindowStart]);
  useEffect(() => {
    if (!form.preferredDate) return;
    const selectedDate = datesRef.current?.querySelector(`[data-booking-date="${form.preferredDate}"]`);
    selectedDate?.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
  }, [form.preferredDate]);
  const validateSelection = () => {
    if (!form.preferredMaster) return copy.selectMaster;
    if (!selectedService || !form.serviceSlug) return t("booking.form.errorService");
    if (!selectedDuration) return t("booking.form.errorDuration");
    if (!form.preferredDate || !form.preferredTime) return t("booking.form.errorDateTime");
    if (!selectedSlot) return t("booking.form.errorSlot");
    return "";
  };

  const goToDetails = () => {
    const error = validateSelection();
    if (error) { setSubmitState({ error, loading: false, success: false }); return; }
    setSubmitState({ error: "", loading: false, success: false }); setStep(2);
  };
  const handleSubmit = async (event) => {
    event.preventDefault();
    if (step !== 2) { goToDetails(); return; }
    if (!isReadyToSubmit) return;
    const selectionError = validateSelection();
    if (selectionError) { setSubmitState({ error: selectionError, loading: false, success: false }); setStep(1); return; }
    const phone = validateInternationalPhoneInput(form.clientPhone);
    setSubmitState({ error: "", loading: true, success: false });
    try {
      await submitSiteBookingRequest({ clientEmail: form.clientEmail.trim(), clientName: form.clientName.trim(), clientPhone: phone.e164, durationMinutes: Number(form.durationMinutes), finalPrice: slotFinalPrice, locale: lang, note: form.note.trim(), preferredDate: form.preferredDate, preferredMaster: selectedSlot.master, preferredTime: selectedSlot.startTime, serviceId: selectedServiceId, serviceName: selectedServiceApiName, serviceSlug: selectedService.slug });
      setSubmitState({ error: "", loading: false, success: true });
      // A lead means the CRM accepted the request, not that the visit is confirmed or paid.
      // Do not send customer names, phone/email, notes, appointment times or other personal data.
      trackAnalyticsEvent("generate_lead", resolveGaId(siteSettings), {
        booking_service: selectedService.slug,
        booking_duration: Number(form.durationMinutes),
      });
    } catch {
      setForm((current) => ({ ...current, preferredTime: "" })); setSubmitState({ error: t("booking.form.errorSubmit"), loading: false, success: false }); setStep(1); setAvailabilityVersion((current) => current + 1);
    }
  };
  const resetAfterSuccess = () => {
    setSlots([]);
    setSlotsError("");
    setSubmitState({ error: "", loading: false, success: false }); setStep(1);
    setForm((current) => ({ ...current, clientEmail: "", clientName: "", clientPhone: "", note: "", preferredTime: "" }));
    setAvailabilityVersion((current) => current + 1);
  };
  const formattedDate = form.preferredDate ? new Intl.DateTimeFormat(LOCALES[lang] ?? LOCALES.pl, { day: "numeric", month: "long", year: "numeric" }).format(fromInputDate(form.preferredDate)) : "";
  const Shell = isStandalone ? "div" : ScrollAnimationWrapper;

  return (
    <section id="contact" className={`booking-section ${isStandalone ? "booking-section--standalone" : ""}`.trim()}>
      {!isStandalone ? <SiteImage src="/booking/booking.jpg" alt="" fill className="booking-section__image" loading="lazy" aria-hidden="true" /> : null}
      {!isStandalone ? <div className="booking-section__veil" /> : null}
      <Container className="booking-section__container"><Shell className="booking-shell">
        <header className="booking-intro">
          {!isStandalone && <p className="section-label text-gold">{copy.sectionLabel}</p>}
          <h2>{copy.title}</h2>
          {!isStandalone && <p>{copy.formIntro}</p>}
        </header>
        <form className="booking-panel" onSubmit={handleSubmit} noValidate>
          {!siteBookingEnabled ? (
            <div className="booking-state"><CalendarDays aria-hidden="true" /><h3>{copy.disabledTitle}</h3><p>{t("booking.disabledMessage")}</p><Button href={`tel:${contact.phone}`} size="lg">{copy.callNow}: {contact.phoneDisplay}</Button></div>
          ) : submitState.success ? (
            <div className="booking-state" role="status"><span className="booking-success-mark"><Check /></span><h3>{t("booking.form.successTitle")}</h3><p>{t("booking.form.successMessage")}</p><div className="booking-confirmation-card"><strong>{selectedServiceLabel}</strong><span>{formattedDate} · {selectedSlot?.startTime} · {formatMasterDisplay(selectedSlot?.master)}</span></div><Button size="sm" type="button" onClick={resetAfterSuccess}>{t("booking.form.successClose")}</Button></div>
          ) : <>
            <div className="booking-progress"><button className={step === 1 ? "is-active" : "is-complete"} type="button" onClick={() => setStep(1)}><span>{step === 2 ? <Check size={14} /> : "1"}</span>{copy.dayStep}</button><i /><button className={step === 2 ? "is-active" : ""} type="button" disabled={step === 1} onClick={() => setStep(2)}><span>2</span>{copy.detailsStep}</button></div>
            {step === 1 ? (
              <div className="booking-step">
                <div className="booking-selection-grid">
                  <Field id="booking-master" label={copy.master}>
                    <select id="booking-master" value={form.preferredMaster} onChange={(event) => updateField("preferredMaster", event.target.value)}>
                      <option value="" disabled hidden>{copy.selectMaster}</option>
                      {knownMasters.map((master) => <option key={master} value={master}>{formatMasterDisplay(master)}</option>)}
                    </select>
                  </Field>
                  <Field className={!hasMaster ? "booking-field--disabled" : ""} id="booking-service" label={copy.service}>
                    <select id="booking-service" disabled={!hasMaster || !availableServices.length} value={form.serviceSlug} onChange={(event) => updateField("serviceSlug", event.target.value)}>
                      <option value="" disabled hidden>{hasMaster && !availableServices.length ? copy.noServices : copy.selectService}</option>
                      {serviceOptions.map((service) => <option key={service.slug} value={service.slug}>{service.label}</option>)}
                    </select>
                  </Field>
                  <fieldset className={`booking-field booking-duration ${!hasService ? "booking-field--disabled" : ""}`}>
                    <legend>{copy.duration}</legend>
                    <div className="booking-segments">
                      {durationOptions.map((item) => (
                        <button
                          aria-pressed={hasService && String(item.minutes) === String(form.durationMinutes)}
                          className={hasService && String(item.minutes) === String(form.durationMinutes) ? "is-active" : ""}
                          disabled={!hasService}
                          key={item.minutes}
                          type="button"
                          onClick={() => handleDurationChange(item.minutes)}
                        >
                          <strong>{item.minutes}</strong>
                          <span>{copy.durationUnit}</span>
                        </button>
                      ))}
                    </div>
                  </fieldset>
                </div>
                <div className="booking-schedule">
                  <div className={`booking-schedule-block ${!hasDuration ? "booking-block--disabled" : ""}`}>
                    <div className="booking-block-heading"><div><span>01</span><h3>{copy.date}</h3></div><button className="booking-date-picker" disabled={!hasDuration} type="button" onClick={() => dateInputRef.current?.showPicker?.()}><CalendarDays size={17} />{copy.datePicker}<input disabled={!hasDuration} ref={dateInputRef} min={getTodayInputDate()} type="date" value={form.preferredDate} onChange={(event) => handleDateChange(event.target.value)} /></button></div>
                    <div className="booking-date-row"><button aria-label={copy.previousDates} disabled={!hasDuration || !dateScroll.left} type="button" onClick={() => scrollDates(-1)}><ChevronLeft /></button><div ref={datesRef} className="booking-date-strip" onScroll={updateDateScroll}>{dateOptions.map((dateValue) => { const date = fromInputDate(dateValue); const isSelected = form.preferredDate === dateValue; const availability = dateAvailability[dateValue]; const isUnavailable = availability === false; const isChecking = dateSearchLoading && availability === undefined; return <button aria-disabled={isUnavailable || isChecking} aria-pressed={isSelected} className={`${isSelected ? "is-active" : ""} ${isUnavailable ? "is-unavailable" : ""} ${isChecking ? "is-checking" : ""}`.trim()} data-booking-date={dateValue} disabled={!hasDuration || isUnavailable || isChecking} key={dateValue} type="button" onClick={() => handleDateChange(dateValue)}><span>{getBilingualDateLabel(date, "weekdays", lang)}</span><strong>{date.getDate()}</strong><small>{getBilingualDateLabel(date, "months", lang)}</small></button>; })}</div><button aria-label={copy.nextDates} disabled={!hasDuration || !dateScroll.right} type="button" onClick={() => scrollDates(1)}><ChevronRight /></button></div>
                  </div>
                  <div className={`booking-schedule-block ${!hasDate && !isAvailabilityLoading ? "booking-block--disabled" : ""} ${isAvailabilityLoading ? "is-loading" : ""}`.trim()}>
                    <div className="booking-block-heading booking-time-heading"><div><span>02</span><h3>{copy.time}</h3></div>{!isAvailabilityLoading ? <div className="booking-slot-controls"><button aria-label={copy.previousTimes} disabled={!hasDate || !slotScroll.left} type="button" onClick={() => scrollSlots(-1)}><ChevronLeft /></button><button aria-label={copy.nextTimes} disabled={!hasDate || !slotScroll.right} type="button" onClick={() => scrollSlots(1)}><ChevronRight /></button></div> : null}</div>
                    <div ref={slotsRef} className="booking-slots" aria-busy={isAvailabilityLoading} aria-live="polite" onScroll={updateSlotScroll}>{isAvailabilityLoading ? <div className="booking-slot-loading" role="status"><LoaderCircle aria-hidden="true" /><span>{copy.slotsLoading}</span></div> : !hasDate ? <div className="booking-empty"><Clock3 /><span>{copy.selectDateHint}</span></div> : !visibleSlots.length ? <div className="booking-empty"><Clock3 /><span>{slotsError || (isCouplesService ? copy.couplesUnavailable : copy.noSlots)}</span>{isCouplesService && !slotsError ? <Button href={`tel:${contact.phone}`} size="sm">{copy.callNow}: {contact.phoneDisplay}</Button> : null}</div> : slotPages.map((pageSlots, pageIndex) => <div className="booking-slot-page" key={`${form.preferredDate}-${pageIndex}`} style={{ "--booking-slot-columns": slotColumns }}>{pageSlots.map((slot) => { const slotKey = getSlotKey(slot); const active = form.preferredTime === slotKey; return <button aria-pressed={active} className={active ? "is-active" : ""} disabled={!hasDate} key={`${slot.master}-${slot.startTime}`} type="button" onClick={() => updateField("preferredTime", slotKey)}><strong>{normalizeSlotTime(slot.startTime)}</strong><span>{formatMasterDisplay(slot.master)}</span>{active ? <Check size={15} /> : null}</button>; })}</div>)}</div>
                  </div>
                </div>
                {submitState.error ? <p className="booking-error" role="alert">{submitState.error}</p> : null}
                <div className="booking-actions booking-actions--step-one">
                  <div className="booking-actions__price">
                    <span className="booking-actions__price-label">{copy.price}</span>
                    <strong className="booking-actions__price-value">{activePriceLabel}</strong>
                    {isSelectedSlotPremium ? <small className="booking-actions__premium">Premium godziny</small> : null}
                  </div>
                  <Button disabled={!isReadyForDetails} size="lg" type="button" onClick={goToDetails}>{copy.next}<ChevronRight size={17} /></Button>
                </div>
              </div>
            ) : (
              <div className="booking-step booking-step--details">
                <button className="booking-back" type="button" onClick={() => setStep(1)}>
                  <ChevronLeft size={16} />
                  <span>{copy.back}</span>
                </button>

                <div className="booking-details-grid">
                  <div className="booking-contact-col">
                    <header className="booking-details-header">
                      <h2>{copy.detailsTitle}</h2>
                      <p>{copy.detailsSubtitle}</p>
                    </header>

                    <div className="booking-contact-fields">
                      <div className="booking-contact-row">
                        <Field id="booking-name" label={copy.nameLabel}>
                          <input
                            id="booking-name"
                            autoComplete="given-name"
                            placeholder={copy.namePlaceholder}
                            value={form.clientName}
                            onChange={(event) => updateField("clientName", event.target.value)}
                          />
                        </Field>

                        <Field
                          className={!hasName ? "booking-field--disabled" : ""}
                          id="booking-phone"
                          label={copy.phoneLabel}
                        >
                          <input
                            id="booking-phone"
                            autoComplete="tel"
                            disabled={!hasName}
                            inputMode="tel"
                            placeholder={defaultPhonePlaceholder(lang)}
                            value={form.clientPhone}
                            onChange={handlePhoneChange}
                          />
                        </Field>
                      </div>

                      <Field
                        className={!hasName ? "booking-field--disabled" : ""}
                        id="booking-email"
                        label={copy.emailLabel}
                        optional={copy.optional}
                      >
                        <input
                          id="booking-email"
                          autoComplete="email"
                          disabled={!hasName}
                          placeholder={copy.emailPlaceholder}
                          type="email"
                          value={form.clientEmail}
                          onChange={(event) => updateField("clientEmail", event.target.value)}
                        />
                      </Field>

                      <Field
                        className={!hasName ? "booking-field--disabled" : ""}
                        id="booking-note"
                        label={copy.noteLabel}
                        optional={copy.optional}
                      >
                        <input
                          id="booking-note"
                          autoComplete="off"
                          disabled={!hasName}
                          placeholder={copy.notePlaceholder}
                          type="text"
                          value={form.note}
                          onChange={(event) => updateField("note", event.target.value)}
                        />
                      </Field>
                    </div>
                  </div>

                  <aside className="booking-summary-col">
                    <div className="booking-summary-card">
                      <span className="booking-summary-card__eyebrow">{copy.summaryEyebrow}</span>
                      <h3 className="booking-summary-card__title">{selectedServiceLabel}</h3>

                      <dl className="booking-summary-card__list">
                        <div className="booking-summary-card__item">
                          <dt className="booking-summary-card__label">{copy.durationLabel}</dt>
                          <dd className="booking-summary-card__value">{form.durationMinutes} {copy.durationUnit}</dd>
                        </div>
                        <div className="booking-summary-card__item">
                          <dt className="booking-summary-card__label">{copy.dateLabel}</dt>
                          <dd className="booking-summary-card__value">{formattedDate}</dd>
                        </div>
                        <div className="booking-summary-card__item">
                          <dt className="booking-summary-card__label">{copy.timeLabel}</dt>
                          <dd className="booking-summary-card__value">{normalizeSlotTime(selectedSlot?.startTime) || form.preferredTime}</dd>
                        </div>
                        <div className="booking-summary-card__item">
                          <dt className="booking-summary-card__label">{copy.master}</dt>
                          <dd className="booking-summary-card__value">{formatMasterDisplay(selectedSlot?.master || form.preferredMaster)}</dd>
                        </div>
                      </dl>
                    </div>
                  </aside>
                </div>

                <div className="booking-actions booking-actions--step-two">
                  <div className="booking-actions__price">
                    <span className="booking-actions__price-label">{copy.price}</span>
                    <strong className="booking-actions__price-value">{activePriceLabel}</strong>
                    {isSelectedSlotPremium ? <small className="booking-actions__premium">Premium godziny</small> : null}
                  </div>
                  <Button
                    className="booking-submit-btn"
                    disabled={!isReadyToSubmit}
                    size="lg"
                    type="submit"
                  >
                    {submitState.loading ? copy.submitting : copy.submitBtn}
                    {!submitState.loading ? <ArrowRight size={17} /> : null}
                  </Button>
                </div>
              </div>
            )}
          </>}
        </form>
      </Shell></Container>
    </section>
  );
}
