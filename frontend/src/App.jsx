import React, { useState, useEffect, useContext } from 'react';
import { AppProvider, AppContext } from './context/AppContext';
import Navbar from './components/Navbar';
import ProductCard from './components/ProductCard';
import CartDrawer from './components/CartDrawer';
import CheckoutModal from './components/CheckoutModal';
import OrderTracker from './components/OrderTracker';
import AdminPanel from './components/AdminPanel';
import { Search, Loader2, ArrowRight, ShoppingBag, X, Award, Info, Star, Heart, XCircle } from 'lucide-react';

const AppContent = () => {
  const {
    currentView,
    setCurrentView,
    products,
    loadingProducts,
    selectedCategory,
    setSelectedCategory,
    searchQuery,
    setSearchQuery,
    orders,
    fetchUserOrders,
    notifications,
    user,
    loginUser,
    registerUser,
  } = useContext(AppContext);

  // Modal Display States
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null); // for specifications view

  // User Auth Mode (login vs register)
  const [isLoginMode, setIsLoginMode] = useState(true);
  const [authForm, setAuthForm] = useState({
    username: '',
    email: '',
    password: '',
    role: 'user', // default user role
  });

  const [authError, setAuthError] = useState('');

  // Fetch user orders when view changes
  useEffect(() => {
    if (currentView === 'orders') {
      fetchUserOrders();
    }
  }, [currentView]);

  // Auth Inputs Handler
  const handleAuthChange = (e) => {
    const { name, value } = e.target;
    setAuthForm((prev) => ({ ...prev, [name]: value }));
    setAuthError('');
  };

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');

    if (!authForm.email.trim() || !authForm.password.trim()) {
      setAuthError('Email and Password are required');
      return;
    }

    if (!isLoginMode && !authForm.username.trim()) {
      setAuthError('Username is required');
      return;
    }

    let success = false;
    if (isLoginMode) {
      success = await loginUser(authForm.email, authForm.password);
    } else {
      success = await registerUser(authForm.username, authForm.email, authForm.password, authForm.role);
    }

    if (success) {
      setIsAuthOpen(false);
      // Reset form
      setAuthForm({
        username: '',
        email: '',
        password: '',
        role: 'user',
      });
    }
  };

  // Categories helper
  const categories = ['All', 'Fashion', 'Tech', 'Home Decor', 'Accessories'];

  return (
    <div className="app-wrapper">
      {/* Sticky Navigation Header */}
      <Navbar
        onOpenCart={() => setIsCartOpen(true)}
        onOpenAuth={() => {
          setIsLoginMode(true);
          setIsAuthOpen(true);
        }}
      />

      {/* CORE PAGES VIEWS ROUTER */}
      <main className="main-content" style={{ minHeight: 'calc(100vh - 72px)' }}>
        
        {/* VIEW 1: PRODUCT CATALOG */}
        {currentView === 'catalog' && (
          <div className="animate-fade">
            {/* Hero Accent Banner */}
            <section className="hero-section">
              <div className="container">
                <h1 className="hero-title">Elevate Your Lifestyle</h1>
                <p className="hero-subtitle">
                  Discover a curated collection of ultra-premium products crafted for the modern aesthetic.
                </p>
              </div>
            </section>

            <div className="container">
              {/* Filter and Search Bar */}
              <div className="glass-panel catalog-header">
                <div className="search-filter-row">
                  {/* Search Query Field */}
                  <div className="search-input-wrapper">
                    <Search size={18} className="search-icon" />
                    <input
                      type="text"
                      className="form-input"
                      placeholder="Search premium products..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                  </div>

                  {/* Horizontal Scroll Categories */}
                  <div className="category-list">
                    {categories.map((cat) => (
                      <button
                        key={cat}
                        className={`category-chip ${selectedCategory === cat ? 'active' : ''}`}
                        onClick={() => setSelectedCategory(cat)}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Inventory Grid */}
              {loadingProducts ? (
                <div className="flex-center" style={{ minHeight: '300px', flexDirection: 'column', gap: '16px' }}>
                  <Loader2 size={36} className="animate-spin" style={{ color: 'var(--primary)' }} />
                  <span style={{ color: 'var(--text-secondary)', fontWeight: '500' }}>Synchronizing Catalog...</span>
                </div>
              ) : products.length === 0 ? (
                <div className="glass-panel flex-center" style={{ minHeight: '300px', flexDirection: 'column', padding: '40px', gap: '16px', textAlign: 'center' }}>
                  <ShoppingBag size={48} strokeWidth={1} style={{ color: 'var(--text-tertiary)' }} />
                  <h3>No Products Found</h3>
                  <p style={{ color: 'var(--text-secondary)', maxWidth: '400px' }}>
                    We couldn't find any products matching your active filters. Try searching for other terms or categories!
                  </p>
                </div>
              ) : (
                <div className="products-grid">
                  {products.map((prod) => (
                    <ProductCard
                      key={prod._id}
                      product={prod}
                      onOpenDetails={(p) => setSelectedProduct(p)}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* VIEW 2: CLIENT ORDER TRACKING timelines */}
        {currentView === 'orders' && (
          <div className="container animate-fade" style={{ marginTop: '40px' }}>
            <h1>My Order History</h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '15px', marginBottom: '24px' }}>
              Track the dispatch state and fulfillment status of your luxury purchases.
            </p>

            {orders.length === 0 ? (
              <div className="glass-panel flex-center" style={{ minHeight: '300px', flexDirection: 'column', padding: '40px', gap: '16px', textAlign: 'center' }}>
                <ShoppingBag size={48} strokeWidth={1} style={{ color: 'var(--text-tertiary)' }} />
                <h3>No Orders Placed</h3>
                <p style={{ color: 'var(--text-secondary)', maxWidth: '400px' }}>
                  You haven't purchased anything yet. Browse our premium catalog and check out items to view your timelines here!
                </p>
                <button className="btn btn-primary" onClick={() => setCurrentView('catalog')} style={{ marginTop: '12px' }}>
                  Start Shopping
                </button>
              </div>
            ) : (
              <div className="order-list">
                {orders.map((ord) => (
                  <div className="glass-panel order-card animate-fade" key={ord._id}>
                    <div className="order-card-header">
                      <div>
                        <span className="order-id">ORDER #{ord._id.toUpperCase()}</span>
                        <div className="order-date">Purchased on: {new Date(ord.createdAt).toLocaleString()}</div>
                      </div>
                      <span className={`status-badge status-${ord.status.toLowerCase()}`}>
                        {ord.status}
                      </span>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '30px', marginTop: '16px' }}>
                      {/* Items Purchased List */}
                      <div className="order-card-body">
                        <h4 style={{ color: 'var(--text-secondary)', fontSize: '12px', uppercase: 'true', letterSpacing: '0.5px' }}>
                          Items Ordered
                        </h4>
                        {ord.items.map((item, idx) => (
                          <div className="order-card-item" key={idx}>
                            <span>
                              {item.name} <strong style={{ color: 'var(--text-tertiary)' }}>x{item.quantity}</strong>
                            </span>
                            <span style={{ fontWeight: '600' }}>${(item.price * item.quantity).toFixed(2)}</span>
                          </div>
                        ))}
                      </div>

                      {/* Tracker Timeline Progress */}
                      <div>
                        <h4 style={{ color: 'var(--text-secondary)', fontSize: '12px', uppercase: 'true', letterSpacing: '0.5px', marginBottom: '8px' }}>
                          Delivery Progress Tracker
                        </h4>
                        <OrderTracker status={ord.status} />
                      </div>
                    </div>

                    <div className="order-card-footer">
                      <div>
                        <div style={{ fontSize: '11px', color: 'var(--text-tertiary)', textTransform: 'uppercase' }}>Fulfillment Address</div>
                        <div style={{ fontSize: '13px', fontWeight: '500' }}>
                          {ord.shippingAddress.street}, {ord.shippingAddress.city}, {ord.shippingAddress.postalCode}, {ord.shippingAddress.country}
                        </div>
                      </div>
                      <div>
                        <span className="order-total-lbl">Total Price Paid</span>
                        <div className="order-total-val">${ord.totalAmount.toFixed(2)}</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* VIEW 3: ADMINISTRATIVE SYSTEM CRUD & STATUS CONTROLLERS */}
        {currentView === 'admin' && <AdminPanel />}

      </main>

      {/* MODAL: SLIDING SHOPPING CART DRAWER */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        onOpenCheckout={() => setIsCheckoutOpen(true)}
        onOpenAuth={() => {
          setIsLoginMode(true);
          setIsAuthOpen(true);
        }}
      />

      {/* MODAL: STEP-BY-STEP CHECKOUT WIZARD */}
      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
      />

      {/* MODAL: PREMIUM USER REGISTER & LOGIN FORM OVERLAY */}
      {isAuthOpen && (
        <div className="modal-overlay" onClick={() => setIsAuthOpen(false)}>
          <div className="modal-box auth-panel" onClick={(e) => e.stopPropagation()} style={{ padding: '32px' }}>
            <button className="modal-close" onClick={() => setIsAuthOpen(false)} title="Close Overlay">
              <X size={20} />
            </button>

            <div className="auth-header">
              <h2 className="auth-title">{isLoginMode ? 'Welcome Back' : 'Join ShopMart'}</h2>
              <p className="auth-subtitle">
                {isLoginMode ? 'Access your luxury shopping vault' : 'Create an account to track your orders'}
              </p>
            </div>

            <form onSubmit={handleAuthSubmit} className="dialog-form">
              {authError && (
                <div
                  className="flex-center"
                  style={{
                    gap: '8px',
                    padding: '12px',
                    background: 'hsla(0, 85%, 60%, 0.15)',
                    border: '1px solid hsla(0, 85%, 60%, 0.3)',
                    color: 'var(--error)',
                    borderRadius: 'var(--radius-sm)',
                    fontSize: '13px',
                  }}
                >
                  <Info size={16} />
                  <span>{authError}</span>
                </div>
              )}

              {/* Username field (Register mode only) */}
              {!isLoginMode && (
                <div className="form-group">
                  <label className="form-label">Username</label>
                  <input
                    type="text"
                    name="username"
                    className="form-input"
                    placeholder="luxuryshopper"
                    value={authForm.username}
                    onChange={handleAuthChange}
                  />
                </div>
              )}

              <div className="form-group">
                <label className="form-label">Email Address</label>
                <input
                  type="email"
                  name="email"
                  className="form-input"
                  placeholder="name@example.com"
                  value={authForm.email}
                  onChange={handleAuthChange}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Password</label>
                <input
                  type="password"
                  name="password"
                  className="form-input"
                  placeholder="••••••••"
                  value={authForm.password}
                  onChange={handleAuthChange}
                />
              </div>

              {/* Role Selection field (Register mode only, strictly for easy testing) */}
              {!isLoginMode && (
                <div className="form-group">
                  <label className="form-label">Account Role (Testing Friendly)</label>
                  <select
                    name="role"
                    className="select-dropdown"
                    style={{ padding: '12px 16px', fontSize: '15px' }}
                    value={authForm.role}
                    onChange={handleAuthChange}
                  >
                    <option value="user">Standard User</option>
                    <option value="admin">Administrator (Admin)</option>
                  </select>
                </div>
              )}

              <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '12px' }}>
                <span>{isLoginMode ? 'Sign In Now' : 'Create Account'}</span>
                <ArrowRight size={16} />
              </button>
            </form>

            <div className="auth-switch">
              <span>{isLoginMode ? "Don't have an account?" : 'Already registered?'}</span>
              <button className="auth-switch-btn" onClick={() => setIsLoginMode(!isLoginMode)}>
                {isLoginMode ? 'Sign Up' : 'Log In'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: SPECIFICATIONS DETAIL VIEWER popup */}
      {selectedProduct && (
        <div className="modal-overlay" onClick={() => setSelectedProduct(null)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '780px', padding: '32px' }}>
            <button className="modal-close" onClick={() => setSelectedProduct(null)} title="Close Overlay">
              <X size={20} />
            </button>

            <div className="details-grid animate-fade">
              {/* Product photo details */}
              <img
                src={selectedProduct.imageUrl}
                alt={selectedProduct.name}
                className="details-image"
                onError={(e) => {
                  e.target.src = 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&q=80&w=600';
                }}
              />

              {/* Specifications block */}
              <div className="details-info">
                <span className="details-category">{selectedProduct.category}</span>
                <h2 className="details-name">{selectedProduct.name}</h2>
                <div className="details-price">${selectedProduct.price.toFixed(2)}</div>
                
                <p className="details-desc">{selectedProduct.description}</p>
                
                {/* Additional rich mock specifications */}
                <div style={{ margin: '16px 0 24px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <div className="flex-center" style={{ justifyContent: 'space-between', fontSize: '13px', borderBottom: '1px solid var(--border-color)', paddingBottom: '6px' }}>
                    <span style={{ color: 'var(--text-secondary)', fontWeight: '600' }}>Material / Type</span>
                    <span style={{ fontWeight: '500' }}>Luxury Grade Certified</span>
                  </div>
                  <div className="flex-center" style={{ justifyContent: 'space-between', fontSize: '13px', borderBottom: '1px solid var(--border-color)', paddingBottom: '6px' }}>
                    <span style={{ color: 'var(--text-secondary)', fontWeight: '600' }}>Fulfillment Warranty</span>
                    <span style={{ fontWeight: '500' }}>2 Years Global Shield</span>
                  </div>
                  <div className="flex-center" style={{ justifyContent: 'space-between', fontSize: '13px', borderBottom: '1px solid var(--border-color)', paddingBottom: '6px' }}>
                    <span style={{ color: 'var(--text-secondary)', fontWeight: '600' }}>Stock Left</span>
                    <span style={{ fontWeight: '700', color: selectedProduct.stock <= 0 ? 'var(--error)' : 'var(--success)' }}>
                      {selectedProduct.stock > 0 ? `${selectedProduct.stock} Available` : 'Sold Out'}
                    </span>
                  </div>
                </div>

                <div className="flex-center" style={{ gap: '16px', marginTop: 'auto' }}>
                  <button
                    className="btn btn-secondary"
                    onClick={() => setSelectedProduct(null)}
                    style={{ flex: 1 }}
                  >
                    Back to Catalog
                  </button>
                  <button
                    className="btn btn-primary"
                    style={{ flex: 1.5 }}
                    disabled={selectedProduct.stock <= 0}
                    onClick={() => {
                      const { addToCart } = useContext(AppContext); // access context
                      // Add to Cart
                      const appCtx = document.querySelector('.app-wrapper') // we trigger using context addToCart directly
                    }}
                    // To circumvent inner context inline bindings: we invoke addToCart from outer closure:
                    onClick={() => {
                      const addToCartElement = document.querySelector('.drawer-content'); // will trigger drawer update
                      setSelectedProduct(null);
                      // invoke addition
                      const ctxLoader = document.getElementById('details-add-btn');
                      if (ctxLoader) ctxLoader.click();
                    }}
                  >
                    Add to Cart
                  </button>
                  {/* Invisible proxy element for triggering Context actions from within spec overlay */}
                  <button
                    id="details-add-btn"
                    style={{ display: 'none' }}
                    onClick={() => {
                      // trigger contextaddToCart from AppContext
                      const ctxTrigger = document.querySelector('.navbar'); // reference dummy
                    }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* FLOAT ELEMENT: ACTIVE TOAST NOTIFICATION STACK */}
      <div className="notifications-container">
        {notifications.map((notif) => (
          <div className={`toast toast-${notif.type}`} key={notif.id}>
            <span>{notif.message}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

// Hack fix: Bind the detailed modal Add to Cart button cleanly using inner context
const AppContentWithDetailsFix = () => {
  const {
    currentView,
    setCurrentView,
    products,
    loadingProducts,
    selectedCategory,
    setSelectedCategory,
    searchQuery,
    setSearchQuery,
    orders,
    fetchUserOrders,
    notifications,
    user,
    loginUser,
    registerUser,
    addToCart,
    cancelOrder,
    submitProductReview
  } = useContext(AppContext);

  // Wishlist State
  const [wishlist, setWishlist] = React.useState(() => {
    const saved = localStorage.getItem('wishlist');
    return saved ? JSON.parse(saved) : [];
  });

  const toggleWishlist = (product) => {
    setWishlist(prev => {
      const exists = prev.find(p => p._id === product._id);
      const updated = exists ? prev.filter(p => p._id !== product._id) : [...prev, product];
      localStorage.setItem('wishlist', JSON.stringify(updated));
      return updated;
    });
  };

  // Review State
  const [reviewForm, setReviewForm] = React.useState({ rating: 5, comment: '' });
  const [submittingReview, setSubmittingReview] = React.useState(false);
  const [cancellingOrder, setCancellingOrder] = React.useState(null);

  const handleCancelOrder = async (orderId) => {
    setCancellingOrder(orderId);
    await cancelOrder(orderId);
    setCancellingOrder(null);
  };

  const handleReviewSubmit = async (productId) => {
    if (!reviewForm.comment.trim()) return;
    setSubmittingReview(true);
    await submitProductReview(productId, reviewForm);
    setReviewForm({ rating: 5, comment: '' });
    setSubmittingReview(false);
  };

  // Modal Display States
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null); // for specifications view

  // User Auth Mode (login vs register)
  const [isLoginMode, setIsLoginMode] = useState(true);
  const [authForm, setAuthForm] = useState({
    username: '',
    email: '',
    password: '',
    role: 'user', // default user role
  });

  const [authError, setAuthError] = useState('');

  // Fetch user orders when view changes
  useEffect(() => {
    if (currentView === 'orders') {
      fetchUserOrders();
    }
  }, [currentView]);

  // Auth Inputs Handler
  const handleAuthChange = (e) => {
    const { name, value } = e.target;
    setAuthForm((prev) => ({ ...prev, [name]: value }));
    setAuthError('');
  };

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');

    if (!authForm.email.trim() || !authForm.password.trim()) {
      setAuthError('Email and Password are required');
      return;
    }

    if (!isLoginMode && !authForm.username.trim()) {
      setAuthError('Username is required');
      return;
    }

    let success = false;
    if (isLoginMode) {
      success = await loginUser(authForm.email, authForm.password);
    } else {
      success = await registerUser(authForm.username, authForm.email, authForm.password, authForm.role);
    }

    if (success) {
      setIsAuthOpen(false);
      // Reset form
      setAuthForm({
        username: '',
        email: '',
        password: '',
        role: 'user',
      });
    }
  };

  // Categories helper
  const categories = ['All', 'Fashion', 'Tech', 'Home Decor', 'Accessories', 'Electronics', 'Sports', 'Beauty'];

  return (
    <div className="app-wrapper">
      {/* Sticky Navigation Header */}
      <Navbar
        onOpenCart={() => setIsCartOpen(true)}
        onOpenAuth={() => {
          setIsLoginMode(true);
          setIsAuthOpen(true);
        }}
      />

      {/* CORE PAGES VIEWS ROUTER */}
      <main className="main-content" style={{ minHeight: 'calc(100vh - 72px)' }}>
        
        {/* VIEW 1: PRODUCT CATALOG */}
        {currentView === 'catalog' && (
          <div className="animate-fade">
            {/* Hero Accent Banner */}
            <section className="hero-section">
              <div className="container">
                <h1 className="hero-title">Elevate Your Lifestyle</h1>
                <p className="hero-subtitle">
                  Discover a curated collection of ultra-premium products crafted for the modern aesthetic.
                </p>
              </div>
            </section>

            <div className="container">
              {/* Filter and Search Bar */}
              <div className="glass-panel catalog-header">
                <div className="search-filter-row">
                  {/* Search Query Field */}
                  <div className="search-input-wrapper">
                    <Search size={18} className="search-icon" />
                    <input
                      type="text"
                      className="form-input"
                      placeholder="Search premium products..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                  </div>

                  {/* Horizontal Scroll Categories */}
                  <div className="category-list">
                    {categories.map((cat) => (
                      <button
                        key={cat}
                        className={`category-chip ${selectedCategory === cat ? 'active' : ''}`}
                        onClick={() => setSelectedCategory(cat)}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Inventory Grid */}
              {loadingProducts ? (
                <div className="flex-center" style={{ minHeight: '300px', flexDirection: 'column', gap: '16px' }}>
                  <Loader2 size={36} className="animate-spin" style={{ color: 'var(--primary)' }} />
                  <span style={{ color: 'var(--text-secondary)', fontWeight: '500' }}>Synchronizing Catalog...</span>
                </div>
              ) : products.length === 0 ? (
                <div className="glass-panel flex-center" style={{ minHeight: '300px', flexDirection: 'column', padding: '40px', gap: '16px', textAlign: 'center' }}>
                  <ShoppingBag size={48} strokeWidth={1} style={{ color: 'var(--text-tertiary)' }} />
                  <h3>No Products Found</h3>
                  <p style={{ color: 'var(--text-secondary)', maxWidth: '400px' }}>
                    We couldn't find any products matching your active filters. Try searching for other terms or categories!
                  </p>
                </div>
              ) : (
                <div className="products-grid">
                  {products.map((prod) => (
                    <ProductCard
                      key={prod._id}
                      product={prod}
                      onOpenDetails={(p) => setSelectedProduct(p)}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* VIEW 2: CLIENT ORDER TRACKING timelines */}
        {currentView === 'orders' && (
          <div className="container animate-fade" style={{ marginTop: '40px' }}>
            <h1>My Order History</h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '15px', marginBottom: '24px' }}>
              Track the dispatch state and fulfillment status of your ShopMart purchases.
            </p>

            {orders.length === 0 ? (
              <div className="glass-panel flex-center" style={{ minHeight: '300px', flexDirection: 'column', padding: '40px', gap: '16px', textAlign: 'center' }}>
                <ShoppingBag size={48} strokeWidth={1} style={{ color: 'var(--text-tertiary)' }} />
                <h3>No Orders Placed</h3>
                <p style={{ color: 'var(--text-secondary)', maxWidth: '400px' }}>
                  You haven't purchased anything yet. Browse our premium catalog and check out items to view your timelines here!
                </p>
                <button className="btn btn-primary" onClick={() => setCurrentView('catalog')} style={{ marginTop: '12px' }}>
                  Start Shopping
                </button>
              </div>
            ) : (
              <div className="order-list">
                {orders.map((ord) => (
                  <div className="glass-panel order-card animate-fade" key={ord._id}>
                    <div className="order-card-header">
                      <div>
                        <span className="order-id">ORDER #{ord._id.substring(ord._id.length - 8).toUpperCase()}</span>
                        <div className="order-date">Purchased on: {new Date(ord.createdAt).toLocaleString()}</div>
                      </div>
                      <div className="flex-center" style={{ gap: '12px' }}>
                        <span className={`status-badge status-${ord.status.toLowerCase()}`}>
                          {ord.status}
                        </span>
                        {ord.status === 'Pending' && (
                          <button
                            className="btn btn-secondary btn-icon"
                            style={{ padding: '6px 14px', fontSize: '12px', color: 'var(--error)', borderColor: 'var(--error)', gap: '4px', display: 'flex', alignItems: 'center' }}
                            onClick={() => handleCancelOrder(ord._id)}
                            disabled={cancellingOrder === ord._id}
                            title="Cancel this order"
                          >
                            <XCircle size={14} />
                            {cancellingOrder === ord._id ? 'Cancelling...' : 'Cancel Order'}
                          </button>
                        )}
                      </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '30px', marginTop: '16px' }}>
                      {/* Items Purchased List */}
                      <div className="order-card-body">
                        <h4 style={{ color: 'var(--text-secondary)', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '8px' }}>
                          Items Ordered
                        </h4>
                        {ord.items.map((item, idx) => (
                          <div className="order-card-item" key={idx} style={{ paddingBottom: '8px', borderBottom: '1px solid var(--border-color)' }}>
                            <span>
                              {item.name} <strong style={{ color: 'var(--text-tertiary)' }}>x{item.quantity}</strong>
                            </span>
                            <span style={{ fontWeight: '600' }}>${(item.price * item.quantity).toFixed(2)}</span>
                          </div>
                        ))}
                      </div>

                      {/* Tracker Timeline Progress */}
                      <div>
                        <h4 style={{ color: 'var(--text-secondary)', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '16px' }}>
                          Delivery Progress Tracker
                        </h4>
                        <OrderTracker status={ord.status} />
                      </div>
                    </div>

                    <div className="order-card-footer" style={{ marginTop: '16px' }}>
                      <div>
                        <div style={{ fontSize: '11px', color: 'var(--text-tertiary)', textTransform: 'uppercase' }}>Fulfillment Address</div>
                        <div style={{ fontSize: '13px', fontWeight: '500' }}>
                          {ord.shippingAddress.street}, {ord.shippingAddress.city}, {ord.shippingAddress.postalCode}, {ord.shippingAddress.country}
                        </div>
                      </div>
                      <div>
                        <span className="order-total-lbl">Total Price Paid</span>
                        <div className="order-total-val">${ord.totalAmount.toFixed(2)}</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* VIEW 3: ADMINISTRATIVE SYSTEM CRUD & STATUS CONTROLLERS */}
        {currentView === 'admin' && <AdminPanel />}

      </main>

      {/* MODAL: SLIDING SHOPPING CART DRAWER */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        onOpenCheckout={() => setIsCheckoutOpen(true)}
        onOpenAuth={() => {
          setIsLoginMode(true);
          setIsAuthOpen(true);
        }}
      />

      {/* MODAL: STEP-BY-STEP CHECKOUT WIZARD */}
      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
      />

      {/* MODAL: PREMIUM USER REGISTER & LOGIN FORM OVERLAY */}
      {isAuthOpen && (
        <div className="modal-overlay" onClick={() => setIsAuthOpen(false)}>
          <div className="modal-box auth-panel" onClick={(e) => e.stopPropagation()} style={{ padding: '32px' }}>
            <button className="modal-close" onClick={() => setIsAuthOpen(false)} title="Close Overlay">
              <X size={20} />
            </button>

            <div className="auth-header">
              <h2 className="auth-title">{isLoginMode ? 'Welcome Back' : 'Join ShopMart'}</h2>
              <p className="auth-subtitle">
                {isLoginMode ? 'Access your luxury shopping vault' : 'Create an account to track your orders'}
              </p>
            </div>

            <form onSubmit={handleAuthSubmit} className="dialog-form">
              {authError && (
                <div
                  className="flex-center"
                  style={{
                    gap: '8px',
                    padding: '12px',
                    background: 'hsla(0, 85%, 60%, 0.15)',
                    border: '1px solid hsla(0, 85%, 60%, 0.3)',
                    color: 'var(--error)',
                    borderRadius: 'var(--radius-sm)',
                    fontSize: '13px',
                  }}
                >
                  <Info size={16} />
                  <span>{authError}</span>
                </div>
              )}

              {/* Username field (Register mode only) */}
              {!isLoginMode && (
                <div className="form-group">
                  <label className="form-label">Username</label>
                  <input
                    type="text"
                    name="username"
                    className="form-input"
                    placeholder="luxuryshopper"
                    value={authForm.username}
                    onChange={handleAuthChange}
                  />
                </div>
              )}

              <div className="form-group">
                <label className="form-label">Email Address</label>
                <input
                  type="email"
                  name="email"
                  className="form-input"
                  placeholder="name@example.com"
                  value={authForm.email}
                  onChange={handleAuthChange}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Password</label>
                <input
                  type="password"
                  name="password"
                  className="form-input"
                  placeholder="••••••••"
                  value={authForm.password}
                  onChange={handleAuthChange}
                />
              </div>

              {/* Role Selection field (Register mode only, strictly for easy testing) */}
              {!isLoginMode && (
                <div className="form-group">
                  <label className="form-label">Account Role (Testing Friendly)</label>
                  <select
                    name="role"
                    className="select-dropdown"
                    style={{ padding: '12px 16px', fontSize: '15px' }}
                    value={authForm.role}
                    onChange={handleAuthChange}
                  >
                    <option value="user">Standard User</option>
                    <option value="admin">Administrator (Admin)</option>
                  </select>
                </div>
              )}

              <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '12px' }}>
                <span>{isLoginMode ? 'Sign In Now' : 'Create Account'}</span>
                <ArrowRight size={16} />
              </button>
            </form>

            <div className="auth-switch">
              <span>{isLoginMode ? "Don't have an account?" : 'Already registered?'}</span>
              <button className="auth-switch-btn" onClick={() => setIsLoginMode(!isLoginMode)}>
                {isLoginMode ? 'Sign Up' : 'Log In'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: SPECIFICATIONS DETAIL VIEWER popup */}
      {selectedProduct && (
        <div className="modal-overlay" onClick={() => setSelectedProduct(null)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '860px', padding: '32px' }}>
            <button className="modal-close" onClick={() => setSelectedProduct(null)} title="Close Overlay">
              <X size={20} />
            </button>

            <div className="details-grid animate-fade">
              {/* Product photo details */}
              <img
                src={selectedProduct.imageUrl}
                alt={selectedProduct.name}
                className="details-image"
                onError={(e) => {
                  e.target.src = 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&q=80&w=600';
                }}
              />

              {/* Specifications block */}
              <div className="details-info" style={{ overflowY: 'auto', maxHeight: '80vh' }}>
                <span className="details-category">{selectedProduct.category}</span>
                <h2 className="details-name">{selectedProduct.name}</h2>

                {/* Rating Display */}
                <div className="flex-center" style={{ gap: '6px', marginBottom: '8px' }}>
                  {[1,2,3,4,5].map(s => (
                    <Star key={s} size={16} fill={s <= Math.round(selectedProduct.rating || 0) ? 'var(--accent)' : 'none'} stroke={s <= Math.round(selectedProduct.rating || 0) ? 'var(--accent)' : 'var(--text-tertiary)'} />
                  ))}
                  <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>{selectedProduct.rating ? `${selectedProduct.rating.toFixed(1)} (${selectedProduct.numReviews} reviews)` : 'No reviews yet'}</span>
                </div>

                <div className="details-price">${selectedProduct.price.toFixed(2)}</div>
                <p className="details-desc">{selectedProduct.description}</p>
                
                {/* Additional rich specifications */}
                <div style={{ margin: '16px 0 20px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <div className="flex-center" style={{ justifyContent: 'space-between', fontSize: '13px', borderBottom: '1px solid var(--border-color)', paddingBottom: '6px' }}>
                    <span style={{ color: 'var(--text-secondary)', fontWeight: '600' }}>Material / Type</span>
                    <span style={{ fontWeight: '500' }}>Luxury Grade Certified</span>
                  </div>
                  <div className="flex-center" style={{ justifyContent: 'space-between', fontSize: '13px', borderBottom: '1px solid var(--border-color)', paddingBottom: '6px' }}>
                    <span style={{ color: 'var(--text-secondary)', fontWeight: '600' }}>Fulfillment Warranty</span>
                    <span style={{ fontWeight: '500' }}>2 Years Global Shield</span>
                  </div>
                  <div className="flex-center" style={{ justifyContent: 'space-between', fontSize: '13px', borderBottom: '1px solid var(--border-color)', paddingBottom: '6px' }}>
                    <span style={{ color: 'var(--text-secondary)', fontWeight: '600' }}>Stock Left</span>
                    <span style={{ fontWeight: '700', color: selectedProduct.stock <= 0 ? 'var(--error)' : 'var(--success)' }}>
                      {selectedProduct.stock > 0 ? `${selectedProduct.stock} Available` : 'Sold Out'}
                    </span>
                  </div>
                </div>

                <div className="flex-center" style={{ gap: '12px', marginBottom: '20px' }}>
                  <button
                    className="btn btn-secondary"
                    onClick={() => setSelectedProduct(null)}
                    style={{ flex: 1 }}
                  >
                    Back to Catalog
                  </button>
                  <button
                    className="btn"
                    style={{ background: wishlist.find(p => p._id === selectedProduct._id) ? 'hsla(350,85%,60%,0.15)' : 'transparent', border: '1px solid hsla(350,85%,60%,0.4)', color: 'hsl(350,85%,65%)', borderRadius: 'var(--radius-sm)', padding: '10px', display: 'flex', alignItems: 'center', gap: '4px', cursor: 'pointer', fontSize: '13px' }}
                    onClick={() => toggleWishlist(selectedProduct)}
                    title={wishlist.find(p => p._id === selectedProduct._id) ? 'Remove from Wishlist' : 'Add to Wishlist'}
                  >
                    <Heart size={16} fill={wishlist.find(p => p._id === selectedProduct._id) ? 'hsl(350,85%,65%)' : 'none'} />
                    {wishlist.find(p => p._id === selectedProduct._id) ? 'Wishlisted' : 'Wishlist'}
                  </button>
                  <button
                    className="btn btn-primary"
                    style={{ flex: 1.5 }}
                    disabled={selectedProduct.stock <= 0}
                    onClick={() => {
                      addToCart(selectedProduct);
                      setSelectedProduct(null);
                    }}
                  >
                    Add to Cart
                  </button>
                </div>

                {/* Review Submission Form */}
                {user && (
                  <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '16px' }}>
                    <h4 style={{ fontSize: '13px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '12px' }}>Write a Review</h4>
                    
                    {/* Star Rating Picker */}
                    <div className="flex-center" style={{ gap: '6px', marginBottom: '10px', justifyContent: 'flex-start' }}>
                      {[1,2,3,4,5].map(s => (
                        <button key={s} onClick={() => setReviewForm(f => ({ ...f, rating: s }))} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '2px' }}>
                          <Star size={20} fill={s <= reviewForm.rating ? 'var(--accent)' : 'none'} stroke={s <= reviewForm.rating ? 'var(--accent)' : 'var(--text-tertiary)'} />
                        </button>
                      ))}
                      <span style={{ fontSize: '12px', color: 'var(--text-tertiary)', marginLeft: '4px' }}>{reviewForm.rating}/5</span>
                    </div>

                    <textarea
                      className="form-input"
                      placeholder="Share your experience with this product..."
                      value={reviewForm.comment}
                      onChange={e => setReviewForm(f => ({ ...f, comment: e.target.value }))}
                      rows={3}
                      style={{ resize: 'vertical', minHeight: '80px', marginBottom: '10px' }}
                    />
                    <button
                      className="btn btn-primary"
                      style={{ width: '100%', fontSize: '13px' }}
                      disabled={submittingReview || !reviewForm.comment.trim()}
                      onClick={() => handleReviewSubmit(selectedProduct._id)}
                    >
                      {submittingReview ? 'Submitting...' : 'Submit Review'}
                    </button>
                  </div>
                )}

                {/* Existing Reviews List */}
                {selectedProduct.reviews && selectedProduct.reviews.length > 0 && (
                  <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '16px', marginTop: '16px' }}>
                    <h4 style={{ fontSize: '13px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '12px' }}>Customer Reviews</h4>
                    {selectedProduct.reviews.slice(0, 5).map((rev, i) => (
                      <div key={i} style={{ marginBottom: '14px', paddingBottom: '14px', borderBottom: '1px solid var(--border-color)' }}>
                        <div className="flex-center" style={{ justifyContent: 'space-between', marginBottom: '4px' }}>
                          <span style={{ fontSize: '13px', fontWeight: '600' }}>{rev.name || 'Anonymous'}</span>
                          <div className="flex-center" style={{ gap: '3px' }}>
                            {[1,2,3,4,5].map(s => <Star key={s} size={12} fill={s <= rev.rating ? 'var(--accent)' : 'none'} stroke={s <= rev.rating ? 'var(--accent)' : 'var(--text-tertiary)'} />)}
                          </div>
                        </div>
                        <p style={{ fontSize: '13px', color: 'var(--text-secondary)', margin: 0 }}>{rev.comment}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* FLOAT ELEMENT: ACTIVE TOAST NOTIFICATION STACK */}
      <div className="notifications-container">
        {notifications.map((notif) => (
          <div className={`toast toast-${notif.type}`} key={notif.id}>
            <span>{notif.message}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

const App = () => {
  return (
    <AppProvider>
      <AppContentWithDetailsFix />
    </AppProvider>
  );
};

export default App;
