import type { ReactNode } from 'react';
import type { Training } from '../../domain/recommend';
import styles from './TrainingArt.module.css';

// Granito doing each training: you recognize the card by the scene, not by an abstract icon.
// Same language as the mascot and the product drawings. Decorative: the label says it.

/** A barbell centered at (cx, y): ink bar, two plates per side. */
function Barbell({ cx, y, half }: { cx: number; y: number; half: number }) {
  return (
    <g>
      <path className={styles.bar} d={`M${cx - half} ${y} H${cx + half}`} />
      <rect className={styles.plate} x={cx - half - 2} y={y - 14} width="9" height="28" rx="2" />
      <rect
        className={styles.plateSmall}
        x={cx - half + 7}
        y={y - 9}
        width="6"
        height="18"
        rx="2"
      />
      <rect className={styles.plate} x={cx + half - 7} y={y - 14} width="9" height="28" rx="2" />
      <rect
        className={styles.plateSmall}
        x={cx + half - 13}
        y={y - 9}
        width="6"
        height="18"
        rx="2"
      />
    </g>
  );
}

function Dumbbell({ cx, cy }: { cx: number; cy: number }) {
  return (
    <g>
      <path className={styles.barThin} d={`M${cx - 9} ${cy} H${cx + 9}`} />
      <rect className={styles.plate} x={cx - 14} y={cy - 8} width="6" height="16" rx="2" />
      <rect className={styles.plate} x={cx + 8} y={cy - 8} width="6" height="16" rx="2" />
    </g>
  );
}

/** Granito's bean: body and shine (no crease at this size: it would read as a mouth). */
function Bean({
  cx,
  cy,
  rx = 24,
  ry = 29,
  tilt = -8,
}: {
  cx: number;
  cy: number;
  rx?: number;
  ry?: number;
  tilt?: number;
}) {
  return (
    <g transform={`rotate(${tilt} ${cx} ${cy})`}>
      <ellipse className={styles.body} cx={cx} cy={cy} rx={rx} ry={ry} />
      <ellipse
        className={styles.shine}
        cx={cx - rx * 0.45}
        cy={cy - ry * 0.45}
        rx={rx * 0.17}
        ry={ry * 0.27}
      />
    </g>
  );
}

/** Two round eyes looking in a direction (dx, dy), like Granito "despierto". */
function Eyes({
  x,
  y,
  gap = 15,
  dx = 0,
  dy = 0,
  r = 5,
}: {
  x: number;
  y: number;
  gap?: number;
  dx?: number;
  dy?: number;
  r?: number;
}) {
  return (
    <g>
      <circle className={styles.cream} cx={x} cy={y} r={r} />
      <circle className={styles.ink} cx={x + dx} cy={y + dy} r={r * 0.45} />
      <circle className={styles.cream} cx={x + gap} cy={y - 1} r={r} />
      <circle className={styles.ink} cx={x + gap + dx} cy={y - 1 + dy} r={r * 0.45} />
    </g>
  );
}

const SCENES: Record<Training, ReactNode> = {
  // Back squat: bar on the shoulders, knees out, determined brows.
  pierna: (
    <>
      <path className={styles.limb} d="M68 88 L54 98 L60 108 M92 88 L106 98 L100 108" />
      <ellipse className={styles.ink} cx="58" cy="108" rx="7" ry="3.5" />
      <ellipse className={styles.ink} cx="102" cy="108" rx="7" ry="3.5" />
      <Bean cx={80} cy={68} ry={26} />
      <Barbell cx={80} y={44} half={56} />
      <path className={styles.limb} d="M58 62 L50 46 M102 62 L110 46" />
      <circle className={styles.ink} cx="50" cy="44" r="4.5" />
      <circle className={styles.ink} cx="110" cy="44" r="4.5" />
      <path className={styles.brow} d="M68 60 l9 3 M93 58 l-9 3" />
      <Eyes x={72} y={68} r={4.5} gap={14} />
      <rect className={styles.cream} x="73" y="79" width="14" height="5" rx="2" />
      <path className={styles.effort} d="M40 70 l-8 -2 M41 80 l-9 1 M120 70 l8 -2 M119 80 l9 1" />
    </>
  ),
  // Bench press: lying on the bench, bar straight up over the chest.
  torso: (
    <>
      <path className={styles.limb} d="M46 92 V108 M114 92 V108" />
      <rect className={styles.bench} x="30" y="84" width="100" height="9" rx="3" />
      <ellipse className={styles.body} cx="78" cy="74" rx="34" ry="17" />
      <ellipse className={styles.shine} cx="60" cy="66" rx="8" ry="3" />
      <path className={styles.limb} d="M108 80 L120 96 L120 108" />
      <ellipse className={styles.ink} cx="124" cy="108" rx="7" ry="3.5" />
      <path className={styles.limb} d="M66 66 L62 40 M90 64 L94 40" />
      <circle className={styles.ink} cx="62" cy="38" r="4.5" />
      <circle className={styles.ink} cx="94" cy="38" r="4.5" />
      <Barbell cx={78} y={36} half={52} />
      <Eyes x={60} y={74} r={4} gap={12} dy={-1.5} />
      <ellipse className={styles.ink} cx="66" cy="83" rx="4" ry="2.5" />
    </>
  ),
  // Curls: headband, both dumbbells up, biceps showing.
  brazos: (
    <>
      <path className={styles.limb} d="M72 94 L70 108 M88 94 L90 108" />
      <ellipse className={styles.ink} cx="68" cy="108" rx="7" ry="3.5" />
      <ellipse className={styles.ink} cx="92" cy="108" rx="7" ry="3.5" />
      <path className={styles.arm} d="M58 70 Q40 68 42 50 M102 70 Q120 68 118 50" />
      <circle className={styles.ink} cx="45" cy="62" r="6" />
      <circle className={styles.ink} cx="115" cy="62" r="6" />
      <Dumbbell cx={42} cy={44} />
      <Dumbbell cx={118} cy={44} />
      <Bean cx={80} cy={68} />
      <path className={styles.cream} d="M58 54 C70 48 90 46 102 50 L101 57 C89 53 70 55 59 61 Z" />
      <Eyes x={73} y={68} r={4.5} gap={14} />
      <path className={styles.smile} d="M74 80 q7 6 14 0" />
    </>
  ),
  // Running: leaning forward, long stride, motion lines and a drop of sweat.
  cardio: (
    <>
      <path className={styles.effort} d="M18 52 h16 M14 64 h20 M20 76 h14" />
      <path className={styles.limb} d="M74 86 L60 96 L48 94 M94 86 L106 100 L118 98" />
      <path className={styles.shoe} d="M38 92 q4 -6 12 -2 l2 6 h-14 Z" />
      <path className={styles.shoe} d="M112 94 q4 -6 12 -2 l2 6 h-14 Z" />
      <path className={styles.limb} d="M64 64 L52 76 M102 58 L116 48" />
      <Bean cx={84} cy={60} tilt={12} />
      <Eyes x={82} y={58} r={4.5} gap={13} dx={1.5} />
      <ellipse className={styles.ink} cx="91" cy="72" rx="4" ry="3" />
      <path className={styles.drop} d="M112 28 c-4 6 -4 10 0 11 c4 -1 4 -5 0 -11 Z" />
    </>
  ),
  // Pre-workout: cold brew in one hand, fist up, lightning and big excited eyes.
  pre: (
    <>
      <path className={styles.limb} d="M72 94 L70 108 M88 94 L90 108" />
      <ellipse className={styles.ink} cx="68" cy="108" rx="7" ry="3.5" />
      <ellipse className={styles.ink} cx="92" cy="108" rx="7" ry="3.5" />
      <path className={styles.limb} d="M58 64 L44 46 M102 70 L114 74" />
      <circle className={styles.ink} cx="43" cy="43" r="5" />
      <Bean cx={80} cy={68} />
      <path className={styles.glass} d="M112 56 H128 L126 84 H114 Z" />
      <path className={styles.body} d="M113 64 H127 L126 83 H114 Z" />
      <path className={styles.straw} d="M124 46 L120 66" />
      <Eyes x={72} y={64} r={5.5} gap={15} />
      <path className={styles.smile} d="M72 78 q9 9 18 0" />
      <path className={styles.bolt} d="M36 10 L26 28 H34 L30 40 L44 22 H36 Z" />
    </>
  ),
  // Rest day: asleep in bed, blanket up, zz and the moon.
  descanso: (
    <>
      <rect className={styles.mattress} x="14" y="88" width="132" height="12" rx="6" />
      <path className={styles.limb} d="M22 100 V110 M138 100 V110" />
      <rect className={styles.pillow} x="18" y="68" width="40" height="20" rx="10" />
      <ellipse
        className={styles.body}
        cx="66"
        cy="76"
        rx="26"
        ry="15"
        transform="rotate(-6 66 76)"
      />
      <path className={styles.sleep} d="M48 72 q5 4 10 0 M62 70 q5 4 10 0" />
      <path className={styles.blanket} d="M74 66 Q108 58 140 70 L142 90 L78 90 Q70 78 74 66 Z" />
      <path className={styles.stripe} d="M94 64 L98 90 M114 64 L116 90" />
      <text className={styles.zz} x="40" y="48" fontSize="16">
        z
      </text>
      <text className={styles.zz} x="52" y="36" fontSize="12">
        z
      </text>
      <path className={styles.moon} d="M134 16 a12 12 0 1 0 8 20 a10 10 0 0 1 -8 -20 Z" />
    </>
  ),
};

export function TrainingArt({ training }: { training: Training }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 160 120" className={styles.art}>
      <ellipse className={styles.shadow} cx="80" cy="111" rx="52" ry="4" />
      {SCENES[training]}
    </svg>
  );
}
