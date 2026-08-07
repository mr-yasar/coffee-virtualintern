import React, { useState, useEffect } from 'react';

export default function CoffeeModal({ coffee, onClose, onVote, showToast }) {
  const [reviews, setReviews] = useState([]);
  const [reviewsLoading, setReviewsLoading] = useState(true);
  const [votesCount, setVotesCount] = useState(coffee.votes);
  
  // Form State
  const [userName, setUserName] = useState('');
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  // Fetch reviews for this coffee
  useEffect(() => {
    fetchReviews();
  }, [coffee._id]);

  const fetchReviews = async () => {
    setReviewsLoading(true);
    try {
      const res = await fetch(`/api/coffees/${coffee._id}/reviews`);
      const data = await res.json();
      if (res.ok) {
        setReviews(data.reviews || []);
      }
    } catch (err) {
      console.error('Error fetching reviews:', err);
    } finally {
      setReviewsLoading(false);
    }
  };

  const handleVote = async () => {
    try {
      const res = await fetch(`/api/coffees/${coffee._id}/vote`, { method: 'POST' });
      const data = await res.json();
      if (res.ok) {
        setVotesCount(data.votes);
        onVote(coffee._id, data.votes);
        showToast(data.message || 'Voted successfully!');
      }
    } catch (err) {
      console.error('Error voting:', err);
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!userName.trim()) return showToast('Please enter your name', true);
    if (rating === 0) return showToast('Please choose a star rating', true);

    setSubmittingReview(true);
    try {
      const res = await fetch(`/api/coffees/${coffee._id}/rate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user_name: userName, rating, comment })
      });
      const data = await res.json();
      if (res.ok) {
        showToast('Review submitted successfully!');
        setUserName('');
        setRating(0);
        setComment('');
        // Re-fetch reviews to display the new one
        fetchReviews();
        // Notify parent to refresh coffee ratings
        onVote(coffee._id, votesCount, data.average_rating, data.review_count);
      } else {
        showToast(data.error || 'Failed to submit review', true);
      }
    } catch (err) {
      console.error('Error submitting review:', err);
      showToast('Connection error, try again later', true);
    } finally {
      setSubmittingReview(false);
    }
  };

  const renderStars = (count) => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      if (i <= count) {
        stars.push(<i key={i} className="fa-solid fa-star star-filled"></i>);
      } else {
        stars.push(<i key={i} className="fa-regular fa-star"></i>);
      }
    }
    return stars;
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card glass-panel modal-lg" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{coffee.name} Details</h2>
          <button className="close-modal-btn" onClick={onClose}>
            <i className="fa-solid fa-xmark"></i>
          </button>
        </div>
        
        <div className="modal-body detail-layout">
          {/* Left Column: Details & stats */}
          <div className="detail-info-column">
            <div className="detail-image-container">
              <img src={coffee.image_url} alt={coffee.name} />
              <span className="roast-badge">{coffee.roast}</span>
            </div>
            
            <div className="detail-text">
              <p className="detail-description">{coffee.description}</p>
            </div>
            
            <div className="detail-stats-card glass-panel">
              <div className="stat-box">
                <span className="stat-number">{coffee.average_rating.toFixed(1)}</span>
                <div className="stat-stars">
                  {renderStars(Math.round(coffee.average_rating))}
                </div>
                <span className="stat-label">{coffee.review_count} ratings</span>
              </div>
              
              <div className="stat-divider"></div>
              
              <div className="stat-box">
                <span className="stat-number">{votesCount}</span>
                <span className="stat-label" style={{ marginBottom: '8px' }}>Popularity Votes</span>
                <button className="btn btn-primary btn-sm" onClick={handleVote} style={{ padding: '0.4rem 1rem' }}>
                  <i className="fa-solid fa-heart" style={{ color: '#ef4444' }}></i> Vote
                </button>
              </div>
            </div>
          </div>
          
          {/* Right Column: Reviews */}
          <div className="detail-reviews-column">
            <h3>Customer Ratings</h3>
            
            {/* Scrollable list */}
            <div className="reviews-list-container">
              {reviewsLoading ? (
                <div style={{ textAlign: 'center', padding: '1.5rem', color: 'var(--text-muted)' }}>
                  <i className="fa-solid fa-circle-notch fa-spin"></i> Loading feedback...
                </div>
              ) : reviews.length > 0 ? (
                reviews.map((rev) => (
                  <div className="review-item" key={rev._id}>
                    <div className="review-header">
                      <span className="reviewer-name">{rev.user_name}</span>
                      <span className="review-stars">{renderStars(rev.rating)}</span>
                    </div>
                    {rev.comment && <p className="review-comment">{rev.comment}</p>}
                    <div className="review-date">
                      {new Date(rev.createdAt).toLocaleDateString(undefined, { dateStyle: 'short' })}
                    </div>
                  </div>
                ))
              ) : (
                <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                  No reviews yet. Be the first to share your thoughts!
                </div>
              )}
            </div>
            
            {/* Write a review form */}
            <form onSubmit={handleReviewSubmit} className="add-review-form glass-panel" style={{ padding: '1rem', marginTop: 'auto', border: '1px solid rgba(255,255,255,0.06)' }}>
              <h4 style={{ marginBottom: '10px', fontSize: '1rem', fontFamily: 'var(--font-display)', color: 'var(--primary)' }}>
                Leave a Review
              </h4>
              
              <div className="form-row" style={{ marginBottom: '8px' }}>
                <div className="form-group" style={{ flex: 1.5, marginBottom: 0 }}>
                  <label htmlFor="rev-name" style={{ fontSize: '0.75rem', marginBottom: '3px' }}>Your Name *</label>
                  <input 
                    type="text" 
                    id="rev-name" 
                    value={userName} 
                    onChange={(e) => setUserName(e.target.value)}
                    placeholder="John Doe" 
                    required 
                    style={{ padding: '0.5rem' }}
                  />
                </div>
                
                <div className="form-group" style={{ flex: 1, marginBottom: 0 }}>
                  <label style={{ fontSize: '0.75rem', marginBottom: '3px' }}>Rating *</label>
                  <div className="star-rating-selector" style={{ gap: '4px', fontSize: '1rem' }}>
                    {[1, 2, 3, 4, 5].map((star) => (
                      <span 
                        key={star} 
                        className={`star-select ${(hoverRating || rating) >= star ? 'selected' : ''}`}
                        onClick={() => setRating(star)}
                        onMouseEnter={() => setHoverRating(star)}
                        onMouseLeave={() => setHoverRating(0)}
                      >
                        <i className={`fa-${(hoverRating || rating) >= star ? 'solid' : 'regular'} fa-star`}></i>
                      </span>
                    ))}
                  </div>
                </div>
              </div>
              
              <div className="form-group" style={{ marginBottom: '10px' }}>
                <label htmlFor="rev-comment" style={{ fontSize: '0.75rem', marginBottom: '3px' }}>Your Comment</label>
                <textarea 
                  id="rev-comment" 
                  rows="2" 
                  value={comment} 
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Share flavor notes, steam heat, or crema smoothness..." 
                  style={{ padding: '0.5rem', fontSize: '0.85rem' }}
                ></textarea>
              </div>
              
              <button 
                type="submit" 
                className="btn btn-primary btn-full btn-sm" 
                disabled={submittingReview}
              >
                {submittingReview ? 'Submitting...' : 'Submit Rating'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
