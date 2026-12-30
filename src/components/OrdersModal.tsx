import { Package, X } from 'lucide-react';
import { useEffect } from 'react';
import { OrderRecord } from '../types/store';
import { formatPKR } from '../utils/format';

interface OrdersModalProps {
  isOpen: boolean;
  orders: OrderRecord[];
  onClose: () => void;
}

export function OrdersModal({ isOpen, orders, onClose }: OrdersModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#181715]/55 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="orders-modal-title"
      onClick={onClose}
    >
      <div
        className="animate-fade-in relative max-h-[85vh] w-full max-w-2xl overflow-y-auto bg-[#FAF9F6] border border-[#E7E3DA] p-6 sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#E7E3DA] pb-4">
          <h2
            id="orders-modal-title"
            className="font-display text-3xl font-medium text-[#181715]"
          >
            Your Saved Orders
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close orders"
            className="flex h-9 w-9 items-center justify-center text-[#181715] hover:bg-[#EFECE5]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {orders.length === 0 ? (
          <div className="py-14 text-center">
            <Package className="mx-auto h-10 w-10 stroke-[1.25] text-[#9E9588]" aria-hidden="true" />
            <p className="mt-4 font-display text-2xl text-[#181715]">No orders yet</p>
            <p className="mt-1.5 text-sm text-[#665F56]">
              Orders placed via Cash on Delivery are saved here on this device for quick reference.
            </p>
          </div>
        ) : (
          <div className="mt-6 space-y-4">
            {orders.map((order) => (
              <div
                key={order.orderNumber}
                className="border border-[#E7E3DA] bg-[#FFFFFF] p-5 space-y-3"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div>
                    <span className="font-display text-2xl font-medium text-[#181715]">
                      #{order.orderNumber}
                    </span>
                    <span className="ml-3 text-xs text-[#2C5234] font-medium">
                      {order.status}
                    </span>
                  </div>
                  <span className="text-xs text-[#665F56]">
                    Est. {order.estimatedDelivery}
                  </span>
                </div>

                <div className="divide-y divide-[#F0EDE6] text-xs">
                  {order.items.map((item) => (
                    <div
                      key={`${order.orderNumber}-${item.productId}-${item.variantName}`}
                      className="flex justify-between gap-4 py-2"
                    >
                      <span className="text-[#4F4A43]">
                        {item.name} · {item.variantName} × {item.quantity}
                      </span>
                      <span className="shrink-0 tabular-nums text-[#181715]">
                        {formatPKR(item.price * item.quantity)}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E7E3DA] pt-3 text-xs">
                  <span className="text-[#665F56]">
                    {order.customer.fullName} · {order.customer.city} · {order.paymentMethod}
                  </span>
                  <span className="text-sm font-semibold text-[#181715] tabular-nums">
                    {formatPKR(order.total)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
