const { mkdirSync, readFileSync, writeFileSync, existsSync } = require("fs");
const path = require("path");
const { getServiceSeo } = require("./serviceSeo.cjs");
const { readSnapshot } = require("./seoBuildData.cjs");

const ROOT = path.resolve(__dirname, "..");
const DIST = path.join(ROOT, "dist");
const SITE_URL = "https://nuarr.pl";
const HOME_TITLE = "Masaż Warszawa – NUARR | Masaż premium w centrum Warszawy";
const HOME_DESCRIPTION =
  "Masaż premium w centrum Warszawy przy ul. Świętojerskiej 5/7. Wybierz masaż klasyczny, relaksacyjny, sportowy lub rytuał dla dwojga i zarezerwuj online.";

function escapeHtml(value = "") {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function absoluteUrl(value) {
  if (!value || String(value).startsWith("dbimg:") || String(value).startsWith("data:")) {
    return `${SITE_URL}/og-image.jpg`;
  }
  return String(value).startsWith("http") ? value : `${SITE_URL}${value}`;
}

function jsonLd(value) {
  return JSON.stringify(value).replaceAll("<", "\\u003c");
}

function replaceHead(html, { title, description, canonical, image, robots = "index,follow", schema }) {
  const tags = [
    `<title>${escapeHtml(title)}</title>`,
    `<meta name="description" content="${escapeHtml(description)}">`,
    `<meta name="robots" content="${robots}">`,
    `<link rel="canonical" href="${escapeHtml(canonical)}">`,
    `<meta property="og:type" content="website">`,
    `<meta property="og:title" content="${escapeHtml(title)}">`,
    `<meta property="og:description" content="${escapeHtml(description)}">`,
    `<meta property="og:url" content="${escapeHtml(canonical)}">`,
    `<meta property="og:image" content="${escapeHtml(image || `${SITE_URL}/og-image.jpg`)}">`,
    `<meta property="og:locale" content="pl_PL">`,
    `<meta name="twitter:card" content="summary_large_image">`,
    schema ? `<script type="application/ld+json" data-react-helmet="true">${jsonLd(schema)}</script>` : "",
  ].filter(Boolean).join("\n  ");

  return html
    .replace('<html lang="en">', '<html lang="pl">')
    .replace(/\s*<title>[\s\S]*?<\/title>/i, "")
    .replace(/\s*<meta\s+name="description"[\s\S]*?>/i, "")
    .replace(/\s*<meta\s+name="robots"[\s\S]*?>/i, "")
    .replace(/\s*<link\s+rel="canonical"[\s\S]*?>/i, "")
    .replace(/\s*<meta\s+property="og:[\s\S]*?>/gi, "")
    .replace(/\s*<meta\s+name="twitter:[\s\S]*?>/gi, "")
    .replace("</head>", `  ${tags}\n</head>`);
}

function fallbackMarkup({ eyebrow = "NUARR · Warszawa", heading, text, links = [] }) {
  return `<main id="seo-fallback" style="min-height:100vh;background:#08060c;color:#e5dfd8;padding:clamp(32px,8vw,96px);font-family:Arial,sans-serif">
    <div style="max-width:960px;margin:0 auto">
      <p style="color:#b8956b;text-transform:uppercase;letter-spacing:.14em">${escapeHtml(eyebrow)}</p>
      <h1 style="max-width:850px;font-size:clamp(36px,6vw,72px);line-height:1.05;margin:24px 0">${escapeHtml(heading)}</h1>
      <p style="max-width:720px;color:#b8ada8;font-size:18px;line-height:1.7">${escapeHtml(text)}</p>
      ${links.length ? `<nav aria-label="Najważniejsze strony" style="display:flex;flex-wrap:wrap;gap:20px;margin-top:32px">${links.map(({ href, label }) => `<a href="${escapeHtml(href)}" style="color:#d6bb7d">${escapeHtml(label)}</a>`).join("")}</nav>` : ""}
    </div>
  </main>`;
}

function renderPage(template, config) {
  return replaceHead(template, config).replace('<div id="root"></div>', `<div id="root">${config.markup}</div>`);
}

function writeRoute(route, html) {
  const target = route === "/" ? path.join(DIST, "index.html") : path.join(DIST, `${route.replace(/^\//, "")}.html`);
  mkdirSync(path.dirname(target), { recursive: true });
  writeFileSync(target, html);
}

function productText(product, productTexts) {
  const pl = product?.texts?.pl || product?.pl || {};
  const cms = productTexts?.[product.id] || {};
  return {
    name: cms.name || pl.name || product.name || product.title || `Produkt ${product.id}`,
    description: cms.description || pl.description || product.description || "Produkt dostępny w studio NUARR w centrum Warszawy.",
  };
}

function uniqueProductCopies(cosmetics, productTexts) {
  const copies = cosmetics.map((product) => ({ product, copy: productText(product, productTexts) }));
  const nameCounts = new Map();
  copies.forEach(({ copy }) => {
    const key = copy.name.toLocaleLowerCase("pl");
    nameCounts.set(key, (nameCounts.get(key) || 0) + 1);
  });
  return copies.map(({ product, copy }) => {
    const duplicate = nameCounts.get(copy.name.toLocaleLowerCase("pl")) > 1;
    return {
      product,
      copy: {
        ...copy,
        heading: duplicate ? `${copy.name} (${product.id})` : copy.name,
        title: duplicate
          ? `${copy.name} (${product.id}) – Katalog NUARR Warszawa`
          : `${copy.name} – Katalog NUARR Warszawa`,
      },
    };
  });
}

const PRODUCT_CATEGORY_LABELS_PL = {
  "candles-aroma": "Świece i aromaty",
  "pro-cosmetics": "Kosmetyki profesjonalne",
  "supplements": "Suplementy diety",
  "anti-cellulite": "Pielęgnacja antycellulitowa",
  "gift-certificates": "Bony podarunkowe",
  "nuar-premium": "Produkty premium NUARR",
};

const LEGACY_CATEGORY_MAP = {
  oils: "pro-cosmetics",
  balms: "pro-cosmetics",
  creams: "pro-cosmetics",
  scrubs: "anti-cellulite",
  aroma: "candles-aroma",
  candles: "candles-aroma",
  incense: "candles-aroma",
  home: "supplements",
  "home-spa": "supplements",
  wraps: "anti-cellulite",
};

function getProductCategoryLabelPl(product) {
  const rawList = Array.isArray(product?.categories) && product.categories.length
    ? product.categories
    : product?.category != null && String(product.category).trim()
      ? [product.category]
      : [];

  const normalized = rawList
    .map((key) => {
      const trimmed = String(key ?? "").trim();
      return PRODUCT_CATEGORY_LABELS_PL[trimmed] ? trimmed : (LEGACY_CATEGORY_MAP[trimmed] || "pro-cosmetics");
    })
    .filter((key, idx, arr) => arr.indexOf(key) === idx);

  const keys = normalized.length ? normalized : ["pro-cosmetics"];
  return keys.map((key) => PRODUCT_CATEGORY_LABELS_PL[key] || "Kosmetyki profesjonalne").join(" · ");
}

function getProductPriceNumber(value) {
  const raw = String(value ?? "").trim().replace(/\s+/g, " ");
  if (!raw) return null;
  const match = raw.match(/^(\d+(?:[.,]\d{1,2})?)\s*(?:zł|zl|pln)?$/iu);
  if (!match) return null;
  const normalized = match[1].replace(",", ".");
  const num = Number(normalized);
  return Number.isFinite(num) ? num : null;
}

function getProductSchemaAvailability(product) {
  if (product?.availabilityStatus === "coming-soon") {
    return "https://schema.org/PreOrder";
  }
  const stock = Number.parseInt(String(product?.stock ?? "").trim(), 10);
  if (Number.isFinite(stock) && stock <= 0) {
    return "https://schema.org/OutOfStock";
  }
  return "https://schema.org/InStock";
}

async function main() {
  const templatePath = path.join(DIST, "index.html");
  if (!existsSync(templatePath)) throw new Error("dist/index.html does not exist; run Vite first");
  const template = readFileSync(templatePath, "utf8");
  const { services, cosmetics, productTexts, source } = readSnapshot();
  const productCopies = uniqueProductCopies(cosmetics, productTexts);
  const serviceLinks = services.map((service) => ({ href: `/uslugi/${service.slug}`, label: service.title }));

  writeRoute("/", renderPage(template, {
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
    canonical: `${SITE_URL}/`,
    markup: fallbackMarkup({
      heading: "Profesjonalny masaż w Warszawie — NUARR Massage",
      text: HOME_DESCRIPTION,
      links: [...serviceLinks, { href: "/booking", label: "Rezerwacja online" }, { href: "/katalog", label: "Katalog" }],
    }),
    schema: {
      "@context": "https://schema.org",
      "@type": "LocalBusiness",
      name: "NUARR Massage",
      url: SITE_URL,
      image: `${SITE_URL}/og-image.jpg`,
      telephone: "+48 452 402 006",
      address: {
        "@type": "PostalAddress",
        streetAddress: "ul. Świętojerska 5/7",
        postalCode: "00-236",
        addressLocality: "Warszawa",
        addressCountry: "PL",
      },
    },
  }));

  for (const service of services) {
    const canonical = `${SITE_URL}/uslugi/${service.slug}`;
    const seo = getServiceSeo(service);
    writeRoute(`/uslugi/${service.slug}`, renderPage(template, {
      title: seo.title,
      description: seo.description,
      canonical,
      image: absoluteUrl(service.img),
      markup: fallbackMarkup({
        eyebrow: "Usługi masażu · NUARR Warszawa",
        heading: service.title,
        text: service.desc,
        links: [{ href: `/booking?service=${encodeURIComponent(service.slug)}`, label: "Zarezerwuj wizytę" }, { href: "/#services", label: "Wszystkie masaże" }],
      }),
      schema: {
        "@context": "https://schema.org",
        "@type": "Service",
        name: service.title,
        description: service.desc,
        url: canonical,
        image: absoluteUrl(service.img),
        areaServed: "Warszawa",
        provider: { "@type": "LocalBusiness", name: "NUARR Massage", url: SITE_URL },
      },
    }));
  }

  const catalogTitle = "Katalog produktów – NUARR Warszawa | Wellness i aromaterapia";
  const catalogDescription = "Kosmetyki, olejki, świece, aromaterapia i produkty do domowych rytuałów dostępne w studio NUARR w Warszawie.";
  writeRoute("/katalog", renderPage(template, {
    title: catalogTitle,
    description: catalogDescription,
    canonical: `${SITE_URL}/katalog`,
    markup: fallbackMarkup({
      heading: "Katalog produktów NUARR",
      text: catalogDescription,
      links: [
        ...productCopies.map(({ product, copy }) => ({ href: `/katalog/${product.id}`, label: copy.heading })),
        { href: "/", label: "Strona główna" },
      ],
    }),
    schema: {
      "@context": "https://schema.org",
      "@type": "ItemList",
      name: "Katalog produktów NUARR",
      itemListElement: productCopies.map(({ product, copy }, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: copy.heading,
        url: `${SITE_URL}/katalog/${product.id}`,
      })),
    },
  }));

  for (const { product, copy } of productCopies) {
    const canonical = `${SITE_URL}/katalog/${product.id}`;
    const priceValue = getProductPriceNumber(product.price);
    const categoryLabel = getProductCategoryLabelPl(product);
    const schema = {
      "@context": "https://schema.org",
      "@type": "Product",
      name: copy.heading,
      description: copy.description,
      image: absoluteUrl(product.image || product.img || product.images?.[0]),
      url: canonical,
      sku: String(product.id),
      category: categoryLabel,
      brand: { "@type": "Brand", name: product.brand || "NUARR" },
      ...(priceValue == null ? {} : {
        offers: {
          "@type": "Offer",
          url: canonical,
          price: String(priceValue),
          priceCurrency: "PLN",
          availability: getProductSchemaAvailability(product),
          itemCondition: "https://schema.org/NewCondition",
          seller: {
            "@type": "Organization",
            name: "NUARR",
          },
        },
      }),
    };

    writeRoute(`/katalog/${product.id}`, renderPage(template, {
      title: copy.title,
      description: copy.description,
      canonical,
      image: absoluteUrl(product.image || product.img || product.images?.[0]),
      markup: fallbackMarkup({
        eyebrow: "Katalog NUARR",
        heading: copy.heading,
        text: copy.description,
        links: [{ href: "/katalog", label: "Wróć do katalogu" }],
      }),
      schema,
    }));
  }

  writeRoute("/booking", renderPage(template, {
    title: "Rezerwacja online – NUARR Massage Warszawa",
    description: "Wybierz masaż, specjalistę oraz dogodny termin wizyty w NUARR Massage w Warszawie.",
    canonical: `${SITE_URL}/booking`,
    robots: "noindex,follow",
    markup: fallbackMarkup({ heading: "Rezerwacja wizyty w NUARR", text: "Wybierz specjalistę, masaż i dogodny termin wizyty." }),
  }));

  writeFileSync(path.join(DIST, "404.html"), renderPage(template, {
    title: "Strona nie została znaleziona – NUARR",
    description: "Żądana strona nie istnieje.",
    canonical: `${SITE_URL}/404`,
    robots: "noindex,nofollow",
    markup: fallbackMarkup({ heading: "Strona nie została znaleziona", text: "Sprawdź adres lub wróć na stronę główną.", links: [{ href: "/", label: "Strona główna" }] }),
  }));

  console.log(`SEO prerender: home, booking, catalog, ${services.length} services, ${cosmetics.length} products from ${source}`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
