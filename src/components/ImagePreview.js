import React, { useState } from 'react';

const ImagePreview = ({ image, imageName }) => {
  const [rotation, setRotation] = useState(0);

  const rotateLeft = () => setRotation((r) => r - 90);
  const rotateRight = () => setRotation((r) => r + 90);
  const resetRotation = () => setRotation(0);

  return (
    <>
      <div className="image-controls">
        <button className="rotate-btn" onClick={rotateLeft} title="Rotate left 90°">
          ↺ Left
        </button>
        <button className="rotate-btn" onClick={resetRotation} title="Reset rotation">
          Reset
        </button>
        <button className="rotate-btn" onClick={rotateRight} title="Rotate right 90°">
          ↻ Right
        </button>
      </div>
      <div className="image-container">
        {image ? (
          <img
            src={image}
            alt={imageName}
            style={{ transform: `rotate(${rotation}deg)`, transition: 'transform 0.3s ease' }}
          />
        ) : (
          <div style={{ color: '#999' }}>No image loaded</div>
        )}
      </div>
      <div className="image-caption">{imageName}</div>
    </>
  );
};

export default ImagePreview;
