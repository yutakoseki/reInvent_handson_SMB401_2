'use client';

import { useState, useEffect } from 'react';

const FALLBACK_IMAGE = '/3000/placeholder-image.jpg'; // Create this in your public folder

export default function ProxyImage({ src, alt, height = 400, layout = 'vertical', ...props }) {
  const [imageSrc, setImageSrc] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    // Check if the source is from Instagram
    setImageSrc(`/3000/${src}` || FALLBACK_IMAGE);
  }, [src]);

  // Calculate aspect ratio based on layout
  const getAspectRatio = (ratioLayout = layout) => {
    switch (ratioLayout) {
      case 'vertical':
        return 4/5; // Instagram vertical posts (4:5)
      case 'square':
        return 1; // Square (1:1)
      case 'horizontal':
        return 16/9; // Landscape (16:9)
      default:
        return 4/5;
    }
  };

  return (
    <div className="relative" style={{ height }}>
      {imageSrc && (
        <img
          src={error ? FALLBACK_IMAGE : imageSrc}
          alt={alt || "Image"}
          height={height}
          // width='100%'
          onError={() => {
            console.log('Image failed to load:', imageSrc);
            setError(true);
            setIsLoading(false);
          }}
          onLoad={() => {
            setIsLoading(false);
          }}
          style={{ 
            objectFit: 'cover',
            opacity: isLoading ? 0.5 : 1,
            transition: 'opacity 0.3s ease',
            aspectRatio: getAspectRatio('vertical'),
            display: 'block',
            margin: '0 auto'
          }}
          {...props}
        />
      )}
      {isLoading && (
        <div className="absolute inset-0 flex items-center justify-center bg-gray-100">
          <div className="animate-pulse">Loading...</div>
        </div>
      )}
    </div>
  );
}