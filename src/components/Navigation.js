import React from 'react';

const Navigation = ({ currentIndex, totalDocuments, imageName, documents, onPrevious, onNext, onJump, user, onLogout }) => {
  return (
    <div className="navbar">
      <button
        className="nav-button"
        onClick={onPrevious}
        disabled={currentIndex === 0}
      >
        ◀ Prev
      </button>

      <select
        className="nav-select"
        value={currentIndex}
        onChange={(e) => onJump(parseInt(e.target.value))}
      >
        {Array.from({ length: totalDocuments }, (_, i) => (
          <option key={i} value={i}>
            {i + 1}/{totalDocuments} - {documents?.[i]?.imageName || ''}
          </option>
        ))}
      </select>

      <button
        className="nav-button"
        onClick={onNext}
        disabled={currentIndex === totalDocuments - 1}
      >
        Next ▶
      </button>

      <div className="nav-counter">
        {currentIndex + 1} / {totalDocuments}
      </div>

      {user && (
        <div className="nav-user-section">
          <span className="nav-username">{user}</span>
          <button className="nav-logout-button" onClick={onLogout}>Logout</button>
        </div>
      )}
    </div>
  );
};

export default Navigation;
