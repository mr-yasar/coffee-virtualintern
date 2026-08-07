import React, { useState } from 'react';
import { useCart } from '../context/CartContext';

export default function OrderCart({ isOpen, onClose, onOrderPlaced, showToast }) {
  const { cartItems, addToCart, removeFromCart, clearCart, cartTotal } = useCart();
  
  // Checkout Form State
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [pickupTime, setPickupTime] = useState('');
  const [notes, setNotes] = useState('');
  const [submittingOrder, setSubmittingOrder] = useState(false);

  if (!isOpen) return null;

  const handleCheckoutSubmit = async (e) => {
    e.preventDefault();

    if (cartItems.length === 0) {
      return showToast('Your cart is empty', true);
    }
    if (!customerName.trim() || !customerPhone.trim() || !pickupTime) {
      return showToast('Please fill in all contact and pickup fields', true);
    }

    setSubmittingOrder(true);
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customer_name: customerName,
          customer_phone: customerPhone,
          items: cartItems,
          pickup_time: pickupTime,
          notes: notes
        })
      });
      const data = await res.json();
      
      if (res.ok) {
        showToast('Pre-order submitted successfully!');
        clearCart();
        setCustomerName('');
        setCustomerPhone('');
        setPickupTime('');
        setNotes('');
        onOrderPlaced(data.order._id);
        onClose();
      } else {
        showToast(data.error || 'Failed to place order', true);
      }
    } catch (err) {
      console.error('Error placing order:', err);
      showToast('Connection error, try again later', true);
    } finally {
      setSubmittingOrder(false);
    }
  };

  return (
    <div className="cart-overlay" onClick={onClose}>
      <div className="cart-panel" onClick={(e) => e.stopPropagation()}>
        <div className="cart-header">
          <h2 style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <i className="fa-solid fa-cart-shopping" style={{ color: 'var(--primary)' }}></i> Your Order
          </h2>
          <button className="close-modal-btn" onClick={onClose}>
            <i className="fa-solid fa-xmark"></i>
          </button>
        </div>

        <div className="cart-body">
          {cartItems.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '3rem 1rem', color: 'var(--text-muted)' }}>
              <i className="fa-solid fa-mug-hot" style={{ fontSize: '3rem', marginBottom: '1.5rem', opacity: 0.3 }}></i>
              <p style={{ fontSize: '1.1rem', fontWeight: 600 }}>Your cart is empty</p>
              <p style={{ fontSize: '0.88rem', marginTop: '5px' }}>Add some artisan coffees from the menu to get started!</p>
            </div>
          ) : (
            <div>
              {/* Items List */}
              <div style={{ marginBottom: '2rem' }}>
                <h3 style={{ fontSize: '1rem', color: 'var(--text-muted)', marginBottom: '1rem', borderBottom: '1px solid rgba(255,255,255,0.04)', paddingBottom: '5px' }}>
                  Selected Blends
                </h3>
                {cartItems.map((item) => (
                  <div className="cart-item" key={item.coffee_id}>
                    <div className="cart-item-info">
                      <span className="cart-item-name">{item.name}</span>
                      <span className="cart-item-price">${(item.price * item.quantity).toFixed(2)}</span>
                    </div>
                    <div className="cart-item-controls">
                      <button className="cart-qty-btn" onClick={() => removeFromCart(item.coffee_id)}>-</button>
                      <span className="cart-qty-num">{item.quantity}</span>
                      <button className="cart-qty-btn" onClick={() => addToCart({ _id: item.coffee_id, name: item.name, price: item.price })}>+</button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Checkout Form */}
              <form onSubmit={handleCheckoutSubmit} style={{ borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: '1.5rem' }}>
                <h3 style={{ fontSize: '1rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
                  Pre-Booking Details
                </h3>

                <div className="form-group">
                  <label htmlFor="chk-name">Your Name *</label>
                  <input 
                    type="text" 
                    id="chk-name" 
                    value={customerName} 
                    onChange={(e) => setCustomerName(e.target.value)} 
                    placeholder="e.g. Sarah Connor" 
                    required 
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="chk-phone">Phone Number *</label>
                  <input 
                    type="text" 
                    id="chk-phone" 
                    value={customerPhone} 
                    onChange={(e) => setCustomerPhone(e.target.value)} 
                    placeholder="e.g. +1 555-0199" 
                    required 
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="chk-time">Target Pickup Time *</label>
                  <input 
                    type="time" 
                    id="chk-time" 
                    value={pickupTime} 
                    onChange={(e) => setPickupTime(e.target.value)} 
                    required 
                  />
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '4px', display: 'block' }}>
                    Pickup matches local campus store hours.
                  </span>
                </div>

                <div className="form-group">
                  <label htmlFor="chk-notes">Special Instructions (Optional)</label>
                  <textarea 
                    id="chk-notes" 
                    rows="2" 
                    value={notes} 
                    onChange={(e) => setNotes(e.target.value)} 
                    placeholder="e.g., Oat milk, double shot, extra warm..."
                  ></textarea>
                </div>

                <button 
                  type="submit" 
                  className="btn btn-primary btn-full" 
                  disabled={submittingOrder}
                  style={{ marginTop: '1rem' }}
                >
                  {submittingOrder ? 'Placing Pre-Order...' : `Confirm Pre-Order ($${cartTotal.toFixed(2)})`}
                </button>
              </form>
            </div>
          )}
        </div>

        {cartItems.length > 0 && (
          <div className="cart-footer">
            <div className="cart-total-row">
              <span>Subtotal:</span>
              <span style={{ color: 'var(--primary)' }}>${cartTotal.toFixed(2)}</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
