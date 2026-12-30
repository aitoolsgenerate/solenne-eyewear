import { OrderRecord } from '../types/store';

export function formatPKR(amount: number): string {
  return `Rs. ${amount.toLocaleString('en-PK')}`;
}

export function getDiscountPercent(price: number, compareAt: number): number {
  if (compareAt <= price) return 0;
  return Math.round(((compareAt - price) / compareAt) * 100);
}

export function generateOrderNumber(): string {
  const num = Math.floor(1000 + Math.random() * 9000);
  return `SOL-${num}`;
}

export function getEstimatedDelivery(): string {
  const now = new Date();
  const min = new Date(now);
  const max = new Date(now);
  min.setDate(now.getDate() + 2);
  max.setDate(now.getDate() + 4);
  const fmt = (d: Date) =>
    d.toLocaleDateString('en-PK', { month: 'short', day: 'numeric' });
  return `${fmt(min)} – ${fmt(max)}`;
}

const CART_KEY = 'solenne_cart_v1';
const ORDERS_KEY = 'solenne_orders_v1';

export function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function saveToStorage<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or private mode failures
  }
}

export const STORAGE_KEYS = {
  CART: CART_KEY,
  ORDERS: ORDERS_KEY,
};

export function createWhatsAppOrderUrl(message: string): string {
  return `https://wa.me/923000000000?text=${encodeURIComponent(message)}`;
}

export function buildOrderSummaryText(order: OrderRecord): string {
  const lines = order.items.map(
    (item) => `• ${item.name} (${item.variantName}) × ${item.quantity} — ${formatPKR(item.price * item.quantity)}`
  );
  return [
    `Hello Solenne Eyewear,`,
    `Confirming Order ${order.orderNumber} (${order.paymentMethod}):`,
    ...lines,
    `Total: ${formatPKR(order.total)}`,
    `Deliver to: ${order.customer.fullName}, ${order.customer.address}, ${order.customer.city}`,
  ].join('\n');
}
