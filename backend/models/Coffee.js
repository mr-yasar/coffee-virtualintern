import mongoose from 'mongoose';

const coffeeSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please add a coffee name'],
    unique: true,
    trim: true
  },
  description: {
    type: String,
    required: [true, 'Please add a description']
  },
  roast: {
    type: String,
    required: [true, 'Please specify a roast level'],
    enum: ['Light', 'Medium', 'Dark']
  },
  price: {
    type: Number,
    required: [true, 'Please add a price'],
    min: [0, 'Price must be positive']
  },
  image_url: {
    type: String,
    default: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?q=80&w=600&auto=format&fit=crop'
  },
  votes: {
    type: Number,
    default: 0
  },
  average_rating: {
    type: Number,
    default: 0.0
  },
  review_count: {
    type: Number,
    default: 0
  },
  available: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

const Coffee = mongoose.model('Coffee', coffeeSchema);
export default Coffee;
