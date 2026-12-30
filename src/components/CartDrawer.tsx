import {
  ArrowLeft,
  CheckCircle2,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  Truck,
  X,
} from 'lucide-react';
import { FormEvent, useEffect, useState } from 'react';
import {
  FREE_DELIVERY_THRESHOLD,
  PAKISTAN_CITIES,
  PRODUCTS,
  STANDARD_DELIVERY_FEE,
} from '../data/products';
import { CartItem, CheckoutFormData, OrderRecord } from '../types/store';
import {
  buildOrderSummaryText,
  createWhatsAppOrderUrl,
  formatPKR,
  generateOrderNumber,
  getEstimatedDelivery,
} from '../utils/format';
import { SmartImage } from './SmartImage';

type DrawerStep = 'bag' | 'checkout' | 'confirmation';

interface CartDrawerProps {
  isOpen: boolean;
  initialStep?: DrawerStep;
  cart: CartItem[];
  onClose: () => void;
  onUpdateQuantity: (key: string, delta: number) => void;
  onRemoveItem: (key: string) => void;
  onOrderComplete: (order: OrderRecord) => void;
}

const EMPTY_FORM: CheckoutFormData = {
  fullName: '',
  phone: '',
  city: 'Lahore',
  address: '',
  postalCode: '',
  notes: '',
};

export function CartDrawer({
  isOpen,
  initialStep = 'bag',
  cart,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onOrderComplete,
}: CartDrawerProps) {
  const [step, setStep] = useState<DrawerStep>(initialStep);
  const [form, setForm] = useState<CheckoutFormData>(EMPTY_FORM);
  const [formError, setFormError] = useState<string>('');
  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(null);

  useEffect(() => {
    if (isOpen) {
      setStep(initialStep);
      setFormError('');
      if (initialStep !== 'confirmation') {
        setConfirmedOrder(null);
      }
    }
  }, [isOpen, initialStep]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const resolvedItems = cart
    .map((item) => {
      const product = PRODUCTS.find((p) => p.id === item.productId);
      if (!product) return null;
      const variant =
        product.variants.find((v) => v.id === item.variantId) ?? product.variants[0];
      return { item, product, variant };
    })
    .filter((entry): entry is NonNullable<typeof entry> => entry !== null);

  const subtotal = resolvedItems.reduce(
    (sum, entry) => sum + entry.product.price * entry.item.quantity,
    0
  );
  const qualifiesFreeShipping = subtotal >= FREE_DELIVERY_THRESHOLD;
  const deliveryFee =
    resolvedItems.length === 0 ? 0 : qualifiesFreeShipping ? 0 : STANDARD_DELIVERY_FEE;
  const total = subtotal + deliveryFee;
  const remainingForFree = Math.max(0, FREE_DELIVERY_THRESHOLD - subtotal);
  const progressPct = Math.min(100, (subtotal / FREE_DELIVERY_THRESHOLD) * 100);

  const handleSubmitOrder = (e: FormEvent) => {
    e.preventDefault();
    const cleanedName = form.fullName.trim();
    const cleanedPhone = form.phone.trim();
    const cleanedAddress = form.address.trim();

    if (cleanedName.length < 2) {
      setFormError('Please enter your full name.');
      return;
    }
    if (cleanedPhone.replace(/\D/g, '').length < 10) {
      setFormError('Please enter a valid mobile number (e.g. 0300 1234567).');
      return;
    }
    if (cleanedAddress.length < 8) {
      setFormError('Please enter your complete delivery street address.');
      return;
    }
    if (resolvedItems.length === 0) {
      setFormError('Your bag is empty.');
      return;
    }

    setFormError('');

    const order: OrderRecord = {
      orderNumber: generateOrderNumber(),
      createdAt: new Date().toISOString(),
      status: 'Confirmed — Preparing Dispatch',
      paymentMethod: 'Cash on Delivery',
      estimatedDelivery: getEstimatedDelivery(),
      customer: {
        fullName: cleanedName,
        phone: cleanedPhone,
        city: form.city.trim() || 'Lahore',
        address: cleanedAddress,
        postalCode: form.postalCode.trim(),
        notes: form.notes.trim(),
      },
      items: resolvedItems.map(({ item, product, variant }) => ({
        productId: product.id,
        name: product.name,
        variantName: variant.name,
        price: product.price,
        quantity: item.quantity,
        image: product.image,
      })),
      subtotal,
      deliveryFee,
      total,
    };

    setConfirmedOrder(order);
    setStep('confirmation');
    setForm(EMPTY_FORM);
    onOrderComplete(order);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#181715]/50 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping bag"
      onClick={onClose}
    >
      <aside
        className="animate-slide-in-right flex h-full w-full max-w-md flex-col bg-[#FAF9F6] border-l border-[#E7E3DA] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drawer Header */}
        <div className="flex items-center justify-between border-b border-[#E7E3DA] px-6 py-4">
          <div className="flex items-center gap-2.5">
            {step === 'checkout' && (
              <button
                type="button"
                onClick={() => setStep('bag')}
                aria-label="Back to bag"
                className="flex h-8 w-8 items-center justify-center text-[#181715] hover:bg-[#EFECE5]"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
            <h2 className="font-display text-2xl font-medium text-[#181715]">
              {step === 'bag' && `Your Bag (${resolvedItems.reduce((s, x) => s + x.item.quantity, 0)})`}
              {step === 'checkout' && 'Cash on Delivery'}
              {step === 'confirmation' && 'Order Confirmed'}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close bag"
            className="flex h-9 w-9 items-center justify-center text-[#181715] transition-colors hover:bg-[#EFECE5]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Free Delivery Progress */}
        {step === 'bag' && resolvedItems.length > 0 && (
          <div className="border-b border-[#E7E3DA] bg-[#F5F3EE] px-6 py-3">
            <div className="flex items-center justify-between text-xs text-[#4F4A43]">
              <span className="inline-flex items-center gap-1.5">
                <Truck className="h-3.5 w-3.5 text-[#181715]" aria-hidden="true" />
                {qualifiesFreeShipping
                  ? 'Free nationwide delivery unlocked'
                  : `Add ${formatPKR(remainingForFree)} more for free delivery`}
              </span>
              <span className="tabular-nums text-[#665F56]">
                {formatPKR(FREE_DELIVERY_THRESHOLD)}
              </span>
            </div>
            <div className="mt-2 h-1 w-full bg-[#DFDAD0]">
              <div
                className="h-full bg-[#181715] transition-[width] duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        )}

        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {step === 'bag' && (
            <>
              {resolvedItems.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center py-12">
                  <ShoppingBag
                    className="h-10 w-10 stroke-[1.25] text-[#9E9588]"
                    aria-hidden="true"
                  />
                  <p className="mt-4 font-display text-2xl text-[#181715]">
                    Your bag is empty
                  </p>
                  <p className="mt-2 max-w-xs text-sm text-[#665F56]">
                    Explore curated frames starting at Rs. 1,499 with nationwide Cash on Delivery.
                  </p>
                  <button
                    type="button"
                    onClick={onClose}
                    className="mt-6 bg-[#181715] px-6 py-3 text-xs font-medium text-[#FAF9F6] transition-colors hover:bg-[#A65D24]"
                  >
                    Continue Shopping
                  </button>
                </div>
              ) : (
                <ul className="divide-y divide-[#E7E3DA]">
                  {resolvedItems.map(({ item, product, variant }) => (
                    <li key={item.key} className="flex gap-4 py-4 first:pt-0">
                      <div className="h-20 w-24 shrink-0 overflow-hidden bg-[#F5F3EE] border border-[#ECE8E0]">
                        <SmartImage
                          src={product.image}
                          alt={product.imageAlt}
                          filterCss={variant.filterCss}
                          objectPosition={product.imageObjectPosition}
                          className="h-full w-full object-cover"
                        />
                      </div>

                      <div className="flex flex-1 flex-col min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <h3 className="truncate font-display text-lg font-medium leading-tight text-[#181715]">
                              {product.name}
                            </h3>
                            <p className="mt-0.5 text-xs text-[#665F56] truncate">
                              {variant.name}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => onRemoveItem(item.key)}
                            aria-label={`Remove ${product.name}`}
                            className="p-1 text-[#8C847A] transition-colors hover:text-[#181715]"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>

                        <div className="mt-auto pt-3 flex items-center justify-between">
                          <div className="inline-flex items-center border border-[#D8D3C9] bg-[#FFFFFF]">
                            <button
                              type="button"
                              onClick={() => onUpdateQuantity(item.key, -1)}
                              aria-label={`Decrease quantity of ${product.name}`}
                              className="flex h-7 w-7 items-center justify-center text-[#181715] hover:bg-[#F5F3EE]"
                            >
                              <Minus className="h-3 w-3" aria-hidden="true" />
                            </button>
                            <span className="w-7 text-center text-xs font-medium tabular-nums">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => onUpdateQuantity(item.key, 1)}
                              aria-label={`Increase quantity of ${product.name}`}
                              className="flex h-7 w-7 items-center justify-center text-[#181715] hover:bg-[#F5F3EE]"
                            >
                              <Plus className="h-3 w-3" aria-hidden="true" />
                            </button>
                          </div>

                          <span className="text-sm font-semibold text-[#181715] tabular-nums">
                            {formatPKR(product.price * item.quantity)}
                          </span>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </>
          )}

          {step === 'checkout' && (
            <form id="cod-checkout-form" onSubmit={handleSubmitOrder} className="space-y-4">
              <p className="text-xs leading-relaxed text-[#665F56]">
                Pay cash when your parcel arrives at your doorstep. We verify orders promptly before dispatch.
              </p>

              {formError && (
                <div
                  role="alert"
                  className="border border-[#B34334]/40 bg-[#FDF2F0] px-3.5 py-2.5 text-xs text-[#8A2C20]"
                >
                  {formError}
                </div>
              )}

              <div>
                <label htmlFor="cod-name" className="block text-xs font-medium text-[#181715]">
                  Full Name *
                </label>
                <input
                  id="cod-name"
                  type="text"
                  required
                  value={form.fullName}
                  onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                  placeholder="e.g. Bilal Ahmed"
                  className="mt-1.5 w-full border border-[#D8D3C9] bg-[#FFFFFF] px-3.5 py-2.5 text-sm text-[#181715] placeholder:text-[#9A9288] focus:border-[#181715] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="cod-phone" className="block text-xs font-medium text-[#181715]">
                    Phone Number *
                  </label>
                  <input
                    id="cod-phone"
                    type="tel"
                    required
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="0300 1234567"
                    className="mt-1.5 w-full border border-[#D8D3C9] bg-[#FFFFFF] px-3.5 py-2.5 text-sm text-[#181715] placeholder:text-[#9A9288] focus:border-[#181715] focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="cod-city" className="block text-xs font-medium text-[#181715]">
                    City *
                  </label>
                  <select
                    id="cod-city"
                    value={form.city}
                    onChange={(e) => setForm({ ...form, city: e.target.value })}
                    className="mt-1.5 w-full border border-[#D8D3C9] bg-[#FFFFFF] px-3.5 py-2.5 text-sm text-[#181715] focus:border-[#181715] focus:outline-none"
                  >
                    {PAKISTAN_CITIES.map((city) => (
                      <option key={city} value={city}>
                        {city}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="cod-address" className="block text-xs font-medium text-[#181715]">
                  Complete Street Address *
                </label>
                <textarea
                  id="cod-address"
                  rows={2}
                  required
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  placeholder="House / Apartment, Street, Block / Sector"
                  className="mt-1.5 w-full border border-[#D8D3C9] bg-[#FFFFFF] px-3.5 py-2.5 text-sm text-[#181715] placeholder:text-[#9A9288] focus:border-[#181715] focus:outline-none resize-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="cod-postal" className="block text-xs font-medium text-[#181715]">
                    Postal Code
                  </label>
                  <input
                    id="cod-postal"
                    type="text"
                    value={form.postalCode}
                    onChange={(e) => setForm({ ...form, postalCode: e.target.value })}
                    placeholder="e.g. 54000"
                    className="mt-1.5 w-full border border-[#D8D3C9] bg-[#FFFFFF] px-3.5 py-2.5 text-sm text-[#181715] placeholder:text-[#9A9288] focus:border-[#181715] focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="cod-notes" className="block text-xs font-medium text-[#181715]">
                    Note (optional)
                  </label>
                  <input
                    id="cod-notes"
                    type="text"
                    value={form.notes}
                    onChange={(e) => setForm({ ...form, notes: e.target.value })}
                    placeholder="Call before delivery"
                    className="mt-1.5 w-full border border-[#D8D3C9] bg-[#FFFFFF] px-3.5 py-2.5 text-sm text-[#181715] placeholder:text-[#9A9288] focus:border-[#181715] focus:outline-none"
                  />
                </div>
              </div>

              {/* Order Summary Snapshot */}
              <div className="mt-2 border-t border-[#E7E3DA] pt-4 space-y-2 text-xs text-[#4F4A43]">
                {resolvedItems.map(({ item, product, variant }) => (
                  <div key={item.key} className="flex justify-between gap-3">
                    <span className="truncate">
                      {product.name} ({variant.name}) × {item.quantity}
                    </span>
                    <span className="shrink-0 tabular-nums font-medium text-[#181715]">
                      {formatPKR(product.price * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>
            </form>
          )}

          {step === 'confirmation' && confirmedOrder && (
            <div className="animate-fade-in space-y-5 py-2">
              <div className="flex items-start gap-3">
                <CheckCircle2
                  className="mt-0.5 h-6 w-6 shrink-0 text-[#2C5234]"
                  aria-hidden="true"
                />
                <div>
                  <p className="text-xs font-medium tracking-[0.04em] text-[#2C5234]">
                    {confirmedOrder.status}
                  </p>
                  <h3 className="mt-1 font-display text-3xl text-[#181715]">
                    Order #{confirmedOrder.orderNumber}
                  </h3>
                  <p className="mt-1 text-xs text-[#665F56]">
                    Estimated delivery: {confirmedOrder.estimatedDelivery} · Cash on Delivery
                  </p>
                </div>
              </div>

              <div className="border border-[#E7E3DA] bg-[#FFFFFF] p-4 space-y-3">
                <p className="text-xs font-semibold text-[#181715]">Receipt Summary</p>
                <div className="space-y-2 text-xs text-[#4F4A43]">
                  {confirmedOrder.items.map((item) => (
                    <div key={`${item.productId}-${item.variantName}`} className="flex justify-between gap-2">
                      <span>
                        {item.name} ({item.variantName}) × {item.quantity}
                      </span>
                      <span className="tabular-nums text-[#181715]">
                        {formatPKR(item.price * item.quantity)}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="border-t border-[#ECE8E0] pt-3 space-y-1.5 text-xs">
                  <div className="flex justify-between text-[#665F56]">
                    <span>Subtotal</span>
                    <span className="tabular-nums">{formatPKR(confirmedOrder.subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-[#665F56]">
                    <span>Delivery</span>
                    <span className="tabular-nums">
                      {confirmedOrder.deliveryFee === 0
                        ? 'Free'
                        : formatPKR(confirmedOrder.deliveryFee)}
                    </span>
                  </div>
                  <div className="flex justify-between pt-1.5 text-sm font-semibold text-[#181715]">
                    <span>Total Due on Delivery</span>
                    <span className="tabular-nums">{formatPKR(confirmedOrder.total)}</span>
                  </div>
                </div>
              </div>

              <div className="border border-[#E7E3DA] bg-[#F5F3EE] p-4 text-xs text-[#4F4A43] space-y-1">
                <p className="font-semibold text-[#181715]">Shipping To</p>
                <p>{confirmedOrder.customer.fullName}</p>
                <p>{confirmedOrder.customer.phone}</p>
                <p>
                  {confirmedOrder.customer.address}, {confirmedOrder.customer.city}
                  {confirmedOrder.customer.postalCode ? ` ${confirmedOrder.customer.postalCode}` : ''}
                </p>
              </div>

              <a
                href={createWhatsAppOrderUrl(buildOrderSummaryText(confirmedOrder))}
                target="_blank"
                rel="noreferrer"
                className="inline-flex w-full min-h-[42px] items-center justify-center gap-2 border border-[#181715] bg-transparent px-4 py-2.5 text-xs font-medium text-[#181715] transition-colors hover:bg-[#181715] hover:text-[#FAF9F6]"
              >
                <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                Share Receipt on WhatsApp
              </a>

              <button
                type="button"
                onClick={onClose}
                className="w-full min-h-[44px] bg-[#181715] px-4 py-2.5 text-sm font-medium text-[#FAF9F6] transition-colors hover:bg-[#A65D24]"
              >
                Back to Store
              </button>
            </div>
          )}
        </div>

        {/* Drawer Footer Totals & Primary CTA */}
        {step !== 'confirmation' && resolvedItems.length > 0 && (
          <div className="border-t border-[#E7E3DA] bg-[#FFFFFF] px-6 py-5 space-y-3">
            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between text-[#665F56]">
                <span>Subtotal</span>
                <span className="tabular-nums text-[#181715]">{formatPKR(subtotal)}</span>
              </div>
              <div className="flex justify-between text-[#665F56]">
                <span>Nationwide Delivery</span>
                <span className="tabular-nums text-[#181715]">
                  {deliveryFee === 0 ? 'Free' : formatPKR(deliveryFee)}
                </span>
              </div>
              <div className="flex justify-between border-t border-[#EFECE5] pt-2.5 text-sm font-semibold text-[#181715]">
                <span>Total (COD)</span>
                <span className="tabular-nums">{formatPKR(total)}</span>
              </div>
            </div>

            {step === 'bag' ? (
              <button
                type="button"
                onClick={() => setStep('checkout')}
                className="w-full min-h-[44px] bg-[#181715] px-5 py-3 text-sm font-medium text-[#FAF9F6] transition-colors hover:bg-[#A65D24]"
              >
                Proceed to Cash on Delivery
              </button>
            ) : (
              <button
                type="submit"
                form="cod-checkout-form"
                className="w-full min-h-[44px] bg-[#181715] px-5 py-3 text-sm font-medium text-[#FAF9F6] transition-colors hover:bg-[#A65D24]"
              >
                Place Order · {formatPKR(total)}
              </button>
            )}
          </div>
        )}
      </aside>
    </div>
  );
}
