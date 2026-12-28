import { useMemo } from "react";
import { Link as RouterLink } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import Container from "../../ui/Container";
import SectionTitle from "../../ui/SectionTitle";
import ScrollAnimationWrapper from "../../ui/ScrollAnimationWrapper";
import { ImageSkeleton } from "../../ui/SiteImage";
import CosmeticProductImage from "./CosmeticProductImage";
import { useTranslation } from "../../i18n/LanguageProvider";
import { useContent } from "../../context/ContentProvider";
import {
  buildLocalizedProduct,
  COSMETICS_ROUTE,
  formatCosmeticPriceLabel,
  formatProductCategoryLabels,
  getCategoryFilterLabel,
  getCosmeticAvailability,
  getCosmeticProductUrl,
  getFeaturedProducts,
  getProductCategories,
} from "./cosmeticsShared";

const tileLayout = "grid min-w-0 grid-cols-[minmax(0,2fr)_minmax(0,3fr)] items-start gap-4 border-b border-white/10 py-5 sm:flex sm:h-full sm:flex-col sm:gap-0 sm:border-b-0 sm:py-0";
const imageLayout = "aspect-[4/5] w-full shrink-0 sm:aspect-square";
const infoLayout = "flex min-w-0 flex-col self-stretch sm:flex-1 sm:pt-5";

function FeaturedProduct({ product, index, t }) {
  const categoryLabel = getCategoryFilterLabel(t, getProductCategories(product)[0]);
  const priceLabel = formatCosmeticPriceLabel(product.price, t("common.pln"));
  const { status } = getCosmeticAvailability(product);
  const statusLabel =
    status === "COMING_SOON"
      ? t("cosmeticsOrder.comingSoon")
      : status === "OUT_OF_STOCK"
        ? t("cosmeticsOrder.outOfStock")
        : "";

  return (
    <RouterLink
      to={getCosmeticProductUrl(product.id)}
      className={`group ${tileLayout} outline-none transition-colors duration-300 hover:border-gold/40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold`}
    >
      <CosmeticProductImage
        product={product}
        priority={index === 0}
        className={imageLayout}
        imageClassName="h-full w-full object-contain object-center p-2 transition-opacity duration-300 ease-luxury group-hover:opacity-90 sm:p-4"
      />
      <div className={infoLayout}>
        <p title={formatProductCategoryLabels(t, product)} className="text-[11px] font-medium leading-relaxed tracking-[0.09em] text-gold sm:text-xs">
          {categoryLabel}
        </p>
        <h3 className="mt-1.5 break-words font-sans text-base font-medium leading-snug text-milk transition-colors duration-300 group-hover:text-gold sm:mt-2 sm:text-[21px]">
          {product.name}
        </h3>
        {product.volume ? (
          <p className="mt-1 break-words text-sm leading-relaxed text-stone">{product.volume}</p>
        ) : null}
        {statusLabel ? <p className="mt-1 text-xs text-stone">{statusLabel}</p> : null}
        <div className="mt-auto flex items-center justify-between gap-2 pt-3 sm:pt-5">
          <span className="break-words font-sans text-[17px] font-medium leading-tight text-gold sm:text-[19px]">
            {priceLabel}
          </span>
          <ArrowUpRight
            aria-hidden="true"
            className="h-4 w-4 shrink-0 text-gold transition-transform duration-300 ease-luxury motion-safe:group-hover:-translate-y-0.5 motion-safe:group-hover:translate-x-0.5 sm:h-5 sm:w-5"
          />
        </div>
      </div>
    </RouterLink>
  );
}

function FeaturedProductSkeleton() {
  return (
    <div aria-hidden="true" className={tileLayout}>
      <ImageSkeleton className={imageLayout} />
      <div className={`${infoLayout} gap-3`}>
        <ImageSkeleton className="h-3 w-1/2" />
        <ImageSkeleton className="h-5 w-full" />
        <ImageSkeleton className="h-4 w-1/3" />
        <ImageSkeleton className="mt-auto h-5 w-1/4" />
      </div>
    </div>
  );
}

export default function CosmeticsSection() {
  const { t, lang } = useTranslation();
  const { cosmetics, featuredCosmeticIds, getProductTexts, contentLoading } = useContent();

  const featuredProducts = useMemo(() => {
    let featured = getFeaturedProducts(t, cosmetics, featuredCosmeticIds);
    if (!featured.length && cosmetics.length) {
      featured = cosmetics.slice(0, 3);
    }
    return featured.map((product) => {
      const base = cosmetics.find((item) => item.id === product.id);
      return base ? buildLocalizedProduct(base, t, lang, getProductTexts) : product;
    });
  }, [t, lang, cosmetics, featuredCosmeticIds, getProductTexts]);

  if (!contentLoading && featuredProducts.length === 0) {
    return null;
  }

  return (
    <section id="catalog" className="section-padding bg-transparent">
      <Container>
        <div className="mx-auto max-w-6xl">
          <ScrollAnimationWrapper className="flex flex-col items-start gap-4 border-b border-white/10 pb-6 sm:flex-row sm:items-end sm:justify-between sm:gap-8 sm:border-b-0 sm:pb-0">
            <SectionTitle
              label={t("cosmetics.label")}
              description={t("cosmetics.description")}
              align="left"
              className="!mb-0"
            >
              {t("cosmetics.title")}
            </SectionTitle>
            <RouterLink
              to={COSMETICS_ROUTE}
              className="group inline-flex min-h-11 shrink-0 items-center gap-2 border-b border-gold/45 pb-1 text-sm font-medium text-gold transition-colors duration-300 hover:border-gold hover:text-milk focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold"
            >
              {t("cosmetics.viewAll")}
              <ArrowUpRight aria-hidden="true" className="h-4 w-4 transition-transform duration-300 ease-luxury motion-safe:group-hover:-translate-y-0.5 motion-safe:group-hover:translate-x-0.5" />
            </RouterLink>
          </ScrollAnimationWrapper>

          <div className="grid gap-0 sm:mt-9 sm:grid-cols-3 sm:gap-6 lg:gap-10" aria-busy={contentLoading}>
            {contentLoading
              ? Array.from({ length: 3 }, (_, index) => <FeaturedProductSkeleton key={index} />)
              : featuredProducts.map((product, index) => (
                  <FeaturedProduct key={product.id} product={product} index={index} t={t} />
                ))}
          </div>
        </div>
      </Container>
    </section>
  );
}
