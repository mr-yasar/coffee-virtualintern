import React, { useState, useEffect } from 'react';
import { CartProvider } from './context/CartContext';
import { SocketProvider } from './context/SocketContext';
import Navbar from './components/Navbar';
import MenuSection from './components/MenuSection';
import CoffeeModal from './components/CoffeeModal';
import OrderCart from './components/OrderCart';
import OrderTracker from './components/OrderTracker';
import ReservationForm from './components/ReservationForm';
import FeedbackForm from './components/FeedbackForm';
import AdminDashboard from './components/AdminDashboard';

function MainAppContent() {
  const [activeTab, setActiveTab] = useState('menu'); // menu, reservation, tracker, feedback, admin
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [selectedCoffee, setSelectedCoffee] = useState(null);
  
  // Track active order in local storage
  const [activeOrderId, setActiveOrderId] = useState(() => {
    return localStorage.getItem('active_order_id') || null;
  });

  // Coffees List State
  const [coffees, setCoffees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    search: '',
    roast: 'All',
    sort_by: 'votes'
  });

  // Toast Notification State
  const [toast, setToast] = useState({
    message: '',
    show: false,
    isError: false
  });

  // Fetch menu on load or when filters update
  useEffect(() => {
    fetchMenu();
  }, [filters.search, filters.roast, filters.sort_by]);

  const fetchMenu = async () => {
    setLoading(true);
    try {
      const queryParams = new URLSearchParams({
        search: filters.search,
        roast: filters.roast,
        sort_by: filters.sort_by
      });
      const res = await fetch(`/api/coffees?${queryParams}`);
      const data = await res.json();
      if (res.ok) {
        setCoffees(data);
      }
    } catch (err) {
      console.error('Error fetching coffees:', err);
      showToast('Network error, menu could not be loaded.', true);
    } finally {
      setLoading(false);
    }
  };

  const showToast = (message, isError = false) => {
    setToast({ message, show: true, isError });
    setTimeout(() => {
      setToast(prev => ({ ...prev, show: false }));
    }, 3000);
  };

  // Sync vote / review totals in local coffee grid state
  const handleVoteOrReviewSync = (coffeeId, votes, avgRating, revCount) => {
    setCoffees(prev => prev.map(c => {
      if (c._id === coffeeId) {
        return {
          ...c,
          votes,
          average_rating: avgRating !== undefined ? avgRating : c.average_rating,
          review_count: revCount !== undefined ? revCount : c.review_count
        };
      }
      return c;
    }));
    
    // Also sync selectedCoffee modal state if open
    if (selectedCoffee && selectedCoffee._id === coffeeId) {
      setSelectedCoffee(prev => ({
        ...prev,
        votes,
        average_rating: avgRating !== undefined ? avgRating : prev.average_rating,
        review_count: revCount !== undefined ? revCount : prev.review_count
      }));
    }
  };

  const handleOrderPlaced = (orderId) => {
    localStorage.setItem('active_order_id', orderId);
    setActiveOrderId(orderId);
    setActiveTab('tracker'); // Automatically route customer to order tracker
  };

  return (
    <div className="app-container">
      {/* Navigation Header */}
      <Navbar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        onCartOpen={() => setIsCartOpen(true)}
        activeOrderId={activeOrderId}
      />

      {/* Main View Router */}
      <main>
        {activeTab === 'menu' && (
          <MenuSection 
            coffees={coffees} 
            loading={loading}
            filters={filters}
            setFilters={setFilters}
            onViewDetails={setSelectedCoffee}
            showToast={showToast}
          />
        )}

        {activeTab === 'reservation' && (
          <ReservationForm showToast={showToast} />
        )}

        {activeTab === 'tracker' && activeOrderId && (
          <OrderTracker orderId={activeOrderId} showToast={showToast} />
        )}

        {activeTab === 'feedback' && (
          <FeedbackForm showToast={showToast} />
        )}

        {activeTab === 'admin' && (
          <AdminDashboard 
            showToast={showToast} 
            onMenuUpdate={fetchMenu}
          />
        )}
      </main>

      {/* Overlay drawers and Modals */}
      <OrderCart 
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        onOrderPlaced={handleOrderPlaced}
        showToast={showToast}
      />

      {selectedCoffee && (
        <CoffeeModal 
          coffee={selectedCoffee}
          onClose={() => setSelectedCoffee(null)}
          onVote={handleVoteOrReviewSync}
          showToast={showToast}
        />
      )}

      {/* Toast Notification Alert */}
      <div className={`toast-notification ${toast.show ? 'show' : ''}`}>
        <i className={`fa-solid ${toast.isError ? 'fa-circle-xmark toast-icon error' : 'fa-circle-check toast-icon'}`}></i>
        <span className="toast-message">{toast.message}</span>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <SocketProvider>
      <CartProvider>
        <MainAppContent />
      </CartProvider>
    </SocketProvider>
  );
}
