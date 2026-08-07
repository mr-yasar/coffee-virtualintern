import Reservation from '../models/Reservation.js';
import { mockStore } from '../config/mockStore.js';

const generateId = () => Math.random().toString(36).substr(2, 9);

// @desc    Place a table reservation
// @route   POST /api/reservations
// @access  Public
export const createReservation = async (req, res) => {
  try {
    const { customer_name, customer_phone, table_number, guests_count, reservation_date, reservation_time } = req.body;

    if (!customer_name || !customer_phone || !table_number || !guests_count || !reservation_date || !reservation_time) {
      return res.status(400).json({ error: 'Please fill in all booking fields' });
    }

    const tableNum = parseInt(table_number);
    if (isNaN(tableNum) || tableNum < 1 || tableNum > 6) {
      return res.status(400).json({ error: 'Invalid table selection' });
    }

    if (!global.dbConnected) {
      // Check for reservation conflicts in memory
      const conflict = mockStore.reservations.find(booking => 
        booking.table_number === tableNum &&
        booking.reservation_date === reservation_date &&
        booking.reservation_time === reservation_time &&
        booking.status !== 'Cancelled'
      );

      if (conflict) {
        return res.status(400).json({
          error: `Table ${tableNum} is already reserved for ${reservation_date} at ${reservation_time}. Please pick another time or table.`
        });
      }

      const reservation = {
        _id: `mock-reservation-${generateId()}`,
        customer_name,
        customer_phone,
        table_number: tableNum,
        guests_count: parseInt(guests_count),
        reservation_date,
        reservation_time,
        status: 'Pending',
        createdAt: new Date()
      };

      mockStore.reservations.push(reservation);

      // Notify sockets
      const io = req.app.get('io');
      if (io) {
        io.emit('new_reservation', reservation);
      }

      return res.status(201).json({
        success: true,
        reservation,
        message: `Table ${tableNum} pre-booked successfully! Waiting for admin confirmation.`
      });
    }

    // MongoDB Mode
    const conflict = await Reservation.findOne({
      table_number: tableNum,
      reservation_date,
      reservation_time,
      status: { $ne: 'Cancelled' }
    });

    if (conflict) {
      return res.status(400).json({
        error: `Table ${tableNum} is already reserved for ${reservation_date} at ${reservation_time}. Please pick another time or table.`
      });
    }

    const reservation = new Reservation({
      customer_name,
      customer_phone,
      table_number: tableNum,
      guests_count: parseInt(guests_count),
      reservation_date,
      reservation_time,
      status: 'Pending'
    });

    await reservation.save();

    const io = req.app.get('io');
    if (io) {
      io.emit('new_reservation', reservation);
    }

    res.status(201).json({
      success: true,
      reservation,
      message: `Table ${tableNum} pre-booked successfully! Waiting for admin confirmation.`
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// @desc    Get all reservations (Admin)
// @route   GET /api/reservations
// @access  Private (Admin)
export const getReservations = async (req, res) => {
  try {
    if (!global.dbConnected) {
      const sorted = [...mockStore.reservations].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      return res.json(sorted);
    }

    const reservations = await Reservation.find().sort({ createdAt: -1 });
    res.json(reservations);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// @desc    Update reservation status (Admin)
// @route   PUT /api/reservations/:id/status
// @access  Private (Admin)
export const updateReservationStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const { id } = req.params;

    if (!['Pending', 'Confirmed', 'Cancelled'].includes(status)) {
      return res.status(400).json({ error: 'Invalid reservation status' });
    }

    if (!global.dbConnected) {
      const reservation = mockStore.reservations.find(r => r._id === id);
      if (!reservation) {
        return res.status(404).json({ error: 'Reservation not found' });
      }

      reservation.status = status;

      const io = req.app.get('io');
      if (io) {
        io.emit('reservation_updated', reservation);
      }

      return res.json({
        success: true,
        reservation,
        message: `Reservation status updated to "${status}"!`
      });
    }

    const reservation = await Reservation.findById(id);
    if (!reservation) {
      return res.status(404).json({ error: 'Reservation not found' });
    }

    reservation.status = status;
    await reservation.save();

    const io = req.app.get('io');
    if (io) {
      io.emit('reservation_updated', reservation);
    }

    res.json({
      success: true,
      reservation,
      message: `Reservation status updated to "${status}"!`
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
