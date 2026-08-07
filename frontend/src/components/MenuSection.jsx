import React, { useState, useEffect } from 'react';
import MenuCard from './MenuCard';

export default function MenuSection({ coffees, loading, filters, setFilters, onViewDetails, showToast }) {
  const handleSearchChange = (e) => {
    setFilters(prev => ({ ...prev, search: e.target.value }));
  };

  const handleRoastChange = (roast) => {
    setFilters(prev => ({ ...prev, roast }));
  };

  const handleSortChange = (e) => {
    setFilters(prev => ({ ...prev, sort_by: e.target.value }));
  };

  return (
    <div>
      <header className="app-header">
        <div className="header-logo">
          <i className="fa-solid fa-mug-hot"></i>
          <h1>Sathyabama Cafe</h1>
        </div>
        <p className="header-subtitle">Pre-order premium campus blends, book tables, and skip the coffee queue.</p>
      </header>

      {/* Toolbar */}
      <section className="toolbar-section glass-panel" style={{ padding: '1rem', borderRadius: '16px', margin: '0 0 2rem 0' }}>
        <div className="search-container">
          <i className="fa-solid fa-magnifying-glass search-icon"></i>
          <input 
            type="text" 
            placeholder="Search by name or description..." 
            value={filters.search}
            onChange={handleSearchChange}
          />
        </div>

        <div className="filters-container">
          <div className="roast-filters">
            {['All', 'Light', 'Medium', 'Dark'].map((roast) => (
              <button 
                key={roast}
                className={`roast-btn ${filters.roast === roast ? 'active' : ''}`}
                onClick={() => handleRoastChange(roast)}
              >
                {roast === 'All' ? 'All Roasts' : roast}
              </button>
            ))}
          </div>

          <div className="sort-container">
            <label htmlFor="sort-select">Sort By</label>
            <div className="select-wrapper">
              <select id="sort-select" value={filters.sort_by} onChange={handleSortChange}>
                <option value="votes">Most Popular</option>
                <option value="rating">Highest Rated</option>
                <option value="name">Alphabetical</option>
              </select>
              <i className="fa-solid fa-chevron-down select-icon"></i>
            </div>
          </div>
        </div>
      </section>

      {/* Coffee Card Grid */}
      <section className="coffee-grid-section">
        {loading ? (
          <div className="loading-indicator">
            <div className="coffee-drip"></div>
            <p>Brewing menu list...</p>
          </div>
        ) : coffees.length > 0 ? (
          <div className="coffee-grid">
            {coffees.map((coffee) => (
              <MenuCard 
                key={coffee._id} 
                coffee={coffee} 
                onViewDetails={onViewDetails} 
                showToast={showToast}
              />
            ))}
          </div>
        ) : (
          <div className="no-results">
            <i className="fa-regular fa-face-frown-open"></i>
            <h3>No coffee blends match your criteria</h3>
            <p>Try adjusting your filters or search keywords.</p>
          </div>
        )}
      </section>
    </div>
  );
}
