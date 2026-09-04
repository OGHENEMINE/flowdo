import { Button } from './ui/button';
import { LottieLazyImage } from '@/utils/lazy-load-dotlottie';
import type { DotLottie } from '@lottiefiles/dotlottie-react';
import { type FC, type ReactNode, useEffect, useState } from 'react';

type EmptyComponentProps = {
  title?: ReactNode;
  subtitle?: ReactNode;
  icon?: ReactNode;
  buttonLabel?: string;
  onButtonClick?: VoidFunction;
  buttonClassName?: string;
  src?: string;
  showButton?: boolean;
};

const EmptyState: FC<EmptyComponentProps> = ({
  title = 'No item found',
  subtitle = 'There is currently no data to display.',
  icon,
  buttonLabel = 'Refresh',
  onButtonClick,
  buttonClassName = 'mt-2',
  src = 'https://lottie.host/654048fa-de81-4cba-992b-c62459fa1449/pFfE0waTtx.lottie',
  showButton = !!onButtonClick,
}) => {
  const [dotLottie, setDotLottie] = useState<DotLottie | null>(null);

  useEffect(() => {
    if (!dotLottie) return;

    const handleComplete = () => {
      const currentMode = dotLottie.mode;
      // Toggle between forward and reverse modes to create ping-pong effect
      dotLottie.setMode(currentMode === 'forward' ? 'reverse' : 'forward');
      dotLottie.play();
    };

    // Add event listener for complete event
    dotLottie.addEventListener('complete', handleComplete);

    // Cleanup
    return () => {
      dotLottie.removeEventListener('complete', handleComplete);
    };
  }, [dotLottie]);

  return (
    <div className="flex h-full w-full flex-col items-center justify-center">
      {src && (
        <LottieLazyImage
          src={src}
          setDotLottie={setDotLottie}
          containerClassName=" h-[300px] w-[300px]"
        />
      )}
      {icon}
      <div className="flex flex-col items-center justify-center gap-1">
        <p className="text-foreground text-center text-lg font-semibold">
          {title}
        </p>
        <p className="text-center text-xs text-gray-500">{subtitle}</p>
        {showButton && (
          <Button onClick={onButtonClick} className={buttonClassName}>
            {buttonLabel}
          </Button>
        )}
      </div>
    </div>
  );
};

export default EmptyState;
