import { useEffect, useRef, useState } from 'react';
import { PawPrint } from 'lucide-react';
import type { Rescue } from '@/data/rescues';
import { cn } from '@/lib/utils';

/**
 * The photo area of an animal. Shows the first photo, filling the box (cropped, never stretched).
 * Falls back to a paw icon when the animal has no photo or the photo can't be loaded.
 * Pass the box shape and border through className (for example 'aspect-[4/3] rounded-2xl').
 */
export function RescuePhoto({
  rescue,
  className,
  large = false,
}: {
  rescue: Rescue;
  className?: string;
  large?: boolean;
}) {
  const photo = rescue.photos[0];
  const imageRef = useRef<HTMLImageElement>(null);
  const [failed, setFailed] = useState(false);

  // A photo that failed while the page was still loading never reaches onError, so check once.
  useEffect(() => {
    const image = imageRef.current;
    if (image?.complete && image.naturalWidth === 0) setFailed(true);
  }, []);

  return (
    <div
      className={cn(
        'flex items-center justify-center overflow-hidden bg-surface-soft text-line-strong',
        className,
      )}
    >
      {photo && !failed ? (
        <img
          ref={imageRef}
          src={photo}
          alt={`Photo of ${rescue.name}`}
          loading='lazy'
          decoding='async'
          onError={() => setFailed(true)}
          className='size-full object-cover'
        />
      ) : (
        <PawPrint
          aria-label={`${rescue.name} photo placeholder`}
          className={large ? 'size-24' : 'size-[52px]'}
          strokeWidth={large ? 1 : 1.25}
        />
      )}
    </div>
  );
}
