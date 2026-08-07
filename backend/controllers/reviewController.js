import Review from '../models/Review.js';
import Coffee from '../models/Coffee.js';
import { mockStore } from '../config/mockStore.js';

const generateId = () => Math.random().toString(36).substr(2, 9);

// @desc    Get all reviews for a coffee
// @route   GET /api/coffees/:coffee_id/reviews
// @access  Public
export const getReviewsByCoffee = async (req, res) => {
  try {
    const { coffee_id } = req.params;

    if (!global.dbConnected) {
      const coffee = mockStore.coffees.find(c => c._id === coffee_id);
      if (!coffee) {
        return res.status(404).json({ error: 'Coffee not found' });
      }
      const reviews = mockStore.reviews
        .filter(r => r.coffee_id === coffee_id)
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

      return res.json({
        coffee_name: coffee.name,
        average_rating: coffee.average_rating,
        review_count: coffee.review_count,
        reviews
      });
    }

    const coffee = await Coffee.findById(coffee_id);
    if (!coffee) {
      return res.status(404).json({ error: 'Coffee not found' });
    }

    const reviews = await Review.find({ coffee_id }).sort({ createdAt: -1 });

    res.json({
      coffee_name: coffee.name,
      average_rating: coffee.average_rating,
      review_count: coffee.review_count,
      reviews
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// @desc    Add review for a coffee
// @route   POST /api/coffees/:coffee_id/rate
// @access  Public
export const addReview = async (req, res) => {
  try {
    const { coffee_id } = req.params;
    const { user_name, rating, comment } = req.body;

    if (!user_name) {
      return res.status(400).json({ error: 'Name is required' });
    }

    const numericRating = Number(rating);
    if (isNaN(numericRating) || numericRating < 1 || numericRating > 5) {
      return res.status(400).json({ error: 'Rating must be an integer between 1 and 5' });
    }

    if (!global.dbConnected) {
      const coffee = mockStore.coffees.find(c => c._id === coffee_id);
      if (!coffee) {
        return res.status(404).json({ error: 'Coffee not found' });
      }

      const newReview = {
        _id: `mock-rev-${generateId()}`,
        coffee_id,
        user_name,
        rating: numericRating,
        comment,
        createdAt: new Date()
      };

      mockStore.reviews.push(newReview);

      // Recalculate average rating of this coffee item
      const itemReviews = mockStore.reviews.filter(r => r.coffee_id === coffee_id);
      const totalScore = itemReviews.reduce((sum, r) => sum + r.rating, 0);
      coffee.average_rating = Math.round((totalScore / itemReviews.length) * 10) / 10;
      coffee.review_count = itemReviews.length;

      return res.status(201).json({
        success: true,
        average_rating: coffee.average_rating,
        review_count: coffee.review_count,
        review: newReview,
        message: 'Review submitted successfully!'
      });
    }

    const coffee = await Coffee.findById(coffee_id);
    if (!coffee) {
      return res.status(404).json({ error: 'Coffee not found' });
    }

    const newReview = new Review({
      coffee_id,
      user_name,
      rating: numericRating,
      comment
    });

    await newReview.save();

    // Re-fetch coffee to return updated rating and review count
    const updatedCoffee = await Coffee.findById(coffee_id);

    res.status(201).json({
      success: true,
      average_rating: updatedCoffee.average_rating,
      review_count: updatedCoffee.review_count,
      review: newReview,
      message: 'Review submitted successfully!'
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
