import React, { useState, useEffect } from 'react';

export default function ReservationForm({ showToast }) {
  // Booking Info
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [reservationDate, setReservationDate] = useState(() => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().split('T')[0];
  });
  const [reservationTime, setReservationTime] = useState('12:00');
  const [guestsCount, setGuestsCount] = useState(2);
  const [selectedTable, setSelectedTable] = useState(null);

  // Active bookings list from server to compute table conflicts
  const [activeBookings, setActiveBookings] = useState([]);
  const [loadingBookings, setLoadingBookings] = useState(false);
  const [submittingBooking, setSubmittingBooking] = useState(false);

  // Table Configuration
  const tables = [
    { id: 1, capacity: 2, name: 'Table 1 (Window)' },
    { id: 2, capacity: 2, name: 'Table 2 (Lounge)' },
    { id: 3, capacity: 4, name: 'Table 3 (Center)' },
    { id: 4, capacity: 4, name: 'Table 4 (Center)' },
    { id: 5, capacity: 6, name: 'Table 5 (Booth)' },
    { id: 6, capacity: 6, name: 'Table 6 (Booth)' },
  ];

  // Fetch all reservations to compute conflicts
  useEffect(() => {
    fetchBookings();
  }, [reservationDate, reservationTime]); // Refetch when date/time changes to update map availability

  const fetchBookings = async () => {
    setLoadingBookings(true);
    try {
      const res = await fetch('/api/reservations');
      const data = await res.json();
      if (res.ok) {
        // Filter out bookings that conflict with the chosen date and time, and are not Cancelled
        const conflicts = data.filter(booking => 
          booking.reservation_date === reservationDate &&
          booking.reservation_time === reservationTime &&
          booking.status !== 'Cancelled'
        );
        setActiveBookings(conflicts);
        // Clear selection if the table becomes booked
        if (selectedTable && conflicts.some(c => c.table_number === selectedTable)) {
          setSelectedTable(null);
        }
      }
    } catch (err) {
      console.error('Error fetching bookings:', err);
    } finally {
      setLoadingBookings(false);
    }
  };

  const isTableBooked = (tableId) => {
    return activeBookings.some(booking => booking.table_number === tableId);
  };

  const handleTableClick = (table) => {
    if (isTableBooked(table.id)) {
      return showToast('This table is already booked for the selected slot', true);
    }
    
    if (guestsCount > table.capacity) {
      showToast(`Warning: Seating capacity is only ${table.capacity} guests.`, false);
    }

    setSelectedTable(table.id);
  };

  const handleBookingSubmit = async (e) => {
    e.preventDefault();

    if (!customerName.trim() || !customerPhone.trim()) {
      return showToast('Please enter your contact details', true);
    }
    if (!selectedTable) {
      return showToast('Please click on a table in the floor plan to select it', true);
    }

    setSubmittingBooking(true);
    try {
      const res = await fetch('/api/reservations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customer_name: customerName,
          customer_phone: customerPhone,
          table_number: selectedTable,
          guests_count: guestsCount,
          reservation_date: reservationDate,
          reservation_time: reservationTime
        })
      });
      const data = await res.json();

      if (res.ok) {
        showToast(data.message || 'Table reservation submitted!');
        setCustomerName('');
        setCustomerPhone('');
        setSelectedTable(null);
        fetchBookings(); // Refresh conflicts
      } else {
        showToast(data.error || 'Failed to reserve table', true);
      }
    } catch (err) {
      console.error('Error booking table:', err);
      showToast('Connection error, try again later', true);
    } finally {
      setSubmittingBooking(false);
    }
  };

  return (
    <div className="tracker-card glass-panel" style={{ maxWidth: '850px' }}>
      <div className="tracker-header">
        <h2 style={{ color: 'var(--primary)' }}>Table Pre-Booking</h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
          Reserve your favorite coffee table at the campus lounge. Skip the crowd and hold your study session.
        </p>
      </div>

      <div className="detail-layout">
        {/* Left Column: Form Info */}
        <form onSubmit={handleBookingSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
          <h3 style={{ fontSize: '1.1rem', color: 'var(--primary)', borderBottom: '1px solid rgba(255,255,255,0.06)', paddingBottom: '5px' }}>
            Reservation Details
          </h3>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label htmlFor="res-name">Your Name *</label>
            <input 
              type="text" 
              id="res-name" 
              value={customerName} 
              onChange={(e) => setCustomerName(e.target.value)} 
              placeholder="e.g. Rachel Green" 
              required 
            />
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label htmlFor="res-phone">Phone Number *</label>
            <input 
              type="text" 
              id="res-phone" 
              value={customerPhone} 
              onChange={(e) => setCustomerPhone(e.target.value)} 
              placeholder="e.g. +1 555-4321" 
              required 
            />
          </div>

          <div className="form-row">
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label htmlFor="res-date">Date *</label>
              <input 
                type="date" 
                id="res-date" 
                value={reservationDate} 
                min={new Date().toISOString().split('T')[0]}
                onChange={(e) => setReservationDate(e.target.value)} 
                required 
              />
            </div>
            
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label htmlFor="res-time">Time *</label>
              <select 
                id="res-time" 
                value={reservationTime} 
                onChange={(e) => setReservationTime(e.target.value)}
                required
              >
                <option value="08:00">08:00 AM</option>
                <option value="09:00">09:00 AM</option>
                <option value="10:00">10:00 AM</option>
                <option value="11:00">11:00 AM</option>
                <option value="12:00">12:00 PM</option>
                <option value="13:00">01:00 PM</option>
                <option value="14:00">02:00 PM</option>
                <option value="15:00">03:00 PM</option>
                <option value="16:00">04:00 PM</option>
                <option value="17:00">05:00 PM</option>
                <option value="18:00">06:00 PM</option>
              </select>
            </div>
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label htmlFor="res-guests">Number of Guests *</label>
            <input 
              type="number" 
              id="res-guests" 
              min="1" 
              max="10"
              value={guestsCount} 
              onChange={(e) => setGuestsCount(parseInt(e.target.value) || 1)} 
              required 
            />
          </div>

          <div style={{ marginTop: '10px' }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              Selected Table: {selectedTable ? <strong>Table {selectedTable}</strong> : <span style={{ color: 'var(--accent-red)' }}>None Selected</span>}
            </span>
          </div>

          <button 
            type="submit" 
            className="btn btn-primary btn-full" 
            disabled={submittingBooking || loadingBookings}
            style={{ marginTop: '10px' }}
          >
            {submittingBooking ? 'Submitting Reservation...' : 'Confirm Table Reservation'}
          </button>
        </form>

        {/* Right Column: Visual Layout Map */}
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <h3 className="floorplan-title">Lounge Floor Plan</h3>
          
          <div className="floorplan-grid">
            {tables.map((table) => {
              const booked = isTableBooked(table.id);
              const selected = selectedTable === table.id;
              
              let tableStateClass = 'available';
              if (booked) tableStateClass = 'booked';
              else if (selected) tableStateClass = 'selected';

              return (
                <div 
                  key={table.id}
                  className={`table-node ${tableStateClass}`}
                  onClick={() => handleTableClick(table)}
                  title={`${table.name} (Max ${table.capacity} guests)`}
                >
                  <span className="table-number">{table.id}</span>
                  <span className="table-capacity">{table.capacity} Seats</span>
                  <span className="table-status">
                    {booked ? 'Booked' : selected ? 'Selected' : 'Available'}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Floorplan Legend */}
          <div className="floorplan-legend">
            <div className="legend-item">
              <div className="legend-dot available"></div>
              <span>Available</span>
            </div>
            <div className="legend-item">
              <div className="legend-dot selected"></div>
              <span>Selected</span>
            </div>
            <div className="legend-item">
              <div className="legend-dot booked"></div>
              <span>Reserved</span>
            </div>
          </div>

          <div className="glass-panel" style={{ padding: '0.75rem', borderRadius: '8px', fontSize: '0.78rem', color: 'var(--text-muted)', border: '1px dashed rgba(255,255,255,0.06)' }}>
            <p>💡 <strong>Note:</strong> Boothing tables (5 & 6) are recommended for study study groups of 4-6 people. Window tables (1 & 2) offer view access and charging outlets.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
