import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import type { DotLottie } from '@lottiefiles/dotlottie-react';
import { lazy, Suspense, useEffect, useState } from 'react';

const DotLottieReactLazy = lazy(() =>
  import('@lottiefiles/dotlottie-react').then((module) => ({
    default: module.DotLottieReact,
  }))
);

export const LottieLazyImage = ({
  src,
  setDotLottie,
  containerClassName,
  lottieImageClassName,
  skeletonClassName,
}: {
  src: string;
  setDotLottie?: (ref: DotLottie) => void;
  containerClassName?: string;
  lottieImageClassName?: string;
  skeletonClassName?: string;
}) => {
  const [instance, setInstance] = useState<DotLottie | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (!instance) return;

    const handleLoaded = () => setLoaded(true);

    // The animation can resolve before this listener attaches
    if (instance.isLoaded) handleLoaded();
    instance.addEventListener('load', handleLoaded);

    // Cleanup
    return () => {
      instance.removeEventListener('load', handleLoaded);
    };
  }, [instance]);

  const handleRef = (ref: DotLottie) => {
    setInstance(ref);
    setDotLottie?.(ref);
  };

  return (
    <div className={cn('relative mx-auto', containerClassName)}>
      {!loaded && (
        <Skeleton
          className={cn('absolute inset-0 h-full w-full', skeletonClassName)}
        />
      )}
      <Suspense fallback={null}>
        <DotLottieReactLazy
          src={src}
          loop
          autoplay
          dotLottieRefCallback={handleRef}
          className={cn(
            'h-full w-full transition-opacity duration-300',
            lottieImageClassName,
            loaded ? 'opacity-100' : 'opacity-0'
          )}
        />
      </Suspense>
    </div>
  );
};
