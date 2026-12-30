export type CollectionCategory = 'all' | 'men' | 'women' | 'gradients' | 'optical';

export type PriceTier = 1499 | 1999 | 2500 | 3000 | 4999;

export interface ColorVariant {
  id: string;
  name: string;
  swatchHex: string;
  secondaryHex?: string;
  filterCss: string;
}

export interface Product {
  id: string;
  name: string;
  series: string;
  subtitle: string;
  description: string;
  price: PriceTier;
  compareAtPrice: number;
  image: string;
  imageAlt: string;
  imageObjectPosition?: string;
  imageScale?: string;
  categories: Exclude<CollectionCategory, 'all'>[];
  tag?: string;
  rating: number;
  reviewCount: number;
  frameMaterial: string;
  lensSpec: string;
  dimensions: string;
  fit: string;
  includes: string;
  variants: ColorVariant[];
}

export interface CartItem {
  key: string; // `${productId}:${variantId}`
  productId: string;
  variantId: string;
  quantity: number;
}

export interface CheckoutFormData {
  fullName: string;
  phone: string;
  city: string;
  address: string;
  postalCode: string;
  notes: string;
}

export interface OrderRecord {
  orderNumber: string;
  createdAt: string;
  status: 'Confirmed — Preparing Dispatch';
  paymentMethod: 'Cash on Delivery';
  estimatedDelivery: string;
  customer: CheckoutFormData;
  items: Array<{
    productId: string;
    name: string;
    variantName: string;
    price: number;
    quantity: number;
    image: string;
  }>;
  subtotal: number;
  deliveryFee: number;
  total: number;
}

export interface CustomerReview {
  id: string;
  author: string;
  city: string;
  frame: string;
  quote: string;
  date: string;
}
