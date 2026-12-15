import { useState } from 'react';
import { Film } from 'lucide-react';

const MediaImage = ({ src, alt, className = '', fallbackTitle = '' }) => {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-zinc-800 via-zinc-900 to-black text-zinc-400 p-4 text-center ${className}`}
      >
        <Film className="w-8 h-8 mb-2 text-stream-accent opacity-80" />
        <span className="text-xs font-semibold line-clamp-2 text-zinc-300">
          {fallbackTitle || alt || 'Streamify'}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setFailed(true)}
      className={className}
    />
  );
};

export default MediaImage;
