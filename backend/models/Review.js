import mongoose from 'mongoose';

const reviewSchema = new mongoose.Schema({
  coffee_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Coffee',
    required: true
  },
  user_name: {
    type: String,
    required: [true, 'Please add your name'],
    trim: true
  },
  rating: {
    type: Number,
    required: [true, 'Please select a rating'],
    min: 1,
    max: 5
  },
  comment: {
    type: String,
    trim: true
  }
}, {
  timestamps: true
});

// Calculate average rating and review count when a review is added
reviewSchema.post('save', async function() {
  await this.constructor.calculateAverageRating(this.coffee_id);
});

reviewSchema.post('remove', async function() {
  await this.constructor.calculateAverageRating(this.coffee_id);
});

reviewSchema.statics.calculateAverageRating = async function(coffeeId) {
  const stats = await this.aggregate([
    { $match: { coffee_id: coffeeId } },
    {
      $group: {
        _id: '$coffee_id',
        averageRating: { $avg: '$rating' },
        reviewCount: { $sum: 1 }
      }
    }
  ]);

  try {
    if (stats.length > 0) {
      await this.model('Coffee').findByIdAndUpdate(coffeeId, {
        average_rating: Math.round(stats[0].averageRating * 10) / 10,
        review_count: stats[0].reviewCount
      });
    } else {
      await this.model('Coffee').findByIdAndUpdate(coffeeId, {
        average_rating: 0,
        review_count: 0
      });
    }
  } catch (err) {
    console.error(err);
  }
};

const Review = mongoose.model('Review', reviewSchema);
export default Review;
