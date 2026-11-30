import type { JSX } from 'react';
import styles from './Granito.module.css';

// Granito: a coffee bean, like the logo. Four moods, one every 10 g of protein (see
// GRANITO_LEVELS in domain/recommend.ts). Always decorative: the text next to him says it.

export type GranitoMood = 1 | 2 | 3 | 4;

interface GranitoProps {
  mood: GranitoMood;
  /** Rendered width in CSS (token or length). Height follows the 9:10 viewBox. */
  size?: string;
  className?: string;
}

function Bean() {
  return (
    <>
      <ellipse
        className={styles.body}
        cx="150"
        cy="210"
        rx="118"
        ry="150"
        transform="rotate(-8 150 210)"
      />
      <ellipse
        className={styles.shine}
        cx="96"
        cy="122"
        rx="20"
        ry="38"
        transform="rotate(-24 96 122)"
      />
      <path className={styles.crease} d="M154 296 C144 320 166 336 156 356" />
    </>
  );
}

function Headband() {
  return (
    <>
      <path
        className={styles.cream}
        d="M46 140 C108 114 192 106 256 122 L254 146 C190 130 110 138 50 164 Z"
      />
      <path className={styles.bandLine} d="M48 152 C110 126 190 118 255 134" />
    </>
  );
}

function Arms({ big }: { big: boolean }) {
  const w = big ? 17 : 14;
  const r = big ? 15 : 12;
  return (
    <g className={styles.arms}>
      <path className={styles.arm} strokeWidth={w} d="M40 236 Q-6 230 2 198 Q8 178 18 166" />
      <circle className={styles.ink} cx="2" cy="206" r={r} />
      <circle className={styles.ink} cx="18" cy="160" r={r + 1} />
      <path className={styles.arm} strokeWidth={w} d="M260 236 Q306 230 298 198 Q292 178 282 166" />
      <circle className={styles.ink} cx="298" cy="206" r={r} />
      <circle className={styles.ink} cx="282" cy="160" r={r + 1} />
    </g>
  );
}

const FACES: Record<GranitoMood, () => JSX.Element> = {
  1: () => (
    <>
      <Bean />
      <path className={styles.crease} d="M150 62 C162 86 140 104 152 126" />
      <path className={styles.line} d="M106 200 q16 12 32 0" />
      <path className={styles.line} d="M164 196 q16 12 32 0" />
      <path className={styles.line} strokeWidth={6} d="M140 244 q12 8 24 0" />
      <g className={styles.zz}>
        <text x="234" y="72" fontSize="34">
          z
        </text>
        <text x="262" y="42" fontSize="24">
          z
        </text>
      </g>
    </>
  ),
  2: () => (
    <>
      <Bean />
      <path className={styles.crease} d="M150 62 C162 86 140 104 152 126" />
      <circle className={styles.cream} cx="122" cy="198" r="17" />
      <circle className={styles.ink} cx="125" cy="200" r="7.5" />
      <circle className={styles.cream} cx="182" cy="194" r="17" />
      <circle className={styles.ink} cx="185" cy="196" r="7.5" />
      <path className={styles.line} d="M124 238 q28 24 56 0" />
      <ellipse className={styles.blush} cx="96" cy="230" rx="10" ry="7" />
      <ellipse className={styles.blush} cx="208" cy="226" rx="10" ry="7" />
    </>
  ),
  3: () => (
    <>
      <Arms big={false} />
      <Bean />
      <Headband />
      <path className={styles.brow} d="M100 174 l36 10" />
      <path className={styles.brow} d="M204 168 l-36 12" />
      <circle className={styles.cream} cx="122" cy="202" r="16" />
      <circle className={styles.ink} cx="124" cy="198" r="7" />
      <circle className={styles.cream} cx="182" cy="198" r="16" />
      <circle className={styles.ink} cx="184" cy="194" r="7" />
      <path className={styles.cream} d="M116 236 Q152 278 188 232 Z" />
      <path className={styles.teeth} d="M122 242 L184 238" />
    </>
  ),
  4: () => (
    <>
      <path
        className={styles.motion}
        d="M-10 118 l-14 -6 M-12 146 l-16 0 M312 114 l14 -6 M314 142 l16 0"
      />
      <g className={styles.steam}>
        <circle cx="120" cy="40" r="10" />
        <circle cx="150" cy="24" r="13" />
        <circle cx="184" cy="40" r="9" />
      </g>
      <Arms big />
      <Bean />
      <Headband />
      <path className={styles.brow} strokeWidth={9} d="M90 162 l46 22" />
      <path className={styles.brow} strokeWidth={9} d="M214 158 l-44 24" />
      <circle className={styles.cream} cx="118" cy="206" r="23" />
      <circle className={styles.ink} cx="126" cy="200" r="5" />
      <circle className={styles.cream} cx="186" cy="206" r="15" />
      <circle className={styles.ink} cx="181" cy="211" r="6" />
      <ellipse className={styles.ink} cx="152" cy="262" rx="32" ry="26" />
      <path className={styles.cream} d="M126 248 h52 v8 h-52 z" />
      <ellipse className={styles.tongue} cx="152" cy="276" rx="15" ry="7" />
      <g className={styles.sweat}>
        <path d="M58 88 C50 100 50 108 58 110 C66 108 66 100 58 88 Z" />
        <path d="M246 70 C238 82 238 90 246 92 C254 90 254 82 246 70 Z" />
        <path d="M262 262 C254 274 254 282 262 284 C270 282 270 274 262 262 Z" />
      </g>
    </>
  ),
};

export function Granito({ mood, size = '96px', className }: GranitoProps) {
  const Face = FACES[mood];
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 360 400"
      className={[styles.granito, className].filter(Boolean).join(' ')}
      data-mood={mood}
      style={{ width: size }}
    >
      <g transform="translate(30 10)">
        <Face />
      </g>
    </svg>
  );
}
