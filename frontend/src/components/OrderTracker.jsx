import React, { useState, useEffect } from 'react';
import { useSocket } from '../context/SocketContext';

export default function OrderTracker({ orderId, showToast }) {
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const socket = useSocket();

  useEffect(() => {
    if (!orderId) return;

    fetchOrderDetails();

    // Listen to real-time status updates via WebSockets
    if (socket) {
      const channel = `order_status_${orderId}`;
      socket.on(channel, (data) => {
        setOrder((prev) => prev ? { ...prev, status: data.status } : null);
        showToast(`Order status updated to: ${data.status}!`);
      });

      return () => {
        socket.off(channel);
      };
    }
  }, [orderId, socket]);

  const fetchOrderDetails = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/orders/${orderId}`);
      const data = await res.json();
      if (res.ok) {
        setOrder(data);
      } else {
        showToast('Failed to load tracking details', true);
      }
    } catch (err) {
      console.error('Error fetching tracking:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="tracker-card glass-panel" style={{ textAlign: 'center', padding: '3rem' }}>
        <div className="coffee-drip"></div>
        <p style={{ marginTop: '1rem', color: 'var(--text-muted)' }}>Locating your order...</p>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="tracker-card glass-panel" style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
        <i className="fa-solid fa-triangle-exclamation" style={{ fontSize: '3rem', color: 'var(--primary)', marginBottom: '1rem' }}></i>
        <h3>Order Not Found</h3>
        <p>We couldn't retrieve the details for this pre-order. Check your connectivity.</p>
      </div>
    );
  }

  // Define steps
  const statusSteps = ['Pending', 'Preparing', 'Ready', 'Completed'];
  const currentIndex = statusSteps.indexOf(order.status);
  const isCancelled = order.status === 'Cancelled';

  const getStepClass = (index) => {
    if (isCancelled) return '';
    if (currentIndex > index) return 'completed';
    if (currentIndex === index) return 'active';
    return '';
  };

  const getStepIcon = (step) => {
    switch (step) {
      case 'Pending': return 'fa-clock';
      case 'Preparing': return 'fa-fire-burner';
      case 'Ready': return 'fa-circle-check';
      case 'Completed': return 'fa-circle-user';
      default: return 'fa-circle';
    }
  };

  return (
    <div className="tracker-card glass-panel">
      <div className="tracker-header">
        <h2 style={{ color: 'var(--primary)' }}>Order Live Status</h2>
        <span className="tracker-id">Pre-Order Reference: {order._id}</span>
      </div>

      {isCancelled ? (
        <div style={{ textAlign: 'center', padding: '1.5rem', background: 'rgba(239, 68, 68, 0.1)', border: '1px solid #ef4444', borderRadius: '8px', color: '#f87171', margin: '1.5rem 0' }}>
          <i className="fa-solid fa-ban" style={{ fontSize: '1.5rem', marginBottom: '5px' }}></i>
          <h3 style={{ margin: 0 }}>This Pre-Order Was Cancelled</h3>
          <p style={{ fontSize: '0.88rem', marginTop: '4px' }}>Please contact the counter or place a new order.</p>
        </div>
      ) : (
        <div className="tracker-status-display">
          {statusSteps.map((step, idx) => (
            <div key={step} className={`tracker-step ${getStepClass(idx)}`}>
              <div className="tracker-dot">
                <i className={`fa-solid ${getStepIcon(step)}`}></i>
              </div>
              <span className="tracker-label">{step}</span>
            </div>
          ))}
        </div>
      )}

      {/* Progress Message */}
      <div style={{ textAlign: 'center', margin: '1.5rem 0 2rem 0' }}>
        {!isCancelled && order.status === 'Pending' && <p>☕ Order received. Waiting for the campus barista to accept.</p>}
        {!isCancelled && order.status === 'Preparing' && <p>🔥 Grinding beans and steaming milk. Your coffee is brewing!</p>}
        {!isCancelled && order.status === 'Ready' && <p style={{ color: 'var(--accent-green)', fontWeight: 'bold' }}>🎉 Coffee ready! Head to the counter to pick up your hot cup.</p>}
        {!isCancelled && order.status === 'Completed' && <p>✅ Order complete. Thank you for using Sathyabama Cafe!</p>}
      </div>

      <div className="tracker-details">
        <h3 style={{ fontSize: '1rem', borderBottom: '1px solid rgba(255,255,255,0.06)', paddingBottom: '6px', marginBottom: '12px' }}>
          Receipt Summary
        </h3>
        
        {order.items.map((item) => (
          <div className="tracker-row" key={item.coffee_id}>
            <span>{item.name} (x{item.quantity})</span>
            <span>${(item.price * item.quantity).toFixed(2)}</span>
          </div>
        ))}

        {order.notes && (
          <div style={{ marginTop: '12px', padding: '8px', background: 'rgba(255,255,255,0.02)', borderRadius: '4px', fontSize: '0.8rem', borderLeft: '2px solid var(--primary)', color: 'var(--text-muted)' }}>
            <strong>Note:</strong> {order.notes}
          </div>
        )}

        <div className="tracker-row" style={{ marginTop: '12px', paddingTop: '12px', borderTop: '1px solid rgba(255,255,255,0.08)' }}>
          <span>Requested Pickup:</span>
          <span>{order.pickup_time}</span>
        </div>

        <div className="tracker-row">
          <span>Amount Paid:</span>
          <span style={{ color: 'var(--primary)', fontSize: '1.1rem', fontWeight: 800 }}>${order.total_price.toFixed(2)}</span>
        </div>
      </div>
    </div>
  );
}
