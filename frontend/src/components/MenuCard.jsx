import React from 'react';
import { useCart } from '../context/CartContext';

export default function MenuCard({ coffee, onViewDetails, showToast }) {
  const { addToCart } = useCart();

  const handleAddToCart = (e) => {
    e.stopPropagation();
    addToCart(coffee);
    showToast(`Added "${coffee.name}" to order!`);
  };

  return (
    <div className="coffee-card glass-panel" onClick={() => onViewDetails(coffee)}>
      <div className="card-image-wrapper">
        <img src={coffee.image_url} alt={coffee.name} loading="lazy" />
        <span className="roast-badge">{coffee.roast}</span>
        {!coffee.available && (
          <span 
            className="roast-badge" 
            style={{ 
              right: 'auto', 
              left: '15px', 
              borderColor: '#ef4444', 
              color: '#ef4444',
              background: 'rgba(16, 13, 10, 0.9)'
            }}
          >
            Out of Stock
          </span>
        )}
      </div>

      <div className="card-content">
        <div className="card-header-row">
          <h3 className="coffee-name">{coffee.name}</h3>
          <span className="coffee-price">${coffee.price.toFixed(2)}</span>
        </div>
        <p className="coffee-desc">{coffee.description}</p>

        <div className="card-footer">
          <div className="rating-info" title={`${coffee.average_rating} average rating`}>
            <i className="fa-solid fa-star star-filled"></i>
            <span style={{ fontWeight: 600 }}>{coffee.average_rating.toFixed(1)}</span>
            <span style={{ color: 'var(--text-muted)' }}>({coffee.review_count})</span>
          </div>

          <div className="vote-count" title={`${coffee.votes} popularity votes`}>
            <i className="fa-solid fa-heart"></i>
            <span>{coffee.votes}</span>
          </div>
        </div>

        <div className="card-actions" onClick={(e) => e.stopPropagation()}>
          <button 
            className="btn btn-secondary btn-sm" 
            onClick={() => onViewDetails(coffee)}
            style={{ flex: 1 }}
          >
            Details
          </button>
          <button 
            className="btn btn-primary btn-sm" 
            onClick={handleAddToCart}
            disabled={!coffee.available}
            style={{ flex: 1 }}
          >
            <i className="fa-solid fa-cart-plus"></i> Add
          </button>
        </div>
      </div>
    </div>
  );
}
