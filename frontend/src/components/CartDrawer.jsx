import { useState } from 'react';

export default function CartDrawer({
  isOpen,
  onClose,
  items,
  onUpdateQty,
  onRemove,
  onClear,
  onCheckout,
}) {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const subtotal = items.reduce((sum, item) => sum + Number(item.price) * item.quantity, 0);

  async function handleCheckoutClick() {
    setError('');
    setSubmitting(true);
    try {
      await onCheckout();
    } catch (err) {
      setError(err.message || 'Checkout failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="drawer-backdrop" onClick={onClose}>
      <aside className="drawer" onClick={(e) => e.stopPropagation()}>
        <div className="drawer-header">
          <h2>Shopping Bag ({items.reduce((sum, i) => sum + i.quantity, 0)})</h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close bag">
            ✕
          </button>
        </div>

        <div className="drawer-body">
          {error && <div className="alert alert-error">{error}</div>}

          {items.length === 0 ? (
            <p className="muted center-text">Your shopping bag is empty.</p>
          ) : (
            <ul className="cart-list">
              {items.map((item) => (
                <li key={item.id} className="cart-item">
                  <img
                    src={item.imageUrl || 'https://placehold.co/120x120?text=Product'}
                    alt={item.name}
                    className="cart-thumb"
                  />
                  <div className="cart-item-info">
                    <div className="cart-item-title">{item.name}</div>
                    <div className="muted">${Number(item.price).toFixed(2)}</div>
                    <div className="qty-controls">
                      <button
                        type="button"
                        className="qty-btn"
                        onClick={() => onUpdateQty(item.id, item.quantity - 1)}
                      >
                        -
                      </button>
                      <span>{item.quantity}</span>
                      <button
                        type="button"
                        className="qty-btn"
                        onClick={() => onUpdateQty(item.id, item.quantity + 1)}
                        disabled={item.quantity >= item.stock}
                      >
                        +
                      </button>
                      <button
                        type="button"
                        className="link-danger"
                        onClick={() => onRemove(item.id)}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {items.length > 0 && (
          <div className="drawer-footer">
            <div className="subtotal-row">
              <span>Subtotal</span>
              <strong>${subtotal.toFixed(2)}</strong>
            </div>
            <div className="drawer-actions">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={onClear}
                disabled={submitting}
              >
                Clear
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={handleCheckoutClick}
                disabled={submitting}
              >
                {submitting ? 'Placing Order...' : 'Checkout'}
              </button>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
