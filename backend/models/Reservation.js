import mongoose from 'mongoose';

const reservationSchema = new mongoose.Schema({
  customer_name: {
    type: String,
    required: [true, 'Please add customer name'],
    trim: true
  },
  customer_phone: {
    type: String,
    required: [true, 'Please add customer phone number'],
    trim: true
  },
  table_number: {
    type: Number,
    required: [true, 'Please select a table number'],
    min: 1,
    max: 6
  },
  guests_count: {
    type: Number,
    required: [true, 'Please specify the number of guests'],
    min: 1
  },
  reservation_date: {
    type: String, // format: "YYYY-MM-DD"
    required: [true, 'Please specify reservation date']
  },
  reservation_time: {
    type: String, // format: "HH:MM" (24h)
    required: [true, 'Please specify reservation time']
  },
  status: {
    type: String,
    enum: ['Pending', 'Confirmed', 'Cancelled'],
    default: 'Pending'
  }
}, {
  timestamps: true
});

const Reservation = mongoose.model('Reservation', reservationSchema);
export default Reservation;
