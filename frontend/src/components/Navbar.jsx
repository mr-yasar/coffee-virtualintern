import React from 'react';
import { useCart } from '../context/CartContext';

export default function Navbar({ activeTab, setActiveTab, onCartOpen, activeOrderId }) {
  const { cartCount } = useCart();

  return (
    <nav className="app-nav glass-panel" style={{ padding: '1rem 1.5rem', margin: '0 0 2rem 0', borderRadius: '12px' }}>
      <div className="header-logo" style={{ cursor: 'pointer', margin: 0 }} onClick={() => setActiveTab('menu')}>
        <i className="fa-solid fa-mug-hot" style={{ fontSize: '1.8rem' }}></i>
        <h2 style={{ fontSize: '1.6rem', margin: 0, background: 'linear-gradient(135deg, #ffffff 0%, var(--primary) 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
          Sathyabama Cafe
        </h2>
      </div>

      <div className="nav-links">
        <span 
          className={`nav-link ${activeTab === 'menu' ? 'active' : ''}`} 
          onClick={() => setActiveTab('menu')}
        >
          Menu
        </span>
        <span 
          className={`nav-link ${activeTab === 'reservation' ? 'active' : ''}`} 
          onClick={() => setActiveTab('reservation')}
        >
          Book Table
        </span>
        {activeOrderId && (
          <span 
            className={`nav-link ${activeTab === 'tracker' ? 'active' : ''}`} 
            onClick={() => setActiveTab('tracker')}
          >
            Track Order
          </span>
        )}
        <span 
          className={`nav-link ${activeTab === 'feedback' ? 'active' : ''}`} 
          onClick={() => setActiveTab('feedback')}
        >
          Contact Us
        </span>
        <span 
          className={`nav-link ${activeTab === 'admin' ? 'active' : ''}`} 
          onClick={() => setActiveTab('admin')}
          style={{ borderLeft: '1px solid rgba(255,255,255,0.15)', paddingLeft: '1.25rem' }}
        >
          <i className="fa-solid fa-user-gear" style={{ marginRight: '6px' }}></i>
          Admin
        </span>
      </div>

      <div className="nav-actions">
        <button className="cart-icon-btn" onClick={onCartOpen} title="Open Cart">
          <i className="fa-solid fa-basket-shopping"></i>
          {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
        </button>
      </div>
    </nav>
  );
}
