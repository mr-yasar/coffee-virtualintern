import React, { useState } from 'react';

export default function FeedbackForm({ showToast }) {
  const [customerName, setCustomerName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submittingFeedback, setSubmittingFeedback] = useState(false);

  const handleFeedbackSubmit = async (e) => {
    e.preventDefault();

    if (!customerName.trim() || !email.trim() || !subject.trim() || !message.trim()) {
      return showToast('Please fill in all feedback fields', true);
    }

    setSubmittingFeedback(true);
    try {
      const res = await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customer_name: customerName,
          email,
          subject,
          message
        })
      });
      const data = await res.json();

      if (res.ok) {
        showToast('Feedback submitted successfully!');
        setCustomerName('');
        setEmail('');
        setSubject('');
        setMessage('');
      } else {
        showToast(data.error || 'Failed to submit feedback', true);
      }
    } catch (err) {
      console.error('Error submitting feedback:', err);
      showToast('Connection error, try again later', true);
    } finally {
      setSubmittingFeedback(false);
    }
  };

  return (
    <div className="tracker-card glass-panel" style={{ maxWidth: '600px' }}>
      <div className="tracker-header">
        <h2 style={{ color: 'var(--primary)' }}>Contact & Feedback</h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
          Have suggestions for Sathyabama Cafe? Send us your thoughts or ask a question directly to our team.
        </p>
      </div>

      <form onSubmit={handleFeedbackSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
        <div className="form-group" style={{ marginBottom: 0 }}>
          <label htmlFor="feed-name">Your Name *</label>
          <input 
            type="text" 
            id="feed-name" 
            value={customerName} 
            onChange={(e) => setCustomerName(e.target.value)} 
            placeholder="e.g. John Watson" 
            required 
          />
        </div>

        <div className="form-group" style={{ marginBottom: 0 }}>
          <label htmlFor="feed-email">Your Email Address *</label>
          <input 
            type="email" 
            id="feed-email" 
            value={email} 
            onChange={(e) => setEmail(e.target.value)} 
            placeholder="e.g. watson@campus.edu" 
            required 
          />
        </div>

        <div className="form-group" style={{ marginBottom: 0 }}>
          <label htmlFor="feed-subject">Subject *</label>
          <input 
            type="text" 
            id="feed-subject" 
            value={subject} 
            onChange={(e) => setSubject(e.target.value)} 
            placeholder="e.g., Quality of espresso beans, reservation question..." 
            required 
          />
        </div>

        <div className="form-group" style={{ marginBottom: 0 }}>
          <label htmlFor="feed-msg">Your Message *</label>
          <textarea 
            id="feed-msg" 
            rows="4" 
            value={message} 
            onChange={(e) => setMessage(e.target.value)} 
            placeholder="Tell us what you think..." 
            required 
          ></textarea>
        </div>

        <button 
          type="submit" 
          className="btn btn-primary btn-full" 
          disabled={submittingFeedback}
          style={{ marginTop: '10px' }}
        >
          {submittingFeedback ? 'Sending Feedback...' : 'Send Message'}
        </button>
      </form>
    </div>
  );
}
