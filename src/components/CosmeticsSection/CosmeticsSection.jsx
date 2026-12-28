import { useMemo } from "react";
import { Link as RouterLink } from "react-router-dom";
import { ArrowRight, ArrowUpRight } from "lucide-react";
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

const tileLayout = "grid h-full min-w-0 grid-cols-[minmax(0,2fr)_minmax(0,3fr)] items-start gap-3 rounded-[4px] border border-gold/20 bg-[rgba(12,8,16,0.84)] p-3 md:flex md:flex-col md:gap-0 md:p-3 lg:p-4";
const imageLayout = "aspect-[4/5] w-full shrink-0 overflow-hidden rounded-[2px] md:aspect-[5/4]";
const infoLayout = "flex min-w-0 flex-col self-stretch md:flex-1 md:px-1 md:pt-4";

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
      className={`group ${tileLayout} outline-none transition-colors duration-300 hover:border-gold/60 hover:bg-[rgba(19,12,23,0.94)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold`}
    >
      <CosmeticProductImage
        product={product}
        priority={index === 0}
        className={imageLayout}
        imageClassName="h-full w-full object-contain object-center p-2 md:p-3 lg:p-4"
      />
      <div className={infoLayout}>
        <p title={formatProductCategoryLabels(t, product)} className="text-[11px] font-medium leading-relaxed tracking-[0.09em] text-gold md:text-xs">
          {categoryLabel}
        </p>
        <h3 className="mt-1.5 break-words font-sans text-base font-medium leading-snug text-milk transition-colors duration-300 group-hover:text-gold md:mt-2 md:text-[21px]">
          {product.name}
        </h3>
        {product.volume ? (
          <p className="mt-1 break-words text-sm leading-relaxed text-stone">{product.volume}</p>
        ) : null}
        {statusLabel ? <p className="mt-1 text-xs text-stone">{statusLabel}</p> : null}
        <div className="mt-auto pt-3 md:pt-5">
          <div className="flex flex-col items-start gap-2 border-t border-gold/20 pt-3 lg:flex-row lg:items-center lg:justify-between lg:gap-3">
            <span className="break-words font-sans text-[17px] font-medium leading-tight text-milk md:text-[19px]">
              {priceLabel}
            </span>
            <span className="inline-flex min-h-9 w-full items-center justify-center gap-2 border border-gold/40 px-2.5 py-2 text-center font-sans text-xs font-medium leading-tight text-gold transition-colors duration-300 group-hover:border-gold group-hover:bg-gold group-hover:text-void group-focus-visible:border-gold group-focus-visible:bg-gold group-focus-visible:text-void md:min-h-10 md:text-sm lg:w-auto lg:px-3.5">
              {t("cosmetics.viewProduct")}
              <ArrowRight aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
            </span>
          </div>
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
        <div className="mt-auto flex flex-col gap-2 border-t border-gold/20 pt-3 lg:flex-row lg:items-center lg:justify-between">
          <ImageSkeleton className="h-5 w-1/4" />
          <ImageSkeleton className="h-9 w-full lg:w-1/2" />
        </div>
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

          <div className="mt-6 grid gap-3 md:mt-9 md:grid-cols-3 md:gap-4 lg:gap-6" aria-busy={contentLoading}>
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
