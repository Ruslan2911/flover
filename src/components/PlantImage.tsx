import {Leaf} from 'lucide-react';
import React, {useEffect, useState} from 'react';

interface PlantImageProps {
  src: string;
  alt: string;
  className?: string;
}

export const PlantImage: React.FC<PlantImageProps> = ({src, alt, className = ''}) => {
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
  }, [src]);

  if (!src || hasError) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-[#EEF1EB] text-[#4E6457] ${className}`}
      >
        <Leaf className="h-7 w-7 opacity-65" strokeWidth={1.6} />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={`object-cover bg-[#EEF1EB] ${className}`}
    />
  );
};
