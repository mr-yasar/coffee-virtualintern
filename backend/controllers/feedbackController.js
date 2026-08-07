import Feedback from '../models/Feedback.js';
import { mockStore } from '../config/mockStore.js';

const generateId = () => Math.random().toString(36).substr(2, 9);

// @desc    Submit customer feedback
// @route   POST /api/feedback
// @access  Public
export const createFeedback = async (req, res) => {
  try {
    const { customer_name, email, subject, message } = req.body;

    if (!customer_name || !email || !subject || !message) {
      return res.status(400).json({ error: 'All feedback fields are required' });
    }

    if (!global.dbConnected) {
      const feedback = {
        _id: `mock-feedback-${generateId()}`,
        customer_name,
        email,
        subject,
        message,
        createdAt: new Date()
      };

      mockStore.feedback.push(feedback);

      const io = req.app.get('io');
      if (io) {
        io.emit('new_feedback', feedback);
      }

      return res.status(201).json({
        success: true,
        feedback,
        message: 'Feedback submitted successfully! Thank you for helping us improve.'
      });
    }

    const feedback = new Feedback({
      customer_name,
      email,
      subject,
      message
    });

    await feedback.save();

    const io = req.app.get('io');
    if (io) {
      io.emit('new_feedback', feedback);
    }

    res.status(201).json({
      success: true,
      feedback,
      message: 'Feedback submitted successfully! Thank you for helping us improve.'
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// @desc    Get all feedback (Admin)
// @route   GET /api/feedback
// @access  Private (Admin)
export const getFeedbacks = async (req, res) => {
  try {
    if (!global.dbConnected) {
      const sorted = [...mockStore.feedback].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      return res.json(sorted);
    }

    const feedbacks = await Feedback.find().sort({ createdAt: -1 });
    res.json(feedbacks);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
