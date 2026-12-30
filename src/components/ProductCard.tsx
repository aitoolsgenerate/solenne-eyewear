import { Check, Eye, Plus, Star } from 'lucide-react';
import { useState } from 'react';
import { Product } from '../types/store';
import { formatPKR, getDiscountPercent } from '../utils/format';
import { SmartImage } from './SmartImage';

interface ProductCardProps {
  product: Product;
  onQuickView: (product: Product, variantId: string) => void;
  onAddToCart: (product: Product, variantId: string) => void;
}

export function ProductCard({
  product,
  onQuickView,
  onAddToCart,
}: ProductCardProps) {
  const [selectedVariantId, setSelectedVariantId] = useState(product.variants[0].id);
  const [justAdded, setJustAdded] = useState(false);

  const activeVariant =
    product.variants.find((v) => v.id === selectedVariantId) ?? product.variants[0];
  const discount = getDiscountPercent(product.price, product.compareAtPrice);

  const handleAdd = () => {
    onAddToCart(product, activeVariant.id);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1200);
  };

  return (
    <article className="group flex h-full flex-col bg-[#FFFFFF] border border-[#E7E3DA] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_32px_-16px_rgba(24,23,21,0.16)]">
      {/* Studio Image Stage */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#F5F3EE]">
        <button
          type="button"
          onClick={() => onQuickView(product, activeVariant.id)}
          className="block h-full w-full text-left focus-visible:outline-offset-[-2px]"
          aria-label={`View details for ${product.name}`}
        >
          <SmartImage
            src={product.image}
            alt={`${product.imageAlt} in ${activeVariant.name}`}
            filterCss={activeVariant.filterCss}
            objectPosition={product.imageObjectPosition}
            fallbackTitle={product.name}
            className="h-full w-full object-cover group-hover:scale-[1.03]"
          />
        </button>

        {/* Single quiet unboxed discount label */}
        {discount > 0 && (
          <span className="pointer-events-none absolute top-3.5 left-4 text-[11px] font-semibold tracking-[0.06em] text-[#874919] tabular-nums">
            -{discount}%
          </span>
        )}

        {/* Quick View affordance button */}
        <button
          type="button"
          onClick={() => onQuickView(product, activeVariant.id)}
          aria-label={`Quick view ${product.name}`}
          className="absolute top-3 right-3 flex h-9 w-9 items-center justify-center bg-[#FFFFFF]/90 text-[#181715] border border-[#E7E3DA] transition-all duration-200 hover:bg-[#181715] hover:text-[#FAF9F6] hover:border-[#181715]"
        >
          <Eye className="h-4 w-4 stroke-[1.75]" aria-hidden="true" />
        </button>
      </div>

      {/* Product Copy & Contiguous Controls */}
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-2 text-xs text-[#665F56]">
          <span className="truncate">{product.series}</span>
          <span className="inline-flex shrink-0 items-center gap-1 tabular-nums">
            <Star className="h-3 w-3 fill-[#A65D24] text-[#A65D24]" aria-hidden="true" />
            {product.rating.toFixed(1)}
            <span className="text-[#8B8379]">({product.reviewCount})</span>
          </span>
        </div>

        <button
          type="button"
          onClick={() => onQuickView(product, activeVariant.id)}
          className="mt-1.5 text-left font-display text-[23px] font-medium leading-tight tracking-[-0.01em] text-[#181715] transition-colors hover:text-[#A65D24]"
        >
          {product.name}
        </button>

        <p className="mt-1.5 text-[13px] leading-relaxed text-[#665F56] line-clamp-2">
          {product.subtitle}
        </p>

        {/* Interactive Colorway Swatches */}
        <div className="mt-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2" role="radiogroup" aria-label={`Color options for ${product.name}`}>
            {product.variants.map((variant) => {
              const isActive = variant.id === activeVariant.id;
              return (
                <button
                  key={variant.id}
                  type="button"
                  role="radio"
                  aria-checked={isActive}
                  aria-label={variant.name}
                  title={variant.name}
                  onClick={() => setSelectedVariantId(variant.id)}
                  className={`flex h-6 w-6 items-center justify-center rounded-full border transition-all ${
                    isActive
                      ? 'border-[#181715] p-0.5'
                      : 'border-[#DCD7CD] hover:border-[#665F56]'
                  }`}
                >
                  <span
                    className="block h-full w-full rounded-full"
                    style={{
                      background: variant.secondaryHex
                        ? `linear-gradient(135deg, ${variant.swatchHex} 50%, ${variant.secondaryHex} 50%)`
                        : variant.swatchHex,
                    }}
                  />
                </button>
              );
            })}
          </div>
          <span className="truncate text-[11px] text-[#665F56]">{activeVariant.name}</span>
        </div>

        {/* Baseline-aligned Price & Action Row */}
        <div className="mt-auto pt-5 border-t border-[#F0EDE6] flex items-end justify-between gap-3">
          <div className="flex flex-col">
            {product.compareAtPrice > product.price && (
              <span className="text-xs text-[#8C847A] line-through tabular-nums">
                {formatPKR(product.compareAtPrice)}
              </span>
            )}
            <span className="text-[17px] font-semibold tracking-[-0.01em] text-[#181715] tabular-nums">
              {formatPKR(product.price)}
            </span>
          </div>

          <button
            type="button"
            onClick={handleAdd}
            className={`inline-flex min-h-[40px] shrink-0 items-center justify-center gap-1.5 px-4 py-2 text-xs font-medium whitespace-nowrap transition-colors duration-200 ${
              justAdded
                ? 'bg-[#2C5234] text-[#FAF9F6]'
                : 'bg-[#181715] text-[#FAF9F6] hover:bg-[#A65D24]'
            }`}
          >
            {justAdded ? (
              <>
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                Added
              </>
            ) : (
              <>
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                Add to Bag
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
}
