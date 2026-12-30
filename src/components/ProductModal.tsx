import { MessageCircle, Minus, Plus, ShieldCheck, Star, Truck, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Product } from '../types/store';
import {
  createWhatsAppOrderUrl,
  formatPKR,
  getDiscountPercent,
} from '../utils/format';
import { SmartImage } from './SmartImage';

interface ProductModalProps {
  product: Product | null;
  initialVariantId?: string;
  onClose: () => void;
  onAddToCart: (product: Product, variantId: string, quantity: number) => void;
  onBuyNow: (product: Product, variantId: string, quantity: number) => void;
}

export function ProductModal({
  product,
  initialVariantId,
  onClose,
  onAddToCart,
  onBuyNow,
}: ProductModalProps) {
  const [selectedVariantId, setSelectedVariantId] = useState<string>('');
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    if (!product) return;
    setSelectedVariantId(initialVariantId || product.variants[0].id);
    setQuantity(1);
  }, [product, initialVariantId]);

  useEffect(() => {
    if (!product) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [product, onClose]);

  if (!product) return null;

  const activeVariant =
    product.variants.find((v) => v.id === selectedVariantId) ?? product.variants[0];
  const discount = getDiscountPercent(product.price, product.compareAtPrice);
  const savings = product.compareAtPrice - product.price;
  const whatsappUrl = createWhatsAppOrderUrl(
    `Hello Solenne Eyewear, I would like to inquire about ${product.name} (${activeVariant.name}) priced at ${formatPKR(product.price)}.`
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#181715]/55 p-3 sm:p-6 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdp-title"
      onClick={onClose}
    >
      <div
        className="animate-fade-in relative grid max-h-[92vh] w-full max-w-4xl grid-cols-1 overflow-y-auto bg-[#FAF9F6] border border-[#E7E3DA] md:grid-cols-12"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close product view"
          className="absolute top-4 right-4 z-10 flex h-9 w-9 items-center justify-center bg-[#FFFFFF]/90 text-[#181715] border border-[#E7E3DA] transition-colors hover:bg-[#181715] hover:text-[#FAF9F6]"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>

        {/* Left: Studio Product Stage */}
        <div className="bg-[#F5F3EE] md:col-span-6 flex flex-col justify-between">
          <div className="relative aspect-[4/3] w-full md:aspect-auto md:flex-1 overflow-hidden">
            <SmartImage
              src={product.image}
              alt={`${product.imageAlt} in ${activeVariant.name}`}
              filterCss={activeVariant.filterCss}
              objectPosition={product.imageObjectPosition}
              fallbackTitle={product.name}
              className="h-full w-full object-cover"
            />
            {discount > 0 && (
              <span className="absolute top-4 left-4 text-xs font-semibold tracking-[0.06em] text-[#874919] tabular-nums">
                -{discount}% off
              </span>
            )}
          </div>
          <div className="border-t border-[#E7E3DA] px-5 py-3.5 flex items-center justify-between text-xs text-[#665F56]">
            <span>{product.dimensions}</span>
          </div>
        </div>

        {/* Right: Contiguous Purchase Module */}
        <div className="md:col-span-6 flex flex-col p-6 sm:p-8">
          <div className="flex items-center gap-2 text-xs text-[#665F56]">
            <span>{product.series}</span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1 tabular-nums">
              <Star className="h-3 w-3 fill-[#A65D24] text-[#A65D24]" aria-hidden="true" />
              {product.rating.toFixed(1)} ({product.reviewCount} reviews)
            </span>
          </div>

          <h2
            id="pdp-title"
            className="mt-2 font-display text-3xl font-medium leading-tight tracking-[-0.01em] text-[#181715]"
          >
            {product.name}
          </h2>

          {/* Pricing Block */}
          <div className="mt-3 flex items-baseline gap-3">
            <span className="text-2xl font-semibold text-[#181715] tabular-nums">
              {formatPKR(product.price)}
            </span>
            {product.compareAtPrice > product.price && (
              <>
                <span className="text-sm text-[#8C847A] line-through tabular-nums">
                  {formatPKR(product.compareAtPrice)}
                </span>
                <span className="text-xs font-medium text-[#874919] tabular-nums">
                  Save {formatPKR(savings)}
                </span>
              </>
            )}
          </div>

          <p className="mt-4 text-sm leading-relaxed text-[#4F4A43]">
            {product.description}
          </p>

          {/* Variant Selector */}
          <div className="mt-6">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-[#181715]">Colorway</span>
              <span className="text-[#665F56]">{activeVariant.name}</span>
            </div>
            <div className="mt-2.5 flex flex-wrap gap-2.5" role="radiogroup" aria-label="Select colorway">
              {product.variants.map((variant) => {
                const isActive = variant.id === activeVariant.id;
                return (
                  <button
                    key={variant.id}
                    type="button"
                    role="radio"
                    aria-checked={isActive}
                    onClick={() => setSelectedVariantId(variant.id)}
                    className={`inline-flex items-center gap-2 px-3 py-2 text-xs transition-colors border whitespace-nowrap ${
                      isActive
                        ? 'border-[#181715] bg-[#FFFFFF] text-[#181715] font-medium'
                        : 'border-[#E7E3DA] bg-transparent text-[#665F56] hover:border-[#8C847A]'
                    }`}
                  >
                    <span
                      className="h-3.5 w-3.5 shrink-0 rounded-full border border-black/10"
                      style={{
                        background: variant.secondaryHex
                          ? `linear-gradient(135deg, ${variant.swatchHex} 50%, ${variant.secondaryHex} 50%)`
                          : variant.swatchHex,
                      }}
                    />
                    <span>{variant.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quantity & Primary Purchase CTAs */}
          <div className="mt-6 space-y-3">
            <div className="flex items-center gap-3">
              <div className="inline-flex items-center border border-[#D8D3C9] bg-[#FFFFFF]">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="flex h-11 w-10 items-center justify-center text-[#181715] hover:bg-[#F5F3EE]"
                >
                  <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <span className="w-9 text-center text-sm font-medium tabular-nums">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(10, q + 1))}
                  aria-label="Increase quantity"
                  className="flex h-11 w-10 items-center justify-center text-[#181715] hover:bg-[#F5F3EE]"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  onAddToCart(product, activeVariant.id, quantity);
                  onClose();
                }}
                className="flex-1 min-h-[44px] bg-[#181715] px-5 py-2.5 text-sm font-medium text-[#FAF9F6] transition-colors hover:bg-[#A65D24] whitespace-nowrap"
              >
                Add to Bag · {formatPKR(product.price * quantity)}
              </button>
            </div>

            <button
              type="button"
              onClick={() => onBuyNow(product, activeVariant.id, quantity)}
              className="w-full min-h-[44px] border border-[#181715] bg-transparent px-5 py-2.5 text-sm font-medium text-[#181715] transition-colors hover:bg-[#181715] hover:text-[#FAF9F6]"
            >
              Order Now · Cash on Delivery
            </button>

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex w-full items-center justify-center gap-2 py-2 text-xs font-medium text-[#665F56] transition-colors hover:text-[#181715]"
            >
              <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
              Questions about fit? Message us on WhatsApp
            </a>
          </div>

          {/* Product Specifications */}
          <dl className="mt-6 border-t border-[#E7E3DA] pt-5 grid grid-cols-1 gap-2.5 text-xs">
            <div className="flex justify-between gap-4">
              <dt className="text-[#665F56]">Frame</dt>
              <dd className="text-right text-[#181715]">{product.frameMaterial}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-[#665F56]">Lenses</dt>
              <dd className="text-right text-[#181715]">{product.lensSpec}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-[#665F56]">Recommended Fit</dt>
              <dd className="text-right text-[#181715]">{product.fit}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-[#665F56]">In the Box</dt>
              <dd className="text-right text-[#181715]">{product.includes}</dd>
            </div>
          </dl>

          {/* Delivery & Exchange Assurance */}
          <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#665F56]">
            <span className="inline-flex items-center gap-1.5">
              <Truck className="h-3.5 w-3.5 text-[#181715]" aria-hidden="true" />
              2–4 day delivery
            </span>
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5 text-[#181715]" aria-hidden="true" />
              7-day easy exchange
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
