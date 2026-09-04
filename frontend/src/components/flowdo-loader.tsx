import { cn } from '@/lib/utils';

// FLOWDO drawn as letter outlines rather than <text>, because the write-on
// effect animates stroke-dashoffset, which only applies to a real path. Authored
// on a 36-unit cap height so the SVG renders 1:1 at the 36px it is used at.
const LETTERS = [
  { x: 0, d: 'M0 0 H20 V5 H5 V15.5 H17 V20.5 H5 V36 H0 Z' },
  { x: 26, d: 'M0 0 H5 V31 H19 V36 H0 Z' },
  {
    x: 51,
    d: 'M0 18 A13 18 0 0 1 26 18 A13 18 0 0 1 0 18 Z M5 18 A8 13 0 0 0 21 18 A8 13 0 0 0 5 18 Z',
  },
  {
    x: 83,
    d: 'M0 0 H6 L11.5 24 L14.5 12 L19.5 12 L22.5 24 L28 0 H34 L26 36 H20 L17 22 L14 36 H8 Z',
  },
  {
    x: 123,
    d: 'M0 0 H12 A13 18 0 0 1 12 36 H0 Z M5 5 H12 A8 13 0 0 1 12 31 H5 Z',
  },
  {
    x: 154,
    d: 'M0 18 A13 18 0 0 1 26 18 A13 18 0 0 1 0 18 Z M5 18 A8 13 0 0 0 21 18 A8 13 0 0 0 5 18 Z',
  },
];

// The draw itself lives in `.flowdo-letter` in index.css (2.2s cycle); only the
// per-letter offset is set here, so the letters write on in sequence.
const STAGGER = 0.1;

type FlowdoLoaderProps = {
  className?: string;
  label?: string;
};

const FlowdoLoader = ({ className, label = 'Loading…' }: FlowdoLoaderProps) => (
  <div
    role="status"
    aria-live="polite"
    className={cn(
      'flowdo-loader flex h-full w-full items-center justify-center py-10',
      className
    )}
  >
    <svg
      width={180}
      height={36}
      viewBox="0 0 180 36"
      fill="none"
      aria-hidden="true"
      className="text-primary overflow-visible"
    >
      {LETTERS.map((letter, i) => (
        <g key={letter.x} transform={`translate(${letter.x},0)`}>
          <path
            className="flowdo-letter"
            style={{ animationDelay: `${i * STAGGER}s` }}
            d={letter.d}
            // Normalises this outline's length to 1 so one dashoffset keyframe
            // draws every letter at the same rate regardless of its perimeter.
            pathLength={1}
            fill="currentColor"
            fillRule="evenodd"
            stroke="currentColor"
            strokeWidth={1}
          />
        </g>
      ))}
    </svg>
    <span className="sr-only">{label}</span>
  </div>
);

export default FlowdoLoader;
