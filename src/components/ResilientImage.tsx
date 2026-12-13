import { useState, useEffect } from 'react';
import { Sun } from 'lucide-react';

interface ResilientImageProps {
  src: string;
  fallbackSrc?: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}

export function ResilientImage({
  src,
  fallbackSrc,
  alt,
  className = '',
  fallbackTitle,
}: ResilientImageProps) {
  const [stage, setStage] = useState<'primary' | 'fallback' | 'empty'>('primary');

  useEffect(() => {
    setStage('primary');
  }, [src, fallbackSrc]);

  const activeSrc =
    stage === 'primary'
      ? src
      : stage === 'fallback' && fallbackSrc && fallbackSrc !== src
        ? fallbackSrc
        : '';

  if (!activeSrc || stage === 'empty') {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-slate-100 via-slate-200 to-slate-100 text-slate-500 p-6 ${className}`}
      >
        <Sun className="w-8 h-8 text-amber-600 mb-2" strokeWidth={1.5} />
        <span className="text-xs font-medium text-slate-600 text-center max-w-[200px]">
          {fallbackTitle || alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={activeSrc}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => {
        if (stage === 'primary' && fallbackSrc && fallbackSrc !== src) {
          setStage('fallback');
        } else {
          setStage('empty');
        }
      }}
      className={className}
    />
  );
}
