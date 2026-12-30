import {
  Check,
  Glasses,
  Menu,
  MessageCircle,
  Search,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Truck,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { CartDrawer } from './components/CartDrawer';
import { OrdersModal } from './components/OrdersModal';
import { ProductCard } from './components/ProductCard';
import { ProductModal } from './components/ProductModal';
import { SmartImage } from './components/SmartImage';
import {
  CUSTOMER_REVIEWS,
  HERO_IMAGE,
  PRICE_TIERS,
  PRODUCTS,
} from './data/products';
import {
  CartItem,
  CollectionCategory,
  OrderRecord,
  PriceTier,
  Product,
} from './types/store';
import {
  createWhatsAppOrderUrl,
  formatPKR,
  loadFromStorage,
  saveToStorage,
  STORAGE_KEYS,
} from './utils/format';

const CATEGORY_TABS: Array<{ id: CollectionCategory; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'men', label: 'Men' },
  { id: 'women', label: 'Women' },
  { id: 'gradients', label: 'Gradients' },
  { id: 'optical', label: 'Optical' },
];

export default function App() {
  const [bannerDismissed, setBannerDismissed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState<CollectionCategory>('all');
  const [activePrice, setActivePrice] = useState<PriceTier | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const [cart, setCart] = useState<CartItem[]>(() =>
    loadFromStorage<CartItem[]>(STORAGE_KEYS.CART, [])
  );
  const [orders, setOrders] = useState<OrderRecord[]>(() =>
    loadFromStorage<OrderRecord[]>(STORAGE_KEYS.ORDERS, [])
  );

  const [cartOpen, setCartOpen] = useState(false);
  const [cartStep, setCartStep] = useState<'bag' | 'checkout'>('bag');
  const [ordersOpen, setOrdersOpen] = useState(false);

  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [quickViewVariantId, setQuickViewVariantId] = useState<string | undefined>(
    undefined
  );
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.CART, cart);
  }, [cart]);

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.ORDERS, orders);
  }, [orders]);

  const totalBagCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return PRODUCTS.filter((product) => {
      const matchesCat =
        activeCategory === 'all' || product.categories.includes(activeCategory);
      const matchesPrice = activePrice === 'all' || product.price === activePrice;
      const matchesSearch =
        !q ||
        product.name.toLowerCase().includes(q) ||
        product.series.toLowerCase().includes(q) ||
        product.subtitle.toLowerCase().includes(q) ||
        product.frameMaterial.toLowerCase().includes(q) ||
        String(product.price).includes(q);
      return matchesCat && matchesPrice && matchesSearch;
    });
  }, [activeCategory, activePrice, searchQuery]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((curr) => (curr === msg ? null : curr));
    }, 2400);
  };

  const addToCart = (product: Product, variantId: string, quantity = 1) => {
    const key = `${product.id}:${variantId}`;
    setCart((prev) => {
      const existing = prev.find((item) => item.key === key);
      if (existing) {
        return prev.map((item) =>
          item.key === key
            ? { ...item, quantity: Math.min(10, item.quantity + quantity) }
            : item
        );
      }
      return [...prev, { key, productId: product.id, variantId, quantity }];
    });
    const variant =
      product.variants.find((v) => v.id === variantId) ?? product.variants[0];
    showToast(`Added ${product.name} (${variant.name}) to bag`);
  };

  const handleBuyNow = (product: Product, variantId: string, quantity: number) => {
    addToCart(product, variantId, quantity);
    setQuickViewProduct(null);
    setCartStep('checkout');
    setCartOpen(true);
  };

  const updateCartQuantity = (key: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.key === key ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const removeCartItem = (key: string) => {
    setCart((prev) => prev.filter((item) => item.key !== key));
  };

  const handleOrderComplete = (order: OrderRecord) => {
    setOrders((prev) => [order, ...prev]);
    setCart([]);
  };

  const jumpToCollection = (
    category: CollectionCategory = 'all',
    price: PriceTier | 'all' = 'all'
  ) => {
    setActiveCategory(category);
    setActivePrice(price);
    setMobileMenuOpen(false);
    const el = document.getElementById('collection');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const openBag = () => {
    setCartStep('bag');
    setCartOpen(true);
    setMobileMenuOpen(false);
  };

  const resetFilters = () => {
    setActiveCategory('all');
    setActivePrice('all');
    setSearchQuery('');
  };

  const generalWhatsappUrl = createWhatsAppOrderUrl(
    'Hello Solenne Eyewear, I would like help choosing sunglasses.'
  );

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#181715]">
      {/* Slim Dismissible Announcement Bar */}
      {!bannerDismissed && (
        <div className="relative bg-[#181715] text-[#FAF9F6]">
          <div className="mx-auto flex h-9 max-w-7xl items-center justify-center px-10 text-[12px] tracking-[0.01em]">
            <p className="truncate">
              Free Cash on Delivery on orders of Rs. 3,000+ · 7-day easy exchange nationwide
            </p>
          </div>
          <button
            type="button"
            onClick={() => setBannerDismissed(true)}
            aria-label="Dismiss announcement"
            className="absolute top-0 right-3 flex h-9 w-8 items-center justify-center text-[#CFC8BE] transition-colors hover:text-[#FFFFFF]"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* Strict 3-Zone Top Bar Header */}
      <header className="sticky top-0 z-40 border-b border-[#E7E3DA] bg-[#FAF9F6]/95 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
          {/* Zone 1: Single wordmark */}
          <a
            href="#top"
            className="font-display text-[28px] font-semibold tracking-[-0.02em] text-[#181715] whitespace-nowrap shrink-0"
          >
            Solenne
          </a>

          {/* Zone 2: 5 clean single-line navigation links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#4F4A43]"
          >
            <button
              type="button"
              onClick={() => jumpToCollection('all', 'all')}
              className="whitespace-nowrap shrink-0 transition-colors hover:text-[#181715] hover:underline underline-offset-4"
            >
              Shop
            </button>
            <button
              type="button"
              onClick={() => jumpToCollection('gradients', 'all')}
              className="whitespace-nowrap shrink-0 transition-colors hover:text-[#181715] hover:underline underline-offset-4"
            >
              Gradients
            </button>
            <button
              type="button"
              onClick={() => jumpToCollection('optical', 'all')}
              className="whitespace-nowrap shrink-0 transition-colors hover:text-[#181715] hover:underline underline-offset-4"
            >
              Optical
            </button>
            <a
              href="#craft"
              className="whitespace-nowrap shrink-0 transition-colors hover:text-[#181715] hover:underline underline-offset-4"
            >
              Craft
            </a>
            <button
              type="button"
              onClick={() => setOrdersOpen(true)}
              className="whitespace-nowrap shrink-0 transition-colors hover:text-[#181715] hover:underline underline-offset-4"
            >
              Orders
            </button>
          </nav>

          {/* Zone 3: Single primary action */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={openBag}
              className="inline-flex min-h-[40px] items-center gap-2 bg-[#181715] px-4 py-2 text-xs font-medium text-[#FAF9F6] whitespace-nowrap shrink-0 transition-colors hover:bg-[#A65D24]"
            >
              <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="tabular-nums">Bag ({totalBagCount})</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileMenuOpen}
              className="flex h-10 w-10 items-center justify-center border border-[#E7E3DA] text-[#181715] md:hidden"
            >
              {mobileMenuOpen ? (
                <X className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Menu className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Nav Drawer */}
        {mobileMenuOpen && (
          <nav
            aria-label="Mobile navigation"
            className="border-t border-[#E7E3DA] bg-[#FAF9F6] px-4 py-4 md:hidden"
          >
            <div className="flex flex-col gap-3 text-sm font-medium text-[#181715]">
              <button
                type="button"
                onClick={() => jumpToCollection('all', 'all')}
                className="py-1.5 text-left"
              >
                Shop All Frames
              </button>
              <button
                type="button"
                onClick={() => jumpToCollection('gradients', 'all')}
                className="py-1.5 text-left"
              >
                Gradients
              </button>
              <button
                type="button"
                onClick={() => jumpToCollection('optical', 'all')}
                className="py-1.5 text-left"
              >
                Optical &amp; Blue-Light
              </button>
              <a
                href="#craft"
                onClick={() => setMobileMenuOpen(false)}
                className="py-1.5"
              >
                Craft &amp; Promise
              </a>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setOrdersOpen(true);
                }}
                className="py-1.5 text-left"
              >
                Saved Orders ({orders.length})
              </button>
            </div>
          </nav>
        )}
      </header>

      <main id="top">
        {/* SECTION 1: Storefront Editorial Hero */}
        <section className="border-b border-[#E7E3DA]">
          <div className="mx-auto grid max-w-7xl grid-cols-1 items-stretch lg:grid-cols-12">
            {/* Left Editorial Typography Column */}
            <div className="flex flex-col justify-center px-4 py-12 sm:px-6 lg:col-span-5 lg:px-8 lg:py-20">
              <p className="text-xs font-medium tracking-[0.06em] text-[#665F56]">
                Sunglasses &amp; Optical Eyewear · Pakistan
              </p>

              <h1
                className="mt-4 font-display text-[clamp(2.6rem,4.4vw,4rem)] font-medium leading-[1.06] tracking-[-0.02em] text-[#181715]"
                style={{ textWrap: 'balance' }}
              >
                Sunlit clarity, crafted for every face.
              </h1>

              <p className="mt-5 max-w-md text-[15px] leading-relaxed text-[#575148]">
                Timeless UV400 aviators, warm gradient wayfarers, blue-light opticals,
                and engraved metal ovals — thoughtfully priced from Rs. 1,499 to Rs. 4,999.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => jumpToCollection('all', 'all')}
                  className="inline-flex min-h-[46px] items-center justify-center bg-[#181715] px-7 py-3 text-sm font-medium text-[#FAF9F6] transition-colors hover:bg-[#A65D24] whitespace-nowrap"
                >
                  Explore Collection
                </button>
                <a
                  href={generalWhatsappUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-[46px] items-center gap-2 border-b border-[#181715] pb-0.5 text-sm font-medium text-[#181715] transition-colors hover:border-[#A65D24] hover:text-[#A65D24] whitespace-nowrap"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  Order on WhatsApp
                </a>
              </div>
            </div>

            {/* Right Campaign Visual */}
            <div className="relative min-h-[300px] overflow-hidden bg-[#ECE6DA] sm:min-h-[420px] lg:col-span-7 lg:min-h-[520px]">
              <SmartImage
                src={HERO_IMAGE}
                alt="Solenne Riviera Hybrid tortoiseshell and brushed gold sunglasses resting on sunlit travertine stone"
                objectPosition="55% 50%"
                className="h-full w-full object-cover"
              />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#181715]/65 via-[#181715]/20 to-transparent px-6 py-5 sm:px-8">
                <div className="flex flex-wrap items-end justify-between gap-4 text-[#FAF9F6]">
                  <div>
                    <p className="text-xs tracking-[0.04em] text-[#EAE4D9]">
                      Campaign Frame
                    </p>
                    <p className="font-display text-2xl font-medium">
                      Solenne Riviera Hybrid · Rs. 4,999
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const riviera = PRODUCTS.find(
                        (p) => p.id === 'solenne-riviera-hybrid'
                      );
                      if (riviera) {
                        setQuickViewProduct(riviera);
                        setQuickViewVariantId(riviera.variants[0].id);
                      }
                    }}
                    className="pointer-events-auto border border-[#FAF9F6]/70 bg-[#181715]/30 px-4 py-2 text-xs font-medium text-[#FAF9F6] backdrop-blur-[2px] transition-colors hover:bg-[#FAF9F6] hover:text-[#181715] whitespace-nowrap"
                  >
                    Quick View
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Full-Width Shop by Price Strip */}
          <div className="border-t border-[#E7E3DA] bg-[#F5F3EE]">
            <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
              <span className="text-xs font-medium text-[#665F56]">
                Shop by Price Tier
              </span>
              <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                {PRICE_TIERS.map((tier) => {
                  const isActive = activePrice === tier;
                  return (
                    <button
                      key={tier}
                      type="button"
                      onClick={() => jumpToCollection('all', isActive ? 'all' : tier)}
                      className={`min-h-[36px] px-3.5 py-1.5 text-xs font-medium tabular-nums transition-colors whitespace-nowrap border ${
                        isActive
                          ? 'border-[#181715] bg-[#181715] text-[#FAF9F6]'
                          : 'border-[#DCD7CD] bg-[#FFFFFF] text-[#181715] hover:border-[#181715]'
                      }`}
                    >
                      {formatPKR(tier)}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 2: Signature Collection Grid */}
        <section
          id="collection"
          className="scroll-mt-20 mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24"
        >
          <div className="flex flex-col gap-6 border-b border-[#E7E3DA] pb-8 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-xs text-[#665F56]">Signature Collection</p>
              <h2 className="mt-1.5 font-display text-4xl font-medium tracking-[-0.02em] text-[#181715]">
                Curated Frames
              </h2>
            </div>

            {/* Inline Filter Tabs & Search */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between lg:justify-end">
              <div
                className="flex items-center gap-1 overflow-x-auto border-b border-transparent pb-0.5"
                role="tablist"
                aria-label="Filter by collection"
              >
                {CATEGORY_TABS.map((tab) => {
                  const isActive = activeCategory === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setActiveCategory(tab.id)}
                      className={`min-h-[38px] px-3.5 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors border-b-2 ${
                        isActive
                          ? 'border-[#181715] text-[#181715]'
                          : 'border-transparent text-[#665F56] hover:text-[#181715]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              <div className="relative w-full sm:w-56">
                <Search
                  className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#8C847A]"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search frame or price…"
                  aria-label="Search frames"
                  className="min-h-[38px] w-full border border-[#DCD7CD] bg-[#FFFFFF] py-1.5 pr-3 pl-8 text-xs text-[#181715] placeholder:text-[#8C847A] focus:border-[#181715] focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Active Price Filter Indicator */}
          {(activePrice !== 'all' || activeCategory !== 'all' || searchQuery.trim()) && (
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 text-xs text-[#665F56]">
              <span>
                Showing <strong className="font-medium text-[#181715] tabular-nums">{filteredProducts.length}</strong>{' '}
                {filteredProducts.length === 1 ? 'frame' : 'frames'}
                {activePrice !== 'all' ? ` at ${formatPKR(activePrice)}` : ''}
                {activeCategory !== 'all' ? ` · ${activeCategory}` : ''}
              </span>
              <button
                type="button"
                onClick={resetFilters}
                className="font-medium text-[#181715] underline underline-offset-4 hover:text-[#A65D24]"
              >
                Reset filters
              </button>
            </div>
          )}

          {/* Product Grid */}
          {filteredProducts.length === 0 ? (
            <div className="my-16 border border-[#E7E3DA] bg-[#FFFFFF] px-6 py-16 text-center">
              <Glasses className="mx-auto h-9 w-9 stroke-[1.25] text-[#9E9588]" aria-hidden="true" />
              <p className="mt-4 font-display text-2xl text-[#181715]">
                No frames match that filter
              </p>
              <p className="mt-1.5 text-sm text-[#665F56]">
                Try clearing your search or selecting another price tier.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-6 bg-[#181715] px-5 py-2.5 text-xs font-medium text-[#FAF9F6] hover:bg-[#A65D24]"
              >
                Show All Frames
              </button>
            </div>
          ) : (
            <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onQuickView={(prod, variantId) => {
                    setQuickViewProduct(prod);
                    setQuickViewVariantId(variantId);
                  }}
                  onAddToCart={(prod, variantId) => addToCart(prod, variantId, 1)}
                />
              ))}
            </div>
          )}
        </section>

        {/* SECTION 3: Craft, Promise & Verified Reviews */}
        <section
          id="craft"
          className="scroll-mt-20 border-y border-[#E7E3DA] bg-[#F5F3EE]"
        >
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
            <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-14">
              <div className="lg:col-span-5">
                <p className="text-xs text-[#665F56]">The Solenne Standard</p>
                <h2
                  className="mt-2 font-display text-4xl font-medium leading-[1.1] tracking-[-0.02em] text-[#181715]"
                  style={{ textWrap: 'balance' }}
                >
                  Honest eyewear built for strong sunlight and daily wear.
                </h2>
                <p className="mt-4 text-sm leading-relaxed text-[#575148]">
                  Every frame is inspected for hinge balance, optical clarity, and true
                  UV400 protection before leaving our studio. No inflated retail markups —
                  just five transparent prices across every collection.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-8 sm:grid-cols-3 lg:col-span-7">
                <div className="border-t border-[#D8D3C9] pt-5">
                  <Sparkles className="h-5 w-5 stroke-[1.5] text-[#A65D24]" aria-hidden="true" />
                  <h3 className="mt-3 font-display text-2xl font-medium text-[#181715]">
                    UV400 &amp; Blue-Cut
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#575148]">
                    Full ultraviolet filtering on every tinted lens and anti-glare protection on our optical frames.
                  </p>
                </div>

                <div className="border-t border-[#D8D3C9] pt-5">
                  <Truck className="h-5 w-5 stroke-[1.5] text-[#A65D24]" aria-hidden="true" />
                  <h3 className="mt-3 font-display text-2xl font-medium text-[#181715]">
                    Cash on Delivery
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#575148]">
                    Free delivery across Pakistan on orders of Rs. 3,000+ within 2 to 4 working days.
                  </p>
                </div>

                <div className="border-t border-[#D8D3C9] pt-5">
                  <ShieldCheck className="h-5 w-5 stroke-[1.5] text-[#A65D24]" aria-hidden="true" />
                  <h3 className="mt-3 font-display text-2xl font-medium text-[#181715]">
                    7-Day Exchange
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#575148]">
                    Unsure about frame width? Exchange easily within 7 days if the fit is not quite right.
                  </p>
                </div>
              </div>
            </div>

            {/* Adjacent Attributable Customer Voices */}
            <div className="mt-14 border-t border-[#DCD7CD] pt-12">
              <p className="text-xs text-[#665F56]">Customer Notes</p>
              <div className="mt-6 grid grid-cols-1 gap-8 md:grid-cols-3">
                {CUSTOMER_REVIEWS.map((review) => (
                  <blockquote key={review.id} className="flex flex-col justify-between gap-4">
                    <p className="font-display text-[21px] leading-[1.35] text-[#181715]">
                      &ldquo;{review.quote}&rdquo;
                    </p>
                    <footer className="text-xs text-[#665F56]">
                      <span className="font-semibold text-[#181715]">{review.author}</span>
                      <span aria-hidden="true"> · </span>
                      <span>{review.city}</span>
                      <br />
                      <span>{review.frame}</span>
                    </footer>
                  </blockquote>
                ))}
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* SECTION 4: Boutique Footer */}
      <footer className="bg-[#181715] text-[#EAE4D9]">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">
            <div className="lg:col-span-2">
              <span className="font-display text-3xl font-semibold tracking-[-0.02em] text-[#FAF9F6]">
                Solenne
              </span>
              <p className="mt-3 max-w-sm text-sm leading-relaxed text-[#BFB7AC]">
                Everyday sunglasses and optical frames designed for bright skies and long
                days. Nationwide Cash on Delivery from Lahore to Karachi and Islamabad.
              </p>
              <a
                href={generalWhatsappUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-5 inline-flex items-center gap-2 border border-[#47423B] px-4 py-2 text-xs font-medium text-[#FAF9F6] transition-colors hover:border-[#FAF9F6]"
              >
                <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                Chat on WhatsApp
              </a>
            </div>

            <div>
              <h3 className="text-xs font-semibold text-[#FAF9F6]">Shop by Price</h3>
              <ul className="mt-4 space-y-2.5 text-sm text-[#BFB7AC]">
                {PRICE_TIERS.map((tier) => (
                  <li key={tier}>
                    <button
                      type="button"
                      onClick={() => jumpToCollection('all', tier)}
                      className="tabular-nums transition-colors hover:text-[#FAF9F6]"
                    >
                      {formatPKR(tier)} Frames
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold text-[#FAF9F6]">Collections</h3>
              <ul className="mt-4 space-y-2.5 text-sm text-[#BFB7AC]">
                <li>
                  <button
                    type="button"
                    onClick={() => jumpToCollection('men', 'all')}
                    className="transition-colors hover:text-[#FAF9F6]"
                  >
                    Men&apos;s Sunglasses
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => jumpToCollection('women', 'all')}
                    className="transition-colors hover:text-[#FAF9F6]"
                  >
                    Women&apos;s Sunglasses
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => jumpToCollection('gradients', 'all')}
                    className="transition-colors hover:text-[#FAF9F6]"
                  >
                    Gradient Series
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => jumpToCollection('optical', 'all')}
                    className="transition-colors hover:text-[#FAF9F6]"
                  >
                    Blue-Light Optical
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setOrdersOpen(true)}
                    className="transition-colors hover:text-[#FAF9F6]"
                  >
                    View Saved Orders
                  </button>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-[#2E2B27] pt-6 text-xs text-[#9E968B]">
            <span>© 2026 Solenne Eyewear. All rights reserved.</span>
            <span>Cash on Delivery · Free delivery on Rs. 3,000+</span>
          </div>
        </div>
      </footer>

      {/* Quick View / PDP Modal */}
      <ProductModal
        product={quickViewProduct}
        initialVariantId={quickViewVariantId}
        onClose={() => setQuickViewProduct(null)}
        onAddToCart={addToCart}
        onBuyNow={handleBuyNow}
      />

      {/* Slide-Over Cart & COD Checkout Drawer */}
      <CartDrawer
        isOpen={cartOpen}
        initialStep={cartStep}
        cart={cart}
        onClose={() => setCartOpen(false)}
        onUpdateQuantity={updateCartQuantity}
        onRemoveItem={removeCartItem}
        onOrderComplete={handleOrderComplete}
      />

      {/* Saved Orders Modal */}
      <OrdersModal
        isOpen={ordersOpen}
        orders={orders}
        onClose={() => setOrdersOpen(false)}
      />

      {/* Subtle Add-to-Bag Toast */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="animate-fade-in fixed bottom-5 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2.5 bg-[#181715] px-5 py-3 text-xs font-medium text-[#FAF9F6] shadow-lg"
        >
          <Check className="h-3.5 w-3.5 text-[#D59A62]" aria-hidden="true" />
          <span className="whitespace-nowrap">{toastMessage}</span>
          <button
            type="button"
            onClick={openBag}
            className="ml-1 underline underline-offset-2 text-[#EBD6C0] hover:text-[#FFFFFF] whitespace-nowrap"
          >
            View Bag
          </button>
        </div>
      )}
    </div>
  );
}
