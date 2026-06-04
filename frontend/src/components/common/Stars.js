import React from 'react';

const Stars = ({ rating, max = 5, size = 14 }) => {
  return (
    <span className="stars">
      {Array.from({ length: max }, (_, i) => (
        <span
          key={i}
          className={`star ${i < Math.round(rating) ? 'filled' : ''}`}
          style={{ fontSize: size }}
        >
          ★
        </span>
      ))}
    </span>
  );
};

export default Stars;
