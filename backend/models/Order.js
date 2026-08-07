import mongoose from 'mongoose';

const orderItemSchema = new mongoose.Schema({
  coffee_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Coffee',
    required: true
  },
  name: {
    type: String,
    required: true
  },
  quantity: {
    type: Number,
    required: true,
    min: 1
  },
  price: {
    type: Number,
    required: true
  }
});

const orderSchema = new mongoose.Schema({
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
  items: [orderItemSchema],
  total_price: {
    type: Number,
    required: true,
    min: 0
  },
  pickup_time: {
    type: String, // format: "HH:MM" (24h)
    required: [true, 'Please specify a pickup time']
  },
  status: {
    type: String,
    enum: ['Pending', 'Preparing', 'Ready', 'Completed', 'Cancelled'],
    default: 'Pending'
  },
  notes: {
    type: String,
    trim: true
  }
}, {
  timestamps: true
});

const Order = mongoose.model('Order', orderSchema);
export default Order;
