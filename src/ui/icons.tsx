import type { SVGProps } from 'react';

// Stroke icons drawn for Grano. Decorative by default (aria-hidden): text carries the meaning.

type IconProps = SVGProps<SVGSVGElement>;

function Svg({ children, ...props }: IconProps) {
  return (
    <svg
      aria-hidden="true"
      width="1em"
      height="1em"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      {children}
    </svg>
  );
}

export const IconAlert = (p: IconProps) => (
  <Svg {...p}>
    <path d="M12 3 L22 20 H2 Z" />
    <path d="M12 10 V14 M12 17 V17.5" />
  </Svg>
);

export const IconClock = (p: IconProps) => (
  <Svg {...p}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7 V12 L15 14" />
  </Svg>
);

export const IconUndo = (p: IconProps) => (
  <Svg {...p}>
    <path d="M9 14 L4 9 L9 4" />
    <path d="M4 9 H14 a6 6 0 0 1 0 12 H11" />
  </Svg>
);

export const IconMore = (p: IconProps) => (
  <Svg {...p}>
    <circle cx="5" cy="12" r="1.2" fill="currentColor" />
    <circle cx="12" cy="12" r="1.2" fill="currentColor" />
    <circle cx="19" cy="12" r="1.2" fill="currentColor" />
  </Svg>
);

export const IconNote = (p: IconProps) => (
  <Svg {...p}>
    <path d="M5 4 H19 V15 L14 20 H5 Z" />
    <path d="M14 20 V15 H19 M8 9 H16 M8 12 H13" />
  </Svg>
);

export const IconSoldOut = (p: IconProps) => (
  <Svg {...p}>
    <circle cx="12" cy="12" r="9" />
    <path d="M6 18 L18 6" />
  </Svg>
);

export const IconCheck = (p: IconProps) => (
  <Svg {...p}>
    <path d="M5 12.5 L10 17 L19 7" />
  </Svg>
);

export const IconArrowRight = (p: IconProps) => (
  <Svg {...p}>
    <path d="M5 12 H19 M13 6 L19 12 L13 18" />
  </Svg>
);

export const IconScreen = (p: IconProps) => (
  <Svg {...p}>
    <rect x="3" y="4" width="18" height="13" rx="2" />
    <path d="M8 21 H16 M12 17 V21" />
  </Svg>
);

export const IconStore = (p: IconProps) => (
  <Svg {...p}>
    <path d="M4 10 V20 H20 V10" />
    <path d="M3 10 L5 4 H19 L21 10 Z" />
    <path d="M10 20 V14 H14 V20" />
  </Svg>
);

export const IconWifiOff = (p: IconProps) => (
  <Svg {...p}>
    <path d="M3 3 L21 21" />
    <path d="M8.5 16.5 a5 5 0 0 1 7 0 M5 12.5 a10 10 0 0 1 5-2.7 M14 9.9 a10 10 0 0 1 5 2.6" />
    <circle cx="12" cy="20" r="0.8" fill="currentColor" />
  </Svg>
);

export const IconClose = (p: IconProps) => (
  <Svg {...p}>
    <path d="M6 6 L18 18 M18 6 L6 18" />
  </Svg>
);
