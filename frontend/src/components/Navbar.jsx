import React, { useContext } from 'react';
import { AppContext } from '../context/AppContext';
import { ShoppingBag, Sun, Moon, LogIn, LogOut, ShieldAlert, Award } from 'lucide-react';

const Navbar = ({ onOpenCart, onOpenAuth }) => {
  const {
    currentView,
    setCurrentView,
    theme,
    toggleTheme,
    user,
    logoutUser,
    cart
  } = useContext(AppContext);

  const cartItemsCount = cart.reduce((total, item) => total + item.quantity, 0);

  return (
    <nav className="navbar">
      <div className="container navbar-container">
        {/* Brand Logo */}
        <a href="#" className="nav-logo" onClick={(e) => { e.preventDefault(); setCurrentView('catalog'); }}>
          <ShoppingBag size={24} strokeWidth={2.5} />
          <span>ShopMart</span>
        </a>

        {/* View Navigation Paths */}
        <div className="nav-links">
          <a
            href="#"
            className={`nav-link ${currentView === 'catalog' ? 'active' : ''}`}
            onClick={(e) => { e.preventDefault(); setCurrentView('catalog'); }}
          >
            Catalog
          </a>
          
          {user && (
            <a
              href="#"
              className={`nav-link ${currentView === 'orders' ? 'active' : ''}`}
              onClick={(e) => { e.preventDefault(); setCurrentView('orders'); }}
            >
              My Orders
            </a>
          )}

          {user && user.role === 'admin' && (
            <a
              href="#"
              className={`nav-link ${currentView === 'admin' ? 'active' : ''} flex-center`}
              style={{ gap: '4px', color: 'var(--accent)' }}
              onClick={(e) => { e.preventDefault(); setCurrentView('admin'); }}
            >
              <ShieldAlert size={16} />
              Admin Panel
            </a>
          )}
        </div>

        {/* Action Widgets */}
        <div className="nav-actions">
          {/* Light/Dark Toggle */}
          <button className="theme-toggle-btn" onClick={toggleTheme} title="Toggle Theme">
            {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
          </button>

          {/* Cart Icon Drawer Toggle */}
          <button className="theme-toggle-btn badge-wrapper" onClick={onOpenCart} title="Open Cart">
            <ShoppingBag size={20} />
            {cartItemsCount > 0 && <span className="badge">{cartItemsCount}</span>}
          </button>

          {/* Auth Button */}
          {user ? (
            <div className="flex-center" style={{ gap: '12px' }}>
              <span className="flex-center" style={{ gap: '6px', fontSize: '14px', fontWeight: '600' }}>
                <Award size={16} style={{ color: 'var(--primary)' }} />
                {user.username}
              </span>
              <button className="btn btn-secondary btn-icon" onClick={logoutUser} title="Sign Out">
                <LogOut size={16} />
              </button>
            </div>
          ) : (
            <button className="btn btn-primary" onClick={onOpenAuth} style={{ padding: '8px 18px', fontSize: '13px' }}>
              <LogIn size={14} />
              <span>Sign In</span>
            </button>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
