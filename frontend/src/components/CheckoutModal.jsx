import React, { useState, useContext } from 'react';
import { AppContext } from '../context/AppContext';
import { X, CreditCard, Truck, CheckCircle2, Loader2, ArrowLeft } from 'lucide-react';

const CheckoutModal = ({ isOpen, onClose }) => {
  const { cart, createOrder } = useContext(AppContext);
  const [step, setStep] = useState(1); // 1: Shipping, 2: Payment, 3: Completed
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form Fields State
  const [shipping, setShipping] = useState({
    street: '',
    city: '',
    postalCode: '',
    country: '',
  });

  const [payment, setPayment] = useState({
    cardName: '',
    cardNumber: '',
    cardExpiry: '',
    cardCvv: '',
  });

  const [errors, setErrors] = useState({});

  if (!isOpen) return null;

  const totalAmount = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  // Address Inputs Handler
  const handleShippingChange = (e) => {
    const { name, value } = e.target;
    setShipping((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: null }));
  };

  // Card Inputs Handler
  const handlePaymentChange = (e) => {
    const { name, value } = e.target;
    
    // Auto formatting for credit card numbers (xxxx-xxxx-xxxx-xxxx)
    if (name === 'cardNumber') {
      const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
      const matches = v.match(/\d{4,16}/g);
      const match = (matches && matches[0]) || '';
      const parts = [];

      for (let i = 0, len = match.length; i < len; i += 4) {
        parts.push(match.substring(i, i + 4));
      }

      if (parts.length > 0) {
        setPayment((prev) => ({ ...prev, cardNumber: parts.join(' ') }));
      } else {
        setPayment((prev) => ({ ...prev, cardNumber: v }));
      }
    } 
    // Auto formatting for Expiration Date (MM/YY)
    else if (name === 'cardExpiry') {
      const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
      if (v.length >= 2) {
        setPayment((prev) => ({ ...prev, cardExpiry: `${v.substring(0, 2)}/${v.substring(2, 4)}` }));
      } else {
        setPayment((prev) => ({ ...prev, cardExpiry: v }));
      }
    } 
    // CVV input
    else if (name === 'cardCvv') {
      const v = value.replace(/[^0-9]/gi, '').substring(0, 3);
      setPayment((prev) => ({ ...prev, cardCvv: v }));
    } 
    else {
      setPayment((prev) => ({ ...prev, [name]: value }));
    }

    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: null }));
  };

  // Verify Stage 1 inputs
  const validateShipping = () => {
    const errs = {};
    if (!shipping.street.trim()) errs.street = 'Street address is required';
    if (!shipping.city.trim()) errs.city = 'City is required';
    if (!shipping.postalCode.trim()) errs.postalCode = 'Postal code is required';
    if (!shipping.country.trim()) errs.country = 'Country is required';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  // Verify Stage 2 inputs
  const validatePayment = () => {
    const errs = {};
    if (!payment.cardName.trim()) errs.cardName = 'Cardholder name is required';
    if (payment.cardNumber.replace(/\s/g, '').length < 16) errs.cardNumber = 'Provide a full 16-digit card number';
    if (payment.cardExpiry.length < 5) errs.cardExpiry = 'Provide expiry (MM/YY)';
    if (payment.cardCvv.length < 3) errs.cardCvv = 'Provide CVV';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleNextStep = (e) => {
    e.preventDefault();
    if (step === 1) {
      if (validateShipping()) setStep(2);
    }
  };

  const handleOrderSubmit = async (e) => {
    e.preventDefault();
    if (!validatePayment()) return;

    setIsSubmitting(true);
    // Simulate transaction delay
    setTimeout(async () => {
      const success = await createOrder(shipping);
      setIsSubmitting(false);
      if (success) {
        setStep(3);
      }
    }, 1500);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-box" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '600px' }}>
        <button className="modal-close" onClick={onClose} title="Close Wizard">
          <X size={20} />
        </button>

        {/* Wizard Step Navigation */}
        <div className="checkout-steps">
          <div className={`checkout-step-node ${step >= 1 ? 'active' : ''} ${step > 1 ? 'completed' : ''}`}>
            <div className="step-circle">{step > 1 ? '✓' : '1'}</div>
            <span className="step-label">Shipping</span>
          </div>
          <div className={`checkout-step-node ${step >= 2 ? 'active' : ''} ${step > 2 ? 'completed' : ''}`}>
            <div className="step-circle">{step > 2 ? '✓' : '2'}</div>
            <span className="step-label">Payment</span>
          </div>
          <div className={`checkout-step-node ${step === 3 ? 'active' : ''}`}>
            <div className="step-circle">3</div>
            <span className="step-label">Fulfillment</span>
          </div>
        </div>

        {/* Step 1: Shipping Form */}
        {step === 1 && (
          <form className="dialog-form animate-fade" onSubmit={handleNextStep}>
            <h2 style={{ marginBottom: '8px' }}>Delivery Address</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '14px', marginBottom: '16px' }}>
              Provide the shipping address for order dispatch.
            </p>

            <div className="form-group">
              <label className="form-label">Street Address</label>
              <input
                type="text"
                name="street"
                className="form-input"
                placeholder="123 Luxury Road, Apt 4B"
                value={shipping.street}
                onChange={handleShippingChange}
              />
              {errors.street && <span style={{ color: 'var(--error)', fontSize: '12px' }}>{errors.street}</span>}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div className="form-group">
                <label className="form-label">City</label>
                <input
                  type="text"
                  name="city"
                  className="form-input"
                  placeholder="New York"
                  value={shipping.city}
                  onChange={handleShippingChange}
                />
                {errors.city && <span style={{ color: 'var(--error)', fontSize: '12px' }}>{errors.city}</span>}
              </div>

              <div className="form-group">
                <label className="form-label">Postal Code</label>
                <input
                  type="text"
                  name="postalCode"
                  className="form-input"
                  placeholder="10001"
                  value={shipping.postalCode}
                  onChange={handleShippingChange}
                />
                {errors.postalCode && <span style={{ color: 'var(--error)', fontSize: '12px' }}>{errors.postalCode}</span>}
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Country</label>
              <input
                type="text"
                name="country"
                className="form-input"
                placeholder="United States"
                value={shipping.country}
                onChange={handleShippingChange}
              />
              {errors.country && <span style={{ color: 'var(--error)', fontSize: '12px' }}>{errors.country}</span>}
            </div>

            <div className="dialog-actions">
              <button type="button" className="btn btn-secondary" onClick={onClose}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary">
                <span>Continue to Payment</span>
                <Truck size={16} />
              </button>
            </div>
          </form>
        )}

        {/* Step 2: Payment Simulated Card */}
        {step === 2 && (
          <form className="dialog-form animate-fade" onSubmit={handleOrderSubmit}>
            <div className="flex-center" style={{ justifyContent: 'space-between', marginBottom: '8px' }}>
              <h2>Simulated Checkout</h2>
              <span className="summary-value" style={{ fontSize: '18px' }}>Total: ${totalAmount.toFixed(2)}</span>
            </div>
            
            {/* Elegant credit card mockup preview */}
            <div
              className="glass-panel"
              style={{
                background: 'linear-gradient(135deg, hsl(250, 80%, 60%), hsl(320, 80%, 55%))',
                borderRadius: 'var(--radius-md)',
                padding: '24px',
                color: 'white',
                minHeight: '160px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                boxShadow: 'var(--shadow-md)',
                border: 'none',
                marginBottom: '16px'
              }}
            >
              <div className="flex-center" style={{ justifyContent: 'space-between', width: '100%' }}>
                <CreditCard size={32} strokeWidth={1.5} />
                <span style={{ fontSize: '11px', fontWeight: '800', letterSpacing: '1px', textTransform: 'uppercase' }}>
                  Secure Pay
                </span>
              </div>
              <div style={{ fontSize: '18px', letterSpacing: '2px', fontFamily: 'monospace', margin: '20px 0' }}>
                {payment.cardNumber || '•••• •••• •••• ••••'}
              </div>
              <div className="flex-center" style={{ justifyContent: 'space-between', width: '100%', fontSize: '12px' }}>
                <div>
                  <div style={{ opacity: 0.6, textTransform: 'uppercase', fontSize: '9px' }}>Cardholder</div>
                  <div style={{ fontWeight: '600' }}>{payment.cardName.toUpperCase() || 'YOUR NAME'}</div>
                </div>
                <div>
                  <div style={{ opacity: 0.6, textTransform: 'uppercase', fontSize: '9px' }}>Expires</div>
                  <div style={{ fontWeight: '600' }}>{payment.cardExpiry || 'MM/YY'}</div>
                </div>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Cardholder Name</label>
              <input
                type="text"
                name="cardName"
                className="form-input"
                placeholder="John Doe"
                value={payment.cardName}
                onChange={handlePaymentChange}
              />
              {errors.cardName && <span style={{ color: 'var(--error)', fontSize: '12px' }}>{errors.cardName}</span>}
            </div>

            <div className="form-group">
              <label className="form-label">Card Number</label>
              <input
                type="text"
                name="cardNumber"
                className="form-input"
                placeholder="4111 2222 3333 4444"
                maxLength="19"
                value={payment.cardNumber}
                onChange={handlePaymentChange}
              />
              {errors.cardNumber && <span style={{ color: 'var(--error)', fontSize: '12px' }}>{errors.cardNumber}</span>}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div className="form-group">
                <label className="form-label">Expiration Date</label>
                <input
                  type="text"
                  name="cardExpiry"
                  className="form-input"
                  placeholder="MM/YY"
                  maxLength="5"
                  value={payment.cardExpiry}
                  onChange={handlePaymentChange}
                />
                {errors.cardExpiry && <span style={{ color: 'var(--error)', fontSize: '12px' }}>{errors.cardExpiry}</span>}
              </div>

              <div className="form-group">
                <label className="form-label">CVV Code</label>
                <input
                  type="password"
                  name="cardCvv"
                  className="form-input"
                  placeholder="•••"
                  maxLength="3"
                  value={payment.cardCvv}
                  onChange={handlePaymentChange}
                />
                {errors.cardCvv && <span style={{ color: 'var(--error)', fontSize: '12px' }}>{errors.cardCvv}</span>}
              </div>
            </div>

            <div className="dialog-actions">
              <button
                type="button"
                className="btn btn-secondary"
                disabled={isSubmitting}
                onClick={() => setStep(1)}
                style={{ padding: '12px 18px' }}
              >
                <ArrowLeft size={16} />
              </button>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={isSubmitting}
                style={{ flex: 1 }}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    <span>Processing Payment...</span>
                  </>
                ) : (
                  <>
                    <span>Pay ${totalAmount.toFixed(2)}</span>
                    <CheckCircle2 size={16} />
                  </>
                )}
              </button>
            </div>
          </form>
        )}

        {/* Step 3: Order Confirmation Success */}
        {step === 3 && (
          <div className="flex-center animate-fade" style={{ flexDirection: 'column', padding: '24px 0', textAlign: 'center' }}>
            <div
              className="flex-center"
              style={{
                width: '72px',
                height: '72px',
                borderRadius: '50%',
                background: 'var(--success-glow)',
                color: 'var(--success)',
                marginBottom: '20px'
              }}
            >
              <CheckCircle2 size={40} />
            </div>
            <h2 style={{ marginBottom: '10px' }}>Order Placed Successfully!</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '15px', maxWidth: '400px', marginBottom: '24px' }}>
              Thank you for your purchase! We have successfully received your payment. You can track your order status in real-time from your profile dashboard.
            </p>
            
            <button className="btn btn-primary" onClick={onClose} style={{ padding: '12px 32px' }}>
              Track My Order
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default CheckoutModal;
