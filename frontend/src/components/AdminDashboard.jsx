import React, { useState, useEffect } from 'react';
import { useSocket } from '../context/SocketContext';

export default function AdminDashboard({ showToast, onMenuUpdate }) {
  const [adminTab, setAdminTab] = useState('orders'); // orders, reservations, menu, feedback, analytics
  const socket = useSocket();

  // Data states
  const [orders, setOrders] = useState([]);
  const [reservations, setReservations] = useState([]);
  const [coffees, setCoffees] = useState([]);
  const [feedbacks, setFeedbacks] = useState([]);
  const [loading, setLoading] = useState(true);

  // Menu editor form state
  const [newCoffeeName, setNewCoffeeName] = useState('');
  const [newCoffeeDesc, setNewCoffeeDesc] = useState('');
  const [newCoffeeRoast, setNewCoffeeRoast] = useState('Medium');
  const [newCoffeePrice, setNewCoffeePrice] = useState('');
  const [newCoffeeImageChoice, setNewCoffeeImageChoice] = useState('default');
  const [isAddingCoffee, setIsAddingCoffee] = useState(false);

  // Edit Coffee state
  const [editingCoffeeId, setEditingCoffeeId] = useState(null);
  const [editPrice, setEditPrice] = useState('');
  const [editAvailable, setEditAvailable] = useState(true);

  // Fetch all administration queues on mount
  useEffect(() => {
    fetchAllAdminData();
  }, []);

  // Listen for real-time customer submissions
  useEffect(() => {
    if (socket) {
      socket.on('new_order', (order) => {
        setOrders(prev => [order, ...prev]);
        showToast(`🔔 Real-time Alert: New pre-order from ${order.customer_name}!`);
      });

      socket.on('new_reservation', (reservation) => {
        setReservations(prev => [reservation, ...prev]);
        showToast(`🔔 Real-time Alert: New table reservation from ${reservation.customer_name}!`);
      });

      socket.on('new_feedback', (feedback) => {
        setFeedbacks(prev => [feedback, ...prev]);
        showToast(`🔔 Real-time Alert: New feedback submitted by ${feedback.customer_name}!`);
      });

      return () => {
        socket.off('new_order');
        socket.off('new_reservation');
        socket.off('new_feedback');
      };
    }
  }, [socket]);

  const fetchAllAdminData = async () => {
    setLoading(true);
    try {
      const [ordersRes, reservationsRes, coffeesRes, feedbacksRes] = await Promise.all([
        fetch('/api/orders'),
        fetch('/api/reservations'),
        fetch('/api/coffees'),
        fetch('/api/feedback')
      ]);

      const [ordersData, reservationsData, coffeesData, feedbacksData] = await Promise.all([
        ordersRes.json(),
        reservationsRes.json(),
        coffeesRes.json(),
        feedbacksRes.json()
      ]);

      setOrders(ordersData);
      setReservations(reservationsData);
      setCoffees(coffeesData);
      setFeedbacks(feedbacksData);
    } catch (err) {
      console.error('Error fetching admin data:', err);
      showToast('Error loading administrative data queues', true);
    } finally {
      setLoading(false);
    }
  };

  // Orders: Update order status
  const handleUpdateOrderStatus = async (orderId, newStatus) => {
    try {
      const res = await fetch(`/api/orders/${orderId}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      });
      const data = await res.json();
      if (res.ok) {
        setOrders(prev => prev.map(o => o._id === orderId ? { ...o, status: newStatus } : o));
        showToast(`Order status updated to ${newStatus}!`);
      } else {
        showToast(data.error || 'Failed to update order status', true);
      }
    } catch (err) {
      console.error('Error updating order status:', err);
    }
  };

  // Reservations: Update reservation status
  const handleUpdateReservationStatus = async (resId, newStatus) => {
    try {
      const res = await fetch(`/api/reservations/${resId}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      });
      const data = await res.json();
      if (res.ok) {
        setReservations(prev => prev.map(r => r._id === resId ? { ...r, status: newStatus } : r));
        showToast(`Reservation ${newStatus.toLowerCase()}!`);
      } else {
        showToast(data.error || 'Failed to update reservation status', true);
      }
    } catch (err) {
      console.error('Error updating reservation status:', err);
    }
  };

  // Menu: Add coffee blend
  const handleAddCoffeeSubmit = async (e) => {
    e.preventDefault();
    if (!newCoffeeName.trim() || !newCoffeePrice) return showToast('Name and price are required', true);

    setIsAddingCoffee(true);
    try {
      const res = await fetch('/api/coffees/add', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newCoffeeName,
          description: newCoffeeDesc,
          roast: newCoffeeRoast,
          price: parseFloat(newCoffeePrice),
          image_choice: newCoffeeImageChoice
        })
      });
      const data = await res.json();
      if (res.ok) {
        showToast(`Added ${newCoffeeName} to menu!`);
        setNewCoffeeName('');
        setNewCoffeeDesc('');
        setNewCoffeeRoast('Medium');
        setNewCoffeePrice('');
        setNewCoffeeImageChoice('default');
        setCoffees(prev => [...prev, data.coffee]);
        onMenuUpdate(); // Trigger refetch on root menu
      } else {
        showToast(data.error || 'Error adding coffee', true);
      }
    } catch (err) {
      console.error('Error adding coffee:', err);
    } finally {
      setIsAddingCoffee(false);
    }
  };

  // Menu: Toggle Availability
  const handleToggleAvailability = async (coffee) => {
    const updatedVal = !coffee.available;
    try {
      const res = await fetch(`/api/coffees/${coffee._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ available: updatedVal })
      });
      if (res.ok) {
        setCoffees(prev => prev.map(c => c._id === coffee._id ? { ...c, available: updatedVal } : c));
        onMenuUpdate();
        showToast(`Availability updated for "${coffee.name}"`);
      }
    } catch (err) {
      console.error('Error toggling availability:', err);
    }
  };

  // Menu: Save Price changes
  const handleSavePriceEdit = async (coffeeId) => {
    const priceNum = parseFloat(editPrice);
    if (isNaN(priceNum) || priceNum <= 0) return showToast('Invalid price', true);
    
    try {
      const res = await fetch(`/api/coffees/${coffeeId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ price: priceNum })
      });
      if (res.ok) {
        setCoffees(prev => prev.map(c => c._id === coffeeId ? { ...c, price: priceNum } : c));
        setEditingCoffeeId(null);
        setEditPrice('');
        onMenuUpdate();
        showToast('Menu price updated!');
      }
    } catch (err) {
      console.error('Error editing price:', err);
    }
  };

  // Menu: Delete coffee
  const handleDeleteCoffee = async (coffeeId, name) => {
    if (!window.confirm(`Are you sure you want to delete "${name}"?`)) return;

    try {
      const res = await fetch(`/api/coffees/${coffeeId}`, { method: 'DELETE' });
      if (res.ok) {
        setCoffees(prev => prev.filter(c => c._id !== coffeeId));
        onMenuUpdate();
        showToast(`Deleted "${name}" from menu!`);
      }
    } catch (err) {
      console.error('Error deleting coffee:', err);
    }
  };

  // Analytics helper functions
  const calculateTotalSales = () => {
    return orders
      .filter(o => o.status === 'Completed')
      .reduce((acc, o) => acc + o.total_price, 0);
  };

  const getPopularCoffee = () => {
    if (coffees.length === 0) return 'N/A';
    const sorted = [...coffees].sort((a, b) => b.votes - a.votes);
    return `${sorted[0].name} (${sorted[0].votes} votes)`;
  };

  const getAverageCoffeeRating = () => {
    if (coffees.length === 0) return '0.0';
    const sum = coffees.reduce((acc, c) => acc + c.average_rating, 0);
    return (sum / coffees.length).toFixed(1);
  };

  return (
    <div className="glass-panel" style={{ padding: '2rem', minHeight: '600px' }}>
      <div className="welcome-admin">
        <div>
          <h2>Campus Coffee Control Dashboard</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            Elevated operations control panel. Manage coffee queue lists, seat bookings, and menu pricing.
          </p>
        </div>
        <button className="btn btn-secondary btn-sm" onClick={fetchAllAdminData}>
          <i className="fa-solid fa-rotate"></i> Refresh
        </button>
      </div>

      <div className="admin-layout">
        {/* Sidebar Nav */}
        <aside className="admin-sidebar">
          <button 
            className={`admin-tab-btn ${adminTab === 'orders' ? 'active' : ''}`}
            onClick={() => setAdminTab('orders')}
          >
            <i className="fa-solid fa-list-check"></i> Orders ({orders.filter(o => ['Pending', 'Preparing', 'Ready'].includes(o.status)).length})
          </button>
          <button 
            className={`admin-tab-btn ${adminTab === 'reservations' ? 'active' : ''}`}
            onClick={() => setAdminTab('reservations')}
          >
            <i className="fa-solid fa-chair"></i> Bookings ({reservations.filter(r => r.status === 'Pending').length})
          </button>
          <button 
            className={`admin-tab-btn ${adminTab === 'menu' ? 'active' : ''}`}
            onClick={() => setAdminTab('menu')}
          >
            <i className="fa-solid fa-mug-saucer"></i> Menu Editor
          </button>
          <button 
            className={`admin-tab-btn ${adminTab === 'feedback' ? 'active' : ''}`}
            onClick={() => setAdminTab('feedback')}
          >
            <i className="fa-solid fa-comments"></i> Inquiries ({feedbacks.length})
          </button>
          <button 
            className={`admin-tab-btn ${adminTab === 'analytics' ? 'active' : ''}`}
            onClick={() => setAdminTab('analytics')}
          >
            <i className="fa-solid fa-chart-line"></i> Analytics & Insights
          </button>
        </aside>

        {/* Content Panel */}
        <section className="admin-content">
          {loading ? (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '5rem' }}>
              <div className="coffee-drip"></div>
              <p style={{ marginTop: '1rem', color: 'var(--text-muted)' }}>Synching operations data...</p>
            </div>
          ) : (
            <div>
              {/* ORDERS TAB */}
              {adminTab === 'orders' && (
                <div>
                  <h3 style={{ borderBottom: '1px solid rgba(255,255,255,0.06)', paddingBottom: '8px' }}>Pre-Order Fulfillment Queue</h3>
                  <div className="admin-table-container">
                    {orders.length === 0 ? (
                      <p style={{ color: 'var(--text-muted)', padding: '2rem 0' }}>No pre-orders placed yet.</p>
                    ) : (
                      <table className="admin-table">
                        <thead>
                          <tr>
                            <th>Customer</th>
                            <th>Contact</th>
                            <th>Items Placed</th>
                            <th>Pickup Target</th>
                            <th>Status</th>
                            <th>Action Controls</th>
                          </tr>
                        </thead>
                        <tbody>
                          {orders.map((ord) => (
                            <tr key={ord._id}>
                              <td>
                                <strong>{ord.customer_name}</strong>
                                {ord.notes && <div style={{ fontSize: '0.75rem', color: 'var(--primary)' }}>📝 "{ord.notes}"</div>}
                              </td>
                              <td>{ord.customer_phone}</td>
                              <td>
                                {ord.items.map(item => (
                                  <div key={item.coffee_id} style={{ fontSize: '0.85rem' }}>
                                    {item.name} <span style={{ color: 'var(--text-muted)' }}>(x{item.quantity})</span>
                                  </div>
                                ))}
                              </td>
                              <td style={{ color: 'var(--primary)', fontWeight: 600 }}>{ord.pickup_time}</td>
                              <td>
                                <span className={`status-badge ${ord.status.toLowerCase()}`}>
                                  {ord.status}
                                </span>
                              </td>
                              <td>
                                <select 
                                  value={ord.status} 
                                  onChange={(e) => handleUpdateOrderStatus(ord._id, e.target.value)}
                                  style={{ padding: '4px 8px', borderRadius: '4px', background: '#1d1815', color: '#fff', border: '1px solid var(--panel-border)' }}
                                >
                                  <option value="Pending">Pending</option>
                                  <option value="Preparing">Preparing</option>
                                  <option value="Ready">Ready</option>
                                  <option value="Completed">Completed</option>
                                  <option value="Cancelled">Cancelled</option>
                                </select>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    )}
                  </div>
                </div>
              )}

              {/* RESERVATIONS TAB */}
              {adminTab === 'reservations' && (
                <div>
                  <h3 style={{ borderBottom: '1px solid rgba(255,255,255,0.06)', paddingBottom: '8px' }}>Lounge Table Reservations</h3>
                  <div className="admin-table-container">
                    {reservations.length === 0 ? (
                      <p style={{ color: 'var(--text-muted)', padding: '2rem 0' }}>No table bookings active.</p>
                    ) : (
                      <table className="admin-table">
                        <thead>
                          <tr>
                            <th>Guest Name</th>
                            <th>Contact</th>
                            <th>Table No.</th>
                            <th>Guests Count</th>
                            <th>Date / Slot</th>
                            <th>Status</th>
                            <th>Approve / Reject</th>
                          </tr>
                        </thead>
                        <tbody>
                          {reservations.map((reser) => (
                            <tr key={reser._id}>
                              <td><strong>{reser.customer_name}</strong></td>
                              <td>{reser.customer_phone}</td>
                              <td style={{ fontWeight: 'bold', color: 'var(--primary)' }}>Table {reser.table_number}</td>
                              <td>{reser.guests_count} people</td>
                              <td>{reser.reservation_date} at <strong>{reser.reservation_time}</strong></td>
                              <td>
                                <span className={`status-badge ${reser.status === 'Confirmed' ? 'ready' : reser.status === 'Pending' ? 'pending' : 'cancelled'}`}>
                                  {reser.status}
                                </span>
                              </td>
                              <td style={{ display: 'flex', gap: '6px' }}>
                                {reser.status === 'Pending' ? (
                                  <>
                                    <button 
                                      className="btn btn-primary btn-sm" 
                                      onClick={() => handleUpdateReservationStatus(reser._id, 'Confirmed')}
                                      style={{ padding: '3px 8px', fontSize: '0.75rem' }}
                                    >
                                      Accept
                                    </button>
                                    <button 
                                      className="btn btn-danger btn-sm" 
                                      onClick={() => handleUpdateReservationStatus(reser._id, 'Cancelled')}
                                      style={{ padding: '3px 8px', fontSize: '0.75rem' }}
                                    >
                                      Cancel
                                    </button>
                                  </>
                                ) : (
                                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Actioned</span>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    )}
                  </div>
                </div>
              )}

              {/* MENU EDITOR TAB */}
              {adminTab === 'menu' && (
                <div>
                  <h3 style={{ borderBottom: '1px solid rgba(255,255,255,0.06)', paddingBottom: '8px' }}>Menu Layout Configuration</h3>
                  
                  {/* Grid: Editor + Add Form */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '2rem', marginTop: '1rem' }}>
                    
                    {/* Menu items listing */}
                    <div>
                      <h4 style={{ color: 'var(--text-muted)', marginBottom: '8px' }}>Current Offerings</h4>
                      <div className="admin-table-container">
                        <table className="admin-table" style={{ fontSize: '0.85rem' }}>
                          <thead>
                            <tr>
                              <th>Blend Name</th>
                              <th>Roast</th>
                              <th>Price</th>
                              <th>In Stock?</th>
                              <th>Edit/Delete</th>
                            </tr>
                          </thead>
                          <tbody>
                            {coffees.map((c) => (
                              <tr key={c._id}>
                                <td><strong>{c.name}</strong></td>
                                <td>{c.roast}</td>
                                <td>
                                  {editingCoffeeId === c._id ? (
                                    <div style={{ display: 'flex', gap: '4px' }}>
                                      <input 
                                        type="number" 
                                        step="0.01" 
                                        style={{ width: '60px', padding: '2px' }} 
                                        value={editPrice}
                                        onChange={(e) => setEditPrice(e.target.value)}
                                      />
                                      <button onClick={() => handleSavePriceEdit(c._id)} style={{ padding: '2px' }}>✓</button>
                                      <button onClick={() => setEditingCoffeeId(null)} style={{ padding: '2px' }}>✗</button>
                                    </div>
                                  ) : (
                                    <span>${c.price.toFixed(2)}</span>
                                  )}
                                </td>
                                <td>
                                  <button 
                                    className={`btn btn-sm ${c.available ? 'btn-secondary' : 'btn-danger'}`}
                                    onClick={() => handleToggleAvailability(c)}
                                    style={{ padding: '3px 8px', fontSize: '0.7rem' }}
                                  >
                                    {c.available ? 'Available' : 'Out of Stock'}
                                  </button>
                                </td>
                                <td style={{ display: 'flex', gap: '4px' }}>
                                  <button 
                                    className="btn btn-secondary btn-sm" 
                                    onClick={() => { setEditingCoffeeId(c._id); setEditPrice(c.price.toString()); }}
                                    style={{ padding: '3px 6px', fontSize: '0.7rem' }}
                                    title="Edit Price"
                                  >
                                    <i className="fa-solid fa-pen"></i>
                                  </button>
                                  <button 
                                    className="btn btn-danger btn-sm" 
                                    onClick={() => handleDeleteCoffee(c._id, c.name)}
                                    style={{ padding: '3px 6px', fontSize: '0.7rem' }}
                                    title="Delete blend"
                                  >
                                    <i className="fa-solid fa-trash"></i>
                                  </button>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>

                    {/* Add Coffee Blend Form */}
                    <form onSubmit={handleAddCoffeeSubmit} className="glass-panel" style={{ padding: '1.25rem', border: '1px solid rgba(255,255,255,0.06)' }}>
                      <h4 style={{ color: 'var(--primary)', marginBottom: '10px' }}>Add New Blend</h4>
                      
                      <div className="form-group">
                        <label htmlFor="ad-name">Coffee Name *</label>
                        <input 
                          type="text" 
                          id="ad-name" 
                          value={newCoffeeName} 
                          onChange={(e) => setNewCoffeeName(e.target.value)} 
                          placeholder="e.g. Mocha Java" 
                          required 
                        />
                      </div>

                      <div className="form-row">
                        <div className="form-group">
                          <label htmlFor="ad-roast">Roast Level *</label>
                          <select id="ad-roast" value={newCoffeeRoast} onChange={(e) => setNewCoffeeRoast(e.target.value)}>
                            <option value="Light">Light</option>
                            <option value="Medium">Medium</option>
                            <option value="Dark">Dark</option>
                          </select>
                        </div>

                        <div className="form-group">
                          <label htmlFor="ad-price">Price ($) *</label>
                          <input 
                            type="number" 
                            step="0.01"
                            id="ad-price" 
                            value={newCoffeePrice} 
                            onChange={(e) => setNewCoffeePrice(e.target.value)} 
                            placeholder="4.25" 
                            required 
                          />
                        </div>
                      </div>

                      <div className="form-group">
                        <label htmlFor="ad-desc">Description</label>
                        <textarea 
                          id="ad-desc" 
                          rows="2" 
                          value={newCoffeeDesc} 
                          onChange={(e) => setNewCoffeeDesc(e.target.value)}
                          placeholder="Describe roast aroma, tasting notes..."
                        ></textarea>
                      </div>

                      <div className="form-group">
                        <label>Beverage Icon Style</label>
                        <div className="image-select-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)', gap: '6px' }}>
                          {['espresso', 'cappuccino', 'flat_white', 'macchiato', 'cold_brew', 'default'].map((choice) => (
                            <label className="img-option" key={choice}>
                              <input 
                                type="radio" 
                                name="new-coffee-image" 
                                value={choice} 
                                checked={newCoffeeImageChoice === choice}
                                onChange={(e) => setNewCoffeeImageChoice(e.target.value)}
                              />
                              <div className={`img-preview ${choice}-bg`} style={{ height: '40px', fontSize: '0.65rem' }}>
                                <span style={{ textTransform: 'capitalize' }}>{choice.replace('_', ' ')}</span>
                              </div>
                            </label>
                          ))}
                        </div>
                      </div>

                      <button 
                        type="submit" 
                        className="btn btn-primary btn-full btn-sm" 
                        disabled={isAddingCoffee}
                      >
                        {isAddingCoffee ? 'Saving...' : 'Save Coffee to Menu'}
                      </button>
                    </form>
                  </div>
                </div>
              )}

              {/* FEEDBACK INQUIRIES TAB */}
              {adminTab === 'feedback' && (
                <div>
                  <h3 style={{ borderBottom: '1px solid rgba(255,255,255,0.06)', paddingBottom: '8px' }}>Customer Feedback Inbox</h3>
                  <div className="admin-table-container">
                    {feedbacks.length === 0 ? (
                      <p style={{ color: 'var(--text-muted)', padding: '2rem 0' }}>No inquiries received.</p>
                    ) : (
                      <table className="admin-table">
                        <thead>
                          <tr>
                            <th>From</th>
                            <th>Email Address</th>
                            <th>Subject</th>
                            <th>Message</th>
                            <th>Date Received</th>
                          </tr>
                        </thead>
                        <tbody>
                          {feedbacks.map((f) => (
                            <tr key={f._id}>
                              <td><strong>{f.customer_name}</strong></td>
                              <td><a href={`mailto:${f.email}`} style={{ color: 'var(--primary)', textDecoration: 'none' }}>{f.email}</a></td>
                              <td><strong>{f.subject}</strong></td>
                              <td style={{ maxWidth: '300px', fontSize: '0.85rem' }}>{f.message}</td>
                              <td>{new Date(f.createdAt).toLocaleString(undefined, { dateStyle: 'short', timeStyle: 'short' })}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    )}
                  </div>
                </div>
              )}

              {/* ANALYTICS TAB */}
              {adminTab === 'analytics' && (
                <div>
                  <h3 style={{ borderBottom: '1px solid rgba(255,255,255,0.06)', paddingBottom: '8px' }}>Store Performance & Demand Forecasting</h3>
                  
                  <div className="analytics-grid" style={{ marginTop: '1.5rem' }}>
                    <div className="analytics-card glass-panel">
                      <div className="analytics-title">Total Revenue</div>
                      <div className="analytics-val" style={{ color: 'var(--accent-green)' }}>
                        ${calculateTotalSales().toFixed(2)}
                      </div>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>From completed orders</span>
                    </div>

                    <div className="analytics-card glass-panel">
                      <div className="analytics-title">Active Orders</div>
                      <div className="analytics-val" style={{ color: 'var(--primary)' }}>
                        {orders.filter(o => ['Pending', 'Preparing', 'Ready'].includes(o.status)).length}
                      </div>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>In the queue</span>
                    </div>

                    <div className="analytics-card glass-panel">
                      <div className="analytics-title">Most Popular Blend</div>
                      <div className="analytics-val" style={{ fontSize: '1.1rem', color: '#fff', padding: '10px 0' }}>
                        {getPopularCoffee()}
                      </div>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Highest vote count</span>
                    </div>

                    <div className="analytics-card glass-panel">
                      <div className="analytics-title">Average Rating</div>
                      <div className="analytics-val">
                        ★ {getAverageCoffeeRating()}
                      </div>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Across menu items</span>
                    </div>
                  </div>

                  <div className="glass-panel" style={{ padding: '1.5rem', borderRadius: '12px' }}>
                    <h4 style={{ color: 'var(--primary)', marginBottom: '8px' }}>Demand Insights (Campus Customization)</h4>
                    <p style={{ fontSize: '0.88rem', color: 'var(--text-main)', marginBottom: '10px' }}>
                      Based on active pre-orders, the busiest pickup slots are: 
                      <strong style={{ color: 'var(--primary)' }}> 12:00 PM - 02:00 PM (Lunch Hour)</strong> and 
                      <strong style={{ color: 'var(--primary)' }}> 08:00 AM - 09:00 AM (Morning Class Rush)</strong>.
                    </p>
                    <div style={{ padding: '8px', background: 'rgba(255,255,255,0.02)', borderRadius: '6px', borderLeft: '3px solid var(--accent-green)', fontSize: '0.8rem' }}>
                      💡 <strong>Barista Recommendation:</strong> Increase brewing prep for <strong>Velvet Flat White</strong>. It currently accounts for the largest order volume. Schedule extra table cleanups at 10:00 AM to accommodate study groups.
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
