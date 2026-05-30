import React, { createContext, useState, useEffect } from 'react';

export const AppContext = createContext();

const API_BASE_URL = 'http://localhost:5001/api';

export const AppProvider = ({ children }) => {
  // Navigation State
  const [currentView, setCurrentView] = useState('catalog'); // catalog, orders, admin
  
  // Theme State
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('theme') || 'dark';
  });

  // Authentication State
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem('user');
    return savedUser ? JSON.parse(savedUser) : null;
  });
  const [token, setToken] = useState(() => {
    return localStorage.getItem('token') || null;
  });

  // Shopping Cart State
  const [cart, setCart] = useState(() => {
    const savedCart = localStorage.getItem('cart');
    return savedCart ? JSON.parse(savedCart) : [];
  });

  // Promo Code States
  const [discountPercent, setDiscountPercent] = useState(0);
  const [appliedPromo, setAppliedPromo] = useState('');

  // Notifications State
  const [notifications, setNotifications] = useState([]);

  // Catalog State
  const [products, setProducts] = useState([]);
  const [loadingProducts, setLoadingProducts] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  // User Orders History State
  const [orders, setOrders] = useState([]);
  
  // Admin Global State
  const [adminOrders, setAdminOrders] = useState([]);
  const [adminStats, setAdminStats] = useState(null);

  // Sync state to local storage and update body attribute for theme
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(cart));
  }, [cart]);

  // Toast Notification Trigger
  const showNotification = (message, type = 'info') => {
    const id = Date.now();
    setNotifications((prev) => [...prev, { id, message, type }]);
    
    // Automatically dismiss after 3 seconds
    setTimeout(() => {
      setNotifications((prev) => prev.filter((n) => n.id !== id));
    }, 3000);
  };

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  // API Call Wrapper with Token Attachment
  const apiCall = async (endpoint, options = {}) => {
    const url = `${API_BASE_URL}${endpoint}`;
    const headers = {
      'Content-Type': 'application/json',
      ...options.headers,
    };

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const config = {
      ...options,
      headers,
    };

    try {
      const response = await fetch(url, config);
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'API request failed');
      }
      return data;
    } catch (error) {
      console.error(`API Error on ${endpoint}:`, error);
      throw error;
    }
  };

  // Promo Code Handler
  const applyPromoCode = (code) => {
    const normalized = code.trim().toUpperCase();
    if (normalized === 'WELCOME10') {
      setDiscountPercent(10);
      setAppliedPromo('WELCOME10');
      showNotification('10% Discount applied successfully!', 'success');
      return true;
    } else if (normalized === 'MART20') {
      setDiscountPercent(20);
      setAppliedPromo('MART20');
      showNotification('ShopMart 20% Discount applied successfully!', 'success');
      return true;
    } else {
      showNotification('Invalid coupon code', 'error');
      return false;
    }
  };

  const removePromoCode = () => {
    setDiscountPercent(0);
    setAppliedPromo('');
    showNotification('Promo code removed', 'info');
  };

  // Auth Operations
  const registerUser = async (username, email, password, role = 'user') => {
    try {
      const data = await apiCall('/auth/register', {
        method: 'POST',
        body: JSON.stringify({ username, email, password, role }),
      });
      if (data.success) {
        setUser(data.user);
        setToken(data.token);
        localStorage.setItem('user', JSON.stringify(data.user));
        localStorage.setItem('token', data.token);
        showNotification(`Welcome, ${data.user.username}!`, 'success');
        setCurrentView('catalog');
        return true;
      }
    } catch (error) {
      showNotification(error.message, 'error');
      return false;
    }
  };

  const loginUser = async (email, password) => {
    try {
      const data = await apiCall('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      if (data.success) {
        setUser(data.user);
        setToken(data.token);
        localStorage.setItem('user', JSON.stringify(data.user));
        localStorage.setItem('token', data.token);
        showNotification(`Welcome back, ${data.user.username}!`, 'success');
        if (data.user.role === 'admin') {
          setCurrentView('admin');
        } else {
          setCurrentView('catalog');
        }
        return true;
      }
    } catch (error) {
      showNotification(error.message, 'error');
      return false;
    }
  };

  const logoutUser = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    showNotification('Logged out successfully', 'info');
    setCurrentView('catalog');
    setOrders([]);
    setAdminOrders([]);
    setAdminStats(null);
  };

  // Catalog Operations
  const fetchProducts = async (cat = selectedCategory, query = searchQuery) => {
    setLoadingProducts(true);
    try {
      let endpoint = '/products';
      const params = [];
      if (cat && cat !== 'All') params.push(`category=${encodeURIComponent(cat)}`);
      if (query) params.push(`search=${encodeURIComponent(query)}`);
      if (params.length > 0) endpoint += `?${params.join('&')}`;

      const data = await apiCall(endpoint);
      if (data.success) {
        setProducts(data.products);
      }
    } catch (error) {
      showNotification('Failed to load products', 'error');
    } finally {
      setLoadingProducts(false);
    }
  };

  useEffect(() => {
    fetchProducts(selectedCategory, searchQuery);
  }, [selectedCategory, searchQuery]);

  // Shopping Cart Operations
  const addToCart = (product, quantity = 1) => {
    setCart((prevCart) => {
      const exists = prevCart.find((item) => item.product === product._id);
      if (exists) {
        const updatedQty = exists.quantity + quantity;
        if (updatedQty > product.stock) {
          showNotification(`Cannot add more. Only ${product.stock} items in stock.`, 'error');
          return prevCart;
        }
        showNotification(`Updated quantity of ${product.name} in cart!`, 'success');
        return prevCart.map((item) =>
          item.product === product._id ? { ...item, quantity: updatedQty } : item
        );
      } else {
        if (quantity > product.stock) {
          showNotification(`Insufficient stock. Only ${product.stock} available.`, 'error');
          return prevCart;
        }
        showNotification(`${product.name} added to cart!`, 'success');
        return [
          ...prevCart,
          {
            product: product._id,
            name: product.name,
            price: product.price,
            imageUrl: product.imageUrl,
            quantity,
            stock: product.stock,
          },
        ];
      }
    });
  };

  const updateCartQuantity = (productId, newQuantity) => {
    if (newQuantity <= 0) {
      removeFromCart(productId);
      return;
    }
    setCart((prevCart) => {
      const item = prevCart.find((i) => i.product === productId);
      if (item && newQuantity > item.stock) {
        showNotification(`Cannot set quantity. Only ${item.stock} items in stock.`, 'error');
        return prevCart;
      }
      return prevCart.map((item) =>
        item.product === productId ? { ...item, quantity: newQuantity } : item
      );
    });
  };

  const removeFromCart = (productId) => {
    setCart((prevCart) => prevCart.filter((item) => item.product !== productId));
    showNotification('Item removed from cart', 'info');
  };

  const clearCart = () => {
    setCart([]);
  };

  // Product Reviews Action
  const submitProductReview = async (productId, reviewData) => {
    try {
      const data = await apiCall(`/products/${productId}/reviews`, {
        method: 'POST',
        body: JSON.stringify(reviewData)
      });
      if (data.success) {
        showNotification('Review published successfully!', 'success');
        fetchProducts(); // sync reviews listing
        return data.product;
      }
    } catch (error) {
      showNotification(error.message, 'error');
      return null;
    }
  };

  // Orders Actions
  const createOrder = async (shippingAddress) => {
    const rawTotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const totalAmount = rawTotal * (1 - discountPercent / 100);
    
    try {
      const data = await apiCall('/orders', {
        method: 'POST',
        body: JSON.stringify({
          items: cart,
          totalAmount,
          shippingAddress,
        }),
      });
      if (data.success) {
        showNotification('Order completed! Payment Successful.', 'success');
        clearCart();
        setDiscountPercent(0);
        setAppliedPromo('');
        fetchProducts(); // sync inventory stock values
        fetchUserOrders(); // update orders timeline
        setCurrentView('orders');
        return true;
      }
    } catch (error) {
      showNotification(error.message, 'error');
      return false;
    }
  };

  const fetchUserOrders = async () => {
    if (!token) return;
    try {
      const data = await apiCall('/orders/myorders');
      if (data.success) {
        setOrders(data.orders);
      }
    } catch (error) {
      showNotification('Failed to fetch order history', 'error');
    }
  };

  const cancelOrder = async (orderId) => {
    try {
      const data = await apiCall(`/orders/${orderId}/cancel`, {
        method: 'PUT'
      });
      if (data.success) {
        showNotification('Order successfully cancelled & stock restored.', 'success');
        fetchUserOrders();
        fetchProducts(); // sync restored stock units
        return true;
      }
    } catch (error) {
      showNotification(error.message, 'error');
      return false;
    }
  };

  // Admin Dashboard Actions
  const fetchAdminOrders = async () => {
    if (user?.role !== 'admin') return;
    try {
      const data = await apiCall('/orders');
      if (data.success) {
        setAdminOrders(data.orders);
      }
    } catch (error) {
      showNotification('Failed to load admin orders', 'error');
    }
  };

  const fetchAdminStats = async () => {
    if (user?.role !== 'admin') return;
    try {
      const data = await apiCall('/orders/admin/stats');
      if (data.success) {
        setAdminStats(data.stats);
      }
    } catch (error) {
      showNotification('Failed to load metrics', 'error');
    }
  };

  const updateOrderStatus = async (orderId, status) => {
    try {
      const data = await apiCall(`/orders/${orderId}/status`, {
        method: 'PUT',
        body: JSON.stringify({ status }),
      });
      if (data.success) {
        showNotification(`Order status updated to ${status}`, 'success');
        fetchAdminOrders();
        fetchAdminStats();
        fetchProducts(); // sync stock values if transition is cancelled
      }
    } catch (error) {
      showNotification(error.message, 'error');
    }
  };

  const createProduct = async (productData) => {
    try {
      const data = await apiCall('/products', {
        method: 'POST',
        body: JSON.stringify(productData),
      });
      if (data.success) {
        showNotification('Product successfully added!', 'success');
        fetchProducts();
        fetchAdminStats();
        return true;
      }
    } catch (error) {
      showNotification(error.message, 'error');
      return false;
    }
  };

  const updateProduct = async (productId, productData) => {
    try {
      const data = await apiCall(`/products/${productId}`, {
        method: 'PUT',
        body: JSON.stringify(productData),
      });
      if (data.success) {
        showNotification('Product details saved!', 'success');
        fetchProducts();
        return true;
      }
    } catch (error) {
      showNotification(error.message, 'error');
      return false;
    }
  };

  const deleteProduct = async (productId) => {
    try {
      const data = await apiCall(`/products/${productId}`, {
        method: 'DELETE',
      });
      if (data.success) {
        showNotification('Product removed from store', 'info');
        fetchProducts();
        fetchAdminStats();
        return true;
      }
    } catch (error) {
      showNotification(error.message, 'error');
      return false;
    }
  };

  return (
    <AppContext.Provider
      value={{
        currentView,
        setCurrentView,
        theme,
        toggleTheme,
        user,
        token,
        registerUser,
        loginUser,
        logoutUser,
        products,
        loadingProducts,
        selectedCategory,
        setSelectedCategory,
        searchQuery,
        setSearchQuery,
        fetchProducts,
        cart,
        addToCart,
        updateCartQuantity,
        removeFromCart,
        clearCart,
        createOrder,
        orders,
        fetchUserOrders,
        cancelOrder,
        adminOrders,
        fetchAdminOrders,
        adminStats,
        fetchAdminStats,
        updateOrderStatus,
        createProduct,
        updateProduct,
        deleteProduct,
        notifications,
        showNotification,
        discountPercent,
        appliedPromo,
        applyPromoCode,
        removePromoCode,
        submitProductReview
      }}
    >
      {children}
    </AppContext.Provider>
  );
};
