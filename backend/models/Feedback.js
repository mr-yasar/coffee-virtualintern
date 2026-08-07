import mongoose from 'mongoose';

const feedbackSchema = new mongoose.Schema({
  customer_name: {
    type: String,
    required: [true, 'Please add customer name'],
    trim: true
  },
  email: {
    type: String,
    required: [true, 'Please add an email address'],
    trim: true,
    match: [
      /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
      'Please add a valid email'
    ]
  },
  subject: {
    type: String,
    required: [true, 'Please specify a subject'],
    trim: true
  },
  message: {
    type: String,
    required: [true, 'Please enter your message'],
    trim: true
  }
}, {
  timestamps: true
});

const Feedback = mongoose.model('Feedback', feedbackSchema);
export default Feedback;
