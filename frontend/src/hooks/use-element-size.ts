import { useCallback, useRef, useState } from "react";

/**
 * An element's content box, measured and kept current.
 *
 * For layout a component has to compute rather than declare: radii that depend
 * on the shape being drawn, or a track width that has to divide by a count only
 * known at runtime. CSS can express neither, and a viewport breakpoint is the
 * wrong axis — what matters is the width of the box the component was given,
 * which on a dashboard grid is not a fixed fraction of the window.
 *
 * The ref is a callback rather than an object ref so it survives the element
 * being swapped out: a component that renders a bar chart in one state and a
 * line chart in another mounts a different node each time, and an effect keyed
 * on `[]` would observe whichever one happened to exist on the first render and
 * then go quiet.
 */
export const useElementSize = <T extends HTMLElement = HTMLDivElement>() => {
  const [size, setSize] = useState({ width: 0, height: 0 });
  const observer = useRef<ResizeObserver | null>(null);

  const ref = useCallback((element: T | null) => {
    observer.current?.disconnect();
    if (!element) return;

    observer.current = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      setSize((previous) =>
        previous.width === width && previous.height === height
          ? previous
          : { width, height },
      );
    });
    observer.current.observe(element);
  }, []);

  return [ref, size] as const;
};
