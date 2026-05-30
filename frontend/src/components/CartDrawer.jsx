import React, { useState, useContext } from 'react';
import { AppContext } from '../context/AppContext';
import { X, Trash2, ShoppingBag, ArrowRight, Tag } from 'lucide-react';

const CartDrawer = ({ isOpen, onClose, onOpenCheckout, onOpenAuth }) => {
  const {
    cart,
    updateCartQuantity,
    removeFromCart,
    user,
    discountPercent,
    appliedPromo,
    applyPromoCode,
    removePromoCode
  } = useContext(AppContext);

  const [promoInput, setPromoInput] = useState('');

  if (!isOpen) return null;

  const rawTotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const discountAmount = rawTotal * (discountPercent / 100);
  const totalAmount = rawTotal - discountAmount;

  const handleCheckoutClick = () => {
    onClose(); // close drawer
    if (!user) {
      onOpenAuth(); // prompt user login
    } else {
      onOpenCheckout(); // launch checkout step wizard
    }
  };

  const handlePromoSubmit = (e) => {
    e.preventDefault();
    if (!promoInput.trim()) return;
    const success = applyPromoCode(promoInput);
    if (success) {
      setPromoInput('');
    }
  };

  return (
    <div className="drawer-overlay" onClick={onClose}>
      <div className="drawer" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="drawer-header">
          <h2 className="drawer-title">
            <ShoppingBag size={20} />
            <span>Shopping Cart</span>
          </h2>
          <button className="theme-toggle-btn" onClick={onClose} title="Close Cart">
            <X size={20} />
          </button>
        </div>

        {/* Content Item Scroll */}
        <div className="drawer-content">
          {cart.length === 0 ? (
            <div className="cart-empty-message">
              <ShoppingBag size={48} strokeWidth={1} style={{ color: 'var(--text-tertiary)' }} />
              <h3>Your cart is empty</h3>
              <p>Explore our premium product catalog to add luxury items to your cart.</p>
              <button className="btn btn-primary" onClick={onClose} style={{ marginTop: '12px' }}>
                Browse Catalog
              </button>
            </div>
          ) : (
            <>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                {cart.map((item) => (
                  <div className="cart-item animate-fade" key={item.product}>
                    <img
                      src={item.imageUrl}
                      alt={item.name}
                      className="cart-item-image"
                      onError={(e) => {
                        e.target.src = 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&q=80&w=200';
                      }}
                    />
                    <div className="cart-item-info">
                      <h4 className="cart-item-name">{item.name}</h4>
                      <span className="cart-item-price">${item.price.toFixed(2)}</span>
                      
                      <div className="cart-item-actions">
                        {/* Quantity Selector */}
                        <div className="quantity-control">
                          <button
                            className="quantity-btn"
                            onClick={() => updateCartQuantity(item.product, item.quantity - 1)}
                          >
                            -
                          </button>
                          <span className="quantity-val">{item.quantity}</span>
                          <button
                            className="quantity-btn"
                            onClick={() => updateCartQuantity(item.product, item.quantity + 1)}
                          >
                            +
                          </button>
                        </div>

                        {/* Delete Item */}
                        <button
                          className="btn btn-secondary btn-icon"
                          style={{ width: '32px', height: '32px', border: 'none', background: 'transparent' }}
                          onClick={() => removeFromCart(item.product)}
                          title="Remove Item"
                        >
                          <Trash2 size={15} style={{ color: 'var(--error)' }} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Promo Code Input Section */}
              <div
                className="glass-panel"
                style={{
                  marginTop: '24px',
                  padding: '16px',
                  borderRadius: 'var(--radius-md)',
                  background: 'var(--bg-secondary)',
                  borderStyle: 'dashed'
                }}
              >
                <div className="flex-center" style={{ gap: '8px', marginBottom: '10px', justifyContent: 'flex-start' }}>
                  <Tag size={16} style={{ color: 'var(--primary)' }} />
                  <span style={{ fontSize: '13px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                    Coupons & Offers
                  </span>
                </div>

                {appliedPromo ? (
                  <div
                    className="flex-center animate-fade"
                    style={{
                      justifyContent: 'space-between',
                      background: 'var(--success-glow)',
                      padding: '8px 12px',
                      borderRadius: 'var(--radius-sm)',
                      border: '1px solid var(--success)',
                      color: 'var(--success)',
                      fontSize: '13px',
                      fontWeight: '600'
                    }}
                  >
                    <span>{appliedPromo} ({discountPercent}% OFF)</span>
                    <button
                      onClick={removePromoCode}
                      style={{
                        background: 'none',
                        border: 'none',
                        color: 'var(--success)',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center'
                      }}
                      title="Remove Coupon"
                    >
                      <X size={14} />
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handlePromoSubmit} className="flex-center" style={{ gap: '8px' }}>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="Enter promo (e.g. MART20)"
                      value={promoInput}
                      onChange={(e) => setPromoInput(e.target.value)}
                      style={{ padding: '8px 12px', fontSize: '13px', flex: 1 }}
                    />
                    <button type="submit" className="btn btn-primary" style={{ padding: '8px 16px', fontSize: '12px' }}>
                      Apply
                    </button>
                  </form>
                )}
                {!appliedPromo && (
                  <div style={{ fontSize: '10px', color: 'var(--text-tertiary)', marginTop: '8px', textAlign: 'center' }}>
                    Tip: Use coupon <strong style={{ color: 'var(--primary)' }}>MART20</strong> to get 20% off your purchase!
                  </div>
                )}
              </div>
            </>
          )}
        </div>

        {/* Footer Summary & Checkout */}
        {cart.length > 0 && (
          <div className="drawer-footer">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '8px' }}>
              <div className="summary-row" style={{ fontSize: '14px' }}>
                <span className="summary-label">Items Subtotal</span>
                <span style={{ fontWeight: '600' }}>${rawTotal.toFixed(2)}</span>
              </div>
              
              {discountPercent > 0 && (
                <div className="summary-row" style={{ fontSize: '14px', color: 'var(--success)' }}>
                  <span className="summary-label" style={{ color: 'var(--success)' }}>Coupon Discount ({discountPercent}%)</span>
                  <span style={{ fontWeight: '600' }}>-${discountAmount.toFixed(2)}</span>
                </div>
              )}

              <div className="summary-row" style={{ borderTop: '1px solid var(--border-color)', paddingTop: '10px' }}>
                <span className="summary-label" style={{ fontWeight: '700', color: 'var(--text-primary)' }}>Grand Total</span>
                <span className="summary-value">${totalAmount.toFixed(2)}</span>
              </div>
            </div>
            
            <button className="btn btn-primary" onClick={handleCheckoutClick} style={{ width: '100%' }}>
              <span>Proceed to Checkout</span>
              <ArrowRight size={16} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default CartDrawer;
