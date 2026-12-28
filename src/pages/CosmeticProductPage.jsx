import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Link } from "react-router-dom";
import { Helmet } from "react-helmet";
import { ArrowRight, Check, ChevronLeft, Copy, Mail, Minus, Plus, X } from "lucide-react";
import Header from "../components/Header/Header";
import Footer from "../components/Footer/Footer";
import Container from "../ui/Container";
import Button from "../ui/Button";
import SiteImage from "../ui/SiteImage";
import ScrollAnimationWrapper from "../ui/ScrollAnimationWrapper";
import { useTranslation } from "../i18n/LanguageProvider";
import { isImageRef, IMAGE_VARIANT } from "../admin/siteImages";
import { EMAIL, PHONE, SITE_URL } from "../constants/theme";
import CosmeticProductGallery from "../components/CosmeticsSection/CosmeticProductGallery";
import {
  buildCosmeticOrderMailto,
  formatProductCategoryLabels,
  formatCosmeticPriceLabel,
  getCosmeticAvailability,
  getCosmeticPriceNumber,
  getCosmeticSchemaAvailability,
  getProductImages,
  COSMETICS_ROUTE,
} from "../components/CosmeticsSection/cosmeticsShared";
import { useImageSrc } from "../hooks/useImageSrc";
import { useContent } from "../context/ContentProvider";

function resolveOgImage(image) {
  if (!image || isImageRef(image) || image.startsWith("data:")) {
    return `${SITE_URL}/og-image.jpg`;
  }
  if (image.startsWith("http")) return image;
  return `${SITE_URL}${image}`;
}

function createOrderId(productId) {
  return `NUAR-${productId}-${Date.now().toString(36).toUpperCase()}`;
}

function ProductOrderModal({ product, contact, onClose }) {
  const { t } = useTranslation();
  const dialogRef = useRef(null);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [deliveryMethod, setDeliveryMethod] = useState("pickup");
  const [comment, setComment] = useState("");
  const [error, setError] = useState("");
  const [preparedOrder, setPreparedOrder] = useState(null);
  const [copied, setCopied] = useState(false);
  const [showCopy, setShowCopy] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    const trigger = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    dialog.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      dialog.close();
      document.body.style.overflow = previousOverflow;
      trigger?.focus({ preventScroll: true });
    };
  }, []);

  useEffect(() => {
    if (preparedOrder) {
      dialogRef.current.scrollTop = 0;
      dialogRef.current.querySelector("a[href^='mailto:']")?.focus({ preventScroll: true });
    }
  }, [preparedOrder]);

  const safeQuantity = Math.max(1, Number.parseInt(String(quantity), 10) || 1);
  const availability = getCosmeticAvailability(product, safeQuantity);
  const unitPriceLabel = formatCosmeticPriceLabel(product.price, t("common.pln"));
  const unitPrice = getCosmeticPriceNumber(product.price);
  const totalLabel = unitPrice != null
    ? formatCosmeticPriceLabel(String(unitPrice * safeQuantity), t("common.pln"))
    : unitPriceLabel;
  const availabilityLabel = availability.status === "IN_STOCK"
    ? t("cosmeticsOrder.inStock")
    : availability.status === "COMING_SOON"
      ? t("cosmeticsOrder.comingSoon")
      : availability.status === "OUT_OF_STOCK"
        ? t("cosmeticsOrder.outOfStock")
        : t("cosmeticsOrder.orderRequiredShort");
  const labelClass = "block text-[12px] font-medium text-[#c6a875]";
  const fieldClass = "mt-1.5 min-h-11 w-full rounded-[3px] border border-gold/25 bg-black/20 px-3 py-2.5 text-base text-[#f0e5d7] outline-none transition focus:border-gold focus-visible:ring-1 focus-visible:ring-gold/40 sm:text-sm";

  const handleQuantity = (next) => {
    setQuantity(Math.max(1, Number.parseInt(String(next), 10) || 1));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!name.trim()) {
      setError(t("cosmeticsOrder.nameRequired"));
      return;
    }
    if (phone.replace(/\D/g, "").length < 7) {
      setError(t("cosmeticsOrder.phoneRequired"));
      return;
    }
    if (!Number.isInteger(safeQuantity) || safeQuantity < 1) {
      setError(t("cosmeticsOrder.quantityRequired"));
      return;
    }
    setError("");
    const order = {
      orderId: createOrderId(product.id),
      name: name.trim(),
      phone: phone.trim(),
      quantity: safeQuantity,
      deliveryMethod,
      comment: comment.trim(),
    };
    const mailto = buildCosmeticOrderMailto(contact?.email || EMAIL, t, product, order);
    const params = new URLSearchParams(mailto.split("?")[1]);
    setPreparedOrder({
      mailto,
      recipient: contact?.email || EMAIL,
      contents: params.get("subject") + "\n\n" + params.get("body"),
    });
    // The existing mailto opens a draft, not a confirmed server submission.
    // Keep a visible fallback for visitors without a configured mail app.
    window.location.href = mailto;
  };

  const copyOrder = async () => {
    setShowCopy(true);
    try {
      await navigator.clipboard.writeText(preparedOrder.contents);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  return createPortal(
    <dialog
      ref={dialogRef}
      aria-labelledby="product-order-title"
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}
      className="fixed inset-0 m-auto max-h-[calc(100dvh-24px)] w-[calc(100%-24px)] max-w-[610px] overflow-y-auto overscroll-contain rounded-[5px] border border-[#c6a875]/30 bg-[#160f1a] p-0 text-[#f0e5d7] shadow-[0_20px_70px_rgba(0,0,0,0.5)] backdrop:bg-black/70 backdrop:backdrop-blur-sm sm:max-h-[calc(100dvh-48px)]"
    >
      <div>
        <div className="relative px-5 pb-4 pt-5 sm:px-7 sm:pt-6">
          <button type="button" aria-label={t("cosmeticsOrder.close")} onClick={onClose}
            className="absolute right-3 top-3 flex h-11 w-11 items-center justify-center text-[#c6a875] transition hover:text-[#f0e5d7] focus-visible:outline focus-visible:outline-1 focus-visible:outline-gold">
            <X className="h-5 w-5" strokeWidth={1.5} aria-hidden />
          </button>
          <p className="text-[11px] font-medium uppercase tracking-[0.15em] text-[#c6a875]">{t("cosmeticsOrder.label")}</p>
          <h2 id="product-order-title" className="mt-1.5 pr-12 font-display text-[30px] leading-tight sm:text-[34px]">{t("cosmeticsOrder.title")}</h2>
          <p className="mt-1.5 text-sm text-[#c4b8aa]">{t("cosmeticsOrder.payment")}</p>
        </div>

        {preparedOrder ? (
          <div className="border-t border-gold/20 px-5 pb-6 pt-5 sm:px-7">
            <p className="font-display text-[27px] leading-tight">{t("cosmeticsOrder.preparedTitle")}</p>
            <p className="mt-2 text-sm leading-relaxed text-[#c4b8aa]">{t("cosmeticsOrder.preparedBody")}</p>
            <p className="mt-3 break-all text-sm text-[#c6a875]">{preparedOrder.recipient}</p>
            <Button href={preparedOrder.mailto} size="lg" className="mt-5 w-full"><Mail className="h-4 w-4" aria-hidden />{t("cosmeticsOrder.openEmail")}</Button>
            <button type="button" onClick={copyOrder} className="mt-2 flex min-h-11 w-full items-center justify-center gap-2 text-sm text-[#c6a875] hover:text-[#f0e5d7] focus-visible:outline focus-visible:outline-gold">
              {copied ? <Check className="h-4 w-4" aria-hidden /> : <Copy className="h-4 w-4" aria-hidden />}
              {copied ? t("cosmeticsOrder.copied") : t("cosmeticsOrder.copyOrder")}
            </button>
            {showCopy && <textarea readOnly aria-label={t("cosmeticsOrder.copyOrder")} value={preparedOrder.contents} rows={5} className={fieldClass} />}
            <div className="mt-3 flex justify-between gap-3 border-t border-gold/20 pt-3">
              <button type="button" onClick={() => { setPreparedOrder(null); setCopied(false); setShowCopy(false); }} className="min-h-11 text-sm text-[#c4b8aa] hover:text-[#f0e5d7]">{t("cosmeticsOrder.editOrder")}</button>
              <a href={"tel:" + (contact?.phone || PHONE)} className="flex min-h-11 items-center text-sm text-[#c6a875]">{t("cosmeticsProductPage.contactPhone")}</a>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="space-y-4 px-5 pb-5 sm:px-7 sm:pb-6">
            <div className="flex items-center gap-3 border-y border-gold/20 py-3">
              <div className="relative h-[70px] w-[58px] shrink-0 overflow-hidden rounded-[2px] bg-[#eee6dc]">
                <SiteImage src={getProductImages(product)[0]} alt="" fill className="object-contain p-1" />
              </div>
              <div className="min-w-0">
                <p className="font-display text-[21px] leading-tight text-[#f0e5d7]">{product.name}</p>
                <p className="mt-1 text-[13px] text-[#c4b8aa]">{unitPriceLabel || "–"} · <span className="text-[#c6a875]">{availabilityLabel}</span></p>
              </div>
            </div>

            <div className="flex items-end justify-between gap-3">
              <div className="min-w-0">
                <span className={labelClass}>{t("cosmeticsOrder.quantity")}</span>
                <div className="mt-1.5 inline-grid grid-cols-[44px_42px_44px] overflow-hidden rounded-[3px] border border-gold/25 bg-black/20 sm:grid-cols-[44px_56px_44px]">
                  <button type="button" aria-label={t("cosmeticsOrder.decrease")} disabled={safeQuantity <= 1} onClick={() => handleQuantity(safeQuantity - 1)} className="flex min-h-11 items-center justify-center text-[#c6a875] hover:text-[#f0e5d7] disabled:opacity-35"><Minus className="h-4 w-4" aria-hidden /></button>
                  <input aria-label={t("cosmeticsOrder.quantity")} value={safeQuantity} onChange={(event) => handleQuantity(event.target.value)} inputMode="numeric" className="min-w-0 border-x border-gold/20 bg-transparent text-center text-base text-[#f0e5d7] outline-none focus-visible:ring-1 focus-visible:ring-gold/40 sm:text-sm" />
                  <button type="button" aria-label={t("cosmeticsOrder.increase")} onClick={() => handleQuantity(safeQuantity + 1)} className="flex min-h-11 items-center justify-center text-[#c6a875] hover:text-[#f0e5d7]"><Plus className="h-4 w-4" aria-hidden /></button>
                </div>
              </div>
              <div className="min-w-0 text-right">
                <p className={labelClass}>{t("cosmeticsOrder.total")}</p>
                <p className="mt-1 font-display text-[25px] leading-none text-[#c6a875]">{totalLabel || "–"}</p>
              </div>
            </div>

            <div className="grid gap-3 min-[370px]:grid-cols-2">
              <label className="min-w-0"><span className={labelClass}>{t("cosmeticsOrder.name")}</span><input value={name} onChange={(event) => setName(event.target.value)} autoComplete="name" required className={fieldClass} /></label>
              <label className="min-w-0"><span className={labelClass}>{t("cosmeticsOrder.phone")}</span><input type="tel" value={phone} onChange={(event) => setPhone(event.target.value)} autoComplete="tel" inputMode="tel" required className={fieldClass} /></label>
            </div>

            <div role="group" aria-label={t("cosmeticsOrder.deliveryMethod")}>
              <span className={labelClass}>{t("cosmeticsOrder.deliveryMethod")}</span>
              <div className="mt-1.5 grid grid-cols-2 gap-2">
                {["pickup", "delivery"].map((method) => (
                  <button key={method} type="button" aria-pressed={deliveryMethod === method} onClick={() => setDeliveryMethod(method)}
                    className={`min-h-11 rounded-[3px] border px-3 py-2 text-left text-[13px] leading-snug transition ${deliveryMethod === method ? "border-gold/65 bg-gold/10 text-[#f0e5d7]" : "border-gold/20 bg-black/20 text-[#c4b8aa] hover:border-gold/45"}`}>
                    {method === "pickup" ? t("cosmeticsOrder.pickup") : t("cosmeticsOrder.delivery")}
                  </button>
                ))}
              </div>
              {deliveryMethod === "pickup" && <p className="mt-2 text-[12px] leading-relaxed text-[#c4b8aa]">{contact?.street || "ul. Świętojerska 5/7"}, {contact?.city || "00-236 Warszawa"}</p>}
            </div>

            <label className="block">
              <span className={labelClass}>{t("cosmeticsOrder.comment")} <span className="font-normal text-[#c4b8aa]">({t("cosmeticsOrder.optional")})</span></span>
              <textarea value={comment} onChange={(event) => setComment(event.target.value)} rows={2} className={fieldClass + " min-h-[56px] resize-y"} />
            </label>

            <p className="border-t border-gold/20 pt-3 text-[12px] leading-relaxed text-[#c4b8aa]">
              {availability.status === "IN_STOCK" ? t("cosmeticsOrder.inStockNotice") : availability.status === "COMING_SOON" ? t("cosmeticsOrder.comingSoonNotice") : availability.status === "OUT_OF_STOCK" ? t("cosmeticsOrder.outOfStockNotice") : t("cosmeticsOrder.partialNotice")}
            </p>
            {error && <p className="text-sm text-red-200" role="alert">{error}</p>}
            <Button type="submit" size="lg" variant="booking" className="w-full !shadow-none">
              {t("cosmeticsOrder.prepareOrder")}<ArrowRight className="h-4 w-4" aria-hidden />
            </Button>
          </form>
        )}
      </div>
    </dialog>,
    document.body
  );
}

export default function CosmeticProductPage({ product }) {
  const { t, lang } = useTranslation();
  const { contact } = useContent();
  const [orderOpen, setOrderOpen] = useState(false);
  const { src: imageSrc } = useImageSrc(getProductImages(product)[0], { variant: IMAGE_VARIANT.full });
  const pageUrl = `${SITE_URL}${COSMETICS_ROUTE}/${product.id}`;
  const categoryLabel = formatProductCategoryLabels(t, product);
  const priceLabel = formatCosmeticPriceLabel(product.price, t("common.pln"));
  const priceValue = getCosmeticPriceNumber(product.price);
  const availability = getCosmeticAvailability(product);
  const canOrder = availability.status === "IN_STOCK";
  const isUnavailable = availability.status === "OUT_OF_STOCK";
  const stockLabel = availability.status === "COMING_SOON"
    ? t("cosmeticsOrder.comingSoon")
    : availability.stock > 0
    ? availability.isLowStock
      ? t("cosmeticsOrder.lowStock", { count: availability.stock })
      : t("cosmeticsOrder.inStock")
    : t("cosmeticsOrder.outOfStock");
  const phoneHref = `tel:${contact?.phone || PHONE}`;
  const title = t("cosmeticsProductPage.meta.title", { name: product.name });
  const description =
    product.description?.trim() ||
    t("cosmeticsProductPage.meta.descriptionFallback", { name: product.name });
  const productSchema = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description,
    image: resolveOgImage(imageSrc),
    url: pageUrl,
    sku: String(product.id),
    category: categoryLabel,
    brand: { "@type": "Brand", name: product.brand || "NUARR" },
    offers: priceValue == null ? undefined : {
      "@type": "Offer",
      url: pageUrl,
      price: String(priceValue),
      priceCurrency: "PLN",
      availability: getCosmeticSchemaAvailability(product),
      itemCondition: "https://schema.org/NewCondition",
      seller: {
        "@type": "Organization",
        name: "NUARR",
      },
    },
  };

  const navItems = [
    { label: t("nav.home"), path: "home" },
    { label: t("nav.services"), path: "services" },
    { label: t("nav.price"), path: "prices" },
    { label: t("nav.cosmetics"), to: COSMETICS_ROUTE },
    { label: t("nav.about"), path: "about" },
  ];

  return (
    <>
      <Helmet>
        <html lang={lang === "uk" ? "uk" : lang} />
        <title>{title}</title>
        <meta name="description" content={description} />
        <link rel="canonical" href={pageUrl} />
        <meta property="og:title" content={title} />
        <meta property="og:description" content={description} />
        <meta property="og:url" content={pageUrl} />
        <meta property="og:image" content={resolveOgImage(imageSrc)} />
        <script type="application/ld+json">
          {JSON.stringify(productSchema)}
        </script>
      </Helmet>

      <Header navItems={navItems} linkToHome />

      <Container className="pb-16 pt-5 sm:pt-6 lg:pt-7">
        <Link
          to={COSMETICS_ROUTE}
          className="inline-flex items-center gap-1.5 text-sm text-stone transition hover:text-gold"
        >
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          {t("cosmeticsProductPage.backToCatalog")}
        </Link>

        <div className="mt-4 grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-start">
          <ScrollAnimationWrapper direction="left">
            <div className="card-gradient-border relative overflow-visible rounded-card shadow-spa">
              {isUnavailable ? (
                <div className="pointer-events-none absolute right-0 top-5 z-20">
                  <span className="inline-flex min-h-[38px] items-center justify-center rounded-l-pill bg-gold px-5 text-center font-sans text-[10px] font-extrabold uppercase tracking-[0.14em] text-void shadow-spa sm:text-[11px]">
                    {stockLabel}
                  </span>
                </div>
              ) : null}
              <CosmeticProductGallery
                product={product}
                className={`min-h-[300px] w-full sm:min-h-[400px] lg:min-h-[460px] ${
                  isUnavailable ? "opacity-70 grayscale-[25%]" : ""
                }`}
              />
            </div>
          </ScrollAnimationWrapper>

          <ScrollAnimationWrapper direction="right" delay={0.1}>
            <div>
              <p className="section-label">{categoryLabel}</p>
              <div className="spa-divider !mx-0" />
              <h1 className="mt-4 font-display text-display-sm text-milk">{product.name}</h1>

              <dl className="mt-5 grid max-w-xl gap-3 border-y border-border/35 py-4 sm:grid-cols-4">
                {product.volume ? (
                  <div>
                    <dt className="text-[10px] font-bold uppercase tracking-[0.12em] text-muted">
                      {t("cosmeticsProductPage.volume")}
                    </dt>
                    <dd className="mt-1 text-sm font-semibold uppercase tracking-[0.08em] text-gold">
                      {product.volume}
                    </dd>
                  </div>
                ) : null}
                {priceLabel ? (
                  <div>
                    <dt className="text-[10px] font-bold uppercase tracking-[0.12em] text-muted">
                      {t("cosmeticsProductPage.price")}
                    </dt>
                    <dd className="mt-1 text-xl font-semibold text-milk">{priceLabel}</dd>
                  </div>
                ) : null}
                <div>
                  <dt className="text-[10px] font-bold uppercase tracking-[0.12em] text-muted">
                    {t("cosmeticsProductPage.productId")}
                  </dt>
                  <dd className="mt-1 text-sm uppercase tracking-[0.08em] text-stone">{product.id}</dd>
                </div>
                <div>
                  <dt className="text-[10px] font-bold uppercase tracking-[0.12em] text-muted">
                    {t("cosmeticsProductPage.stock")}
                  </dt>
                  <dd className="mt-1 text-sm uppercase tracking-[0.08em] text-stone">{availability.stock}</dd>
                </div>
              </dl>

              <p className={`mt-4 inline-flex rounded-[2px] border px-4 py-2 text-sm font-medium tracking-[0.04em] ${
                availability.status === "IN_STOCK"
                  ? "border-gold/30 bg-gold/[0.08] text-gold"
                  : availability.status === "COMING_SOON"
                    ? "border-gold/30 bg-gold/[0.08] text-gold"
                    : "border-border/60 bg-surface/70 text-stone"
              }`}>
                {stockLabel}
              </p>

              {product.description ? (
                <p className="mt-6 max-w-2xl text-base leading-relaxed text-stone">{product.description}</p>
              ) : null}

              {product.composition ? (
                <div className="mt-8 rounded-card border border-white/[0.025] bg-surface/60 p-5">
                  <h2 className="text-[10px] font-bold uppercase tracking-[0.14em] text-gold">
                    {t("cosmetics.compositionLabel")}
                  </h2>
                  <p className="mt-3 text-sm leading-relaxed text-stone">{product.composition}</p>
                </div>
              ) : null}

              <p className="mt-6 text-[10px] font-bold uppercase tracking-[0.12em] text-stone/80">
                {t("cosmetics.availableAtStudio")}
              </p>

              <div className="mt-8 flex flex-wrap gap-4">
                {canOrder ? (
                  <Button onClick={() => setOrderOpen(true)} size="lg">
                    {t("cosmeticsOrder.orderCta")}
                  </Button>
                ) : null}
                <Button href={phoneHref} variant="secondary" size="lg">
                  {t("cosmeticsProductPage.contactPhone")}
                </Button>
              </div>
            </div>
          </ScrollAnimationWrapper>
        </div>
      </Container>

      <Footer navItems={navItems} linkToHome />
      {orderOpen && (
        <ProductOrderModal key={product.id} product={product} contact={contact} onClose={() => setOrderOpen(false)} />
      )}
    </>
  );
}
