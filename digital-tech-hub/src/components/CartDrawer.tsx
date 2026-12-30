import { useState, type FormEvent } from 'react';
import {
  CheckCircle2,
  CreditCard,
  MessageCircle,
  Minus,
  Plus,
  Send,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { hubApi } from '../lib/api';
import type { CartItem } from '../types';

export function buildProductWhatsAppUrl(
  items: Array<{ brand: string; name: string; quantity?: number; priceNgn?: number | null }>,
  phone = '+2348165291943',
): string {
  const digits = phone.replace(/[^\d]/g, '');
  const normalized = digits.startsWith('0') ? `234${digits.slice(1)}` : digits;
  const lines = items
    .map(
      (i) =>
        `• ${i.quantity ? `${i.quantity}x ` : ''}${i.brand} ${i.name}${i.priceNgn ? ` (₦${i.priceNgn.toLocaleString()})` : ''}`,
    )
    .join('\n');
  const text = encodeURIComponent(
    `Hello MiztahRanking Digital Tech Hub,\nI would like to order / confirm availability & pricing for:\n${lines}`,
  );
  return `https://wa.me/${normalized}?text=${text}`;
}

export function CartDrawer({
  open,
  onClose,
  items,
  paystackEnabled,
  onUpdateQty,
  onRemove,
  onClearCart,
}: {
  open: boolean;
  onClose: () => void;
  items: CartItem[];
  paystackEnabled: boolean;
  onUpdateQty: (productId: string, delta: number) => void;
  onRemove: (productId: string) => void;
  onClearCart: () => void;
}) {
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const allPriced =
    items.length > 0 &&
    items.every((c) => c.product.showPrice && typeof c.product.priceNgn === 'number' && c.product.priceNgn > 0);

  const subtotal = items.reduce((acc, c) => {
    const unit =
      c.product.showPrice && typeof c.product.priceNgn === 'number'
        ? c.product.priceNgn
        : 0;
    return acc + unit * c.quantity;
  }, 0);

  const handleCheckout = async (
    mode: 'ORDER_INQUIRY' | 'PAYSTACK',
    e?: FormEvent,
  ) => {
    if (e) e.preventDefault();
    if (items.length === 0) return;

    setSubmitting(true);
    setErrorMsg('');
    setSuccessMsg('');

    try {
      const callbackUrl = `${window.location.origin}/store`;
      const res = await hubApi.submitStoreOrder({
        customerName,
        customerEmail,
        customerPhone,
        deliveryAddress,
        notes,
        paymentMode: mode,
        callbackUrl,
        items: items.map((c) => ({
          productId: c.product.id,
          quantity: c.quantity,
        })),
      });

      if (res.authorizationUrl) {
        onClearCart();
        window.location.href = res.authorizationUrl;
        return;
      }

      setSuccessMsg(res.message);
      onClearCart();
      setCustomerName('');
      setCustomerEmail('');
      setCustomerPhone('');
      setDeliveryAddress('');
      setNotes('');
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Unable to submit order right now.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="cart-overlay" onClick={onClose}>
          <motion.aside
            className="cart-drawer"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 280 }}
            onClick={(e) => e.stopPropagation()}
            aria-label="Shopping Cart"
          >
            <div className="cart-head">
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <ShoppingBag size={19} />
                <div>
                  <b>Your Device Cart</b>
                  <small>
                    {items.reduce((s, c) => s + c.quantity, 0)} item(s) selected
                  </small>
                </div>
              </div>
              <button
                type="button"
                className="cart-close-btn"
                onClick={onClose}
                aria-label="Close Cart"
              >
                <X size={19} />
              </button>
            </div>

            <div className="cart-body">
              {successMsg && (
                <div className="form-alert success" style={{ marginBottom: 14 }}>
                  <CheckCircle2 size={17} /> {successMsg}
                </div>
              )}

              {items.length === 0 ? (
                <div className="cart-empty">
                  <ShoppingBag size={36} />
                  <h4>Your cart is empty</h4>
                  <p>
                    Browse Phones, Laptops, Accessories or Electronic Appliances
                    and tap <b>Add to Cart</b> on any item.
                  </p>
                </div>
              ) : (
                <>
                  <div className="cart-items-list">
                    {items.map(({ product, quantity }) => (
                      <div className="cart-item" key={product.id}>
                        <img
                          src={product.imageUrl || '/images/svc-web.jpg'}
                          alt={product.name}
                        />
                        <div className="cart-item-info">
                          <small>{product.brand}</small>
                          <b>{product.name}</b>
                          <span className="cart-price-tag">
                            {product.showPrice && product.priceNgn
                              ? `₦${product.priceNgn.toLocaleString()}`
                              : 'Confirmed Price on Request'}
                          </span>
                          <div className="cart-qty-row">
                            <button
                              type="button"
                              onClick={() => onUpdateQty(product.id, -1)}
                              aria-label="Decrease quantity"
                            >
                              <Minus size={13} />
                            </button>
                            <span>{quantity}</span>
                            <button
                              type="button"
                              onClick={() => onUpdateQty(product.id, 1)}
                              aria-label="Increase quantity"
                            >
                              <Plus size={13} />
                            </button>
                            <button
                              type="button"
                              className="cart-remove-btn"
                              onClick={() => onRemove(product.id)}
                              aria-label="Remove item"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="cart-summary-box">
                    <div className="cart-summary-row">
                      <span>Order Total</span>
                      <b>
                        {allPriced && subtotal > 0
                          ? `₦${subtotal.toLocaleString()}`
                          : 'Price confirmed via email / WhatsApp'}
                      </b>
                    </div>
                  </div>

                  <form
                    className="cart-checkout-form"
                    onSubmit={(e) => void handleCheckout('ORDER_INQUIRY', e)}
                  >
                    <h4>Complete Your Order / Request</h4>
                    <label>
                      Full Name *
                      <input
                        required
                        minLength={2}
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        placeholder="Your full name"
                      />
                    </label>
                    <label>
                      Email Address *
                      <input
                        type="email"
                        required
                        value={customerEmail}
                        onChange={(e) => setCustomerEmail(e.target.value)}
                        placeholder="you@example.com"
                      />
                    </label>
                    <label>
                      Phone / WhatsApp *
                      <input
                        required
                        minLength={6}
                        value={customerPhone}
                        onChange={(e) => setCustomerPhone(e.target.value)}
                        placeholder="+234 ..."
                      />
                    </label>
                    <label>
                      Delivery State / Address
                      <input
                        value={deliveryAddress}
                        onChange={(e) => setDeliveryAddress(e.target.value)}
                        placeholder="e.g. Makurdi, Benue State / Abuja / Lagos"
                      />
                    </label>
                    <label>
                      Preferred Spec / Notes
                      <textarea
                        rows={2}
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder="Storage size, color, quantity or pickup preference..."
                      />
                    </label>

                    {errorMsg && <div className="form-alert error">{errorMsg}</div>}

                    <div className="cart-checkout-actions">
                      <button
                        type="submit"
                        className="btn-aurora"
                        disabled={submitting}
                      >
                        <Send size={15} />{' '}
                        {submitting
                          ? 'Submitting Order...'
                          : 'Submit Order / Price Request'}
                      </button>

                      {paystackEnabled && allPriced && subtotal > 0 && (
                        <button
                          type="button"
                          className="btn-paystack"
                          disabled={submitting}
                          onClick={() => void handleCheckout('PAYSTACK')}
                        >
                          <CreditCard size={15} /> Pay Now via Paystack (₦
                          {subtotal.toLocaleString()})
                        </button>
                      )}

                      <a
                        className="btn-whatsapp"
                        href={buildProductWhatsAppUrl(
                          items.map((c) => ({
                            brand: c.product.brand,
                            name: c.product.name,
                            quantity: c.quantity,
                            priceNgn: c.product.showPrice ? c.product.priceNgn : null,
                          })),
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <MessageCircle size={15} /> Order Cart on WhatsApp
                      </a>
                    </div>
                  </form>
                </>
              )}
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
