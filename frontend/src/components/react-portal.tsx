import {
  type FC,
  type ReactNode,
  type ReactPortal,
  useEffect,
  useRef,
} from 'react';
import { createPortal } from 'react-dom';

type PortalProps = {
  children: ReactNode;
  wrapperId?: string;
};

export const Portal: FC<PortalProps> = ({
  children,
  wrapperId = 'portal-root',
}): ReactPortal | null => {
  const createdRef = useRef(false);

  useEffect(() => {
    if (typeof document === 'undefined') return;

    let element = document.getElementById(wrapperId);

    if (!element) {
      element = document.createElement('div');
      element.id = wrapperId;
      document.body.appendChild(element);
      createdRef.current = true;
    }

    return () => {
      if (createdRef.current && element?.parentNode) {
        element.parentNode.removeChild(element);
      }
    };
  }, [wrapperId]);

  if (typeof document === 'undefined') return null;

  const element = document.getElementById(wrapperId);
  if (!element) return null;

  return createPortal(children, element);
};
