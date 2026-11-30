import type { ReactNode } from 'react';
import type { ArtKind } from '../domain/types';
import styles from './ProductArt.module.css';

// Product illustrations in Granito's language: cobalt shapes, crema highlights, ink outlines.
// No photos: one drawing per kind of product (the menu data says which). Always decorative:
// the product name next to it carries the meaning.

function Steam() {
  return (
    <>
      <path className={styles.steam} d="M86 46 q-6 -9 0 -17 q6 -8 0 -16" />
      <path className={styles.steam} d="M112 46 q-6 -9 0 -17 q6 -8 0 -16" />
    </>
  );
}

/** A glass for cold drinks: back fill, the drink, ice, then the outline on top. */
function Glass({ children }: { children: ReactNode }) {
  const outline = 'M64 34 H136 L128 132 Q127 140 119 140 H81 Q73 140 72 132 Z';
  return (
    <>
      <path className={styles.glass} d={outline} />
      {children}
      <path className={styles.outline} d={outline} />
      <path className={styles.shine} d="M74 44 L81 128" />
    </>
  );
}

function BowlFront() {
  return <path className={styles.bodyStroke} d="M38 86 H162 Q158 136 100 136 Q42 136 38 86 Z" />;
}

const ART: Record<ArtKind, ReactNode> = {
  cup: (
    <>
      <Steam />
      <ellipse className={styles.creamStroke} cx="100" cy="130" rx="66" ry="11" />
      <path className={styles.handle} d="M146 82 C170 80 172 110 144 112" />
      <path
        className={styles.bodyStroke}
        d="M50 66 H150 L142 110 Q138 126 122 126 H78 Q62 126 58 110 Z"
      />
      <ellipse className={styles.creamStroke} cx="100" cy="66" rx="50" ry="11" />
      <path className={styles.body} d="M100 75 L91 67 a5 5 0 0 1 9 -5 a5 5 0 0 1 9 5 Z" />
      <path className={styles.shine} d="M68 80 L74 108" />
    </>
  ),
  espresso: (
    <>
      <Steam />
      <ellipse className={styles.creamStroke} cx="100" cy="128" rx="50" ry="9" />
      <path className={styles.handle} d="M126 94 C144 94 144 116 124 116" />
      <path
        className={styles.bodyStroke}
        d="M66 84 H134 L128 112 Q125 124 112 124 H88 Q75 124 72 112 Z"
      />
      <ellipse className={styles.creamStroke} cx="100" cy="84" rx="34" ry="7" />
      <ellipse className={styles.ink} cx="100" cy="85" rx="27" ry="4.5" />
      <path className={styles.crema} d="M88 85 q12 -4 24 0" />
    </>
  ),
  mug: (
    <>
      <Steam />
      <path className={styles.handle} d="M132 76 C158 76 158 114 132 114" />
      <path
        className={styles.bodyStroke}
        d="M60 56 H136 V122 Q136 134 124 134 H72 Q60 134 60 122 Z"
      />
      <rect className={styles.cream} x="62" y="84" width="72" height="18" />
      <ellipse className={styles.body} cx="98" cy="93" rx="5" ry="7" transform="rotate(-8 98 93)" />
      <ellipse className={styles.creamStroke} cx="98" cy="56" rx="38" ry="8" />
      <ellipse className={styles.ink} cx="98" cy="57" rx="31" ry="5" />
    </>
  ),
  jarrito: (
    <>
      <path className={styles.cinnamon} d="M112 74 L132 30" />
      <path className={styles.handle} d="M140 80 C164 80 162 110 138 110" />
      <path className={styles.bodyStroke} d="M56 74 Q48 134 100 136 Q152 134 144 74 Z" />
      <ellipse className={styles.creamStroke} cx="100" cy="74" rx="45" ry="9" />
      <ellipse className={styles.ink} cx="100" cy="75" rx="38" ry="6" />
      <circle className={styles.cream} cx="78" cy="104" r="5" />
      <circle className={styles.cream} cx="100" cy="114" r="5" />
      <circle className={styles.cream} cx="122" cy="104" r="5" />
      <circle className={styles.light} cx="89" cy="96" r="3" />
      <circle className={styles.light} cx="111" cy="96" r="3" />
    </>
  ),
  iced: (
    <Glass>
      <path
        className={styles.body}
        d="M68 64 H132 L127 130 Q126 136 119 136 H81 Q74 136 73 130 Z"
      />
      <path className={styles.cream} d="M66 46 H134 L132 66 H68 Z" />
      <circle className={styles.cream} cx="80" cy="44" r="7" />
      <circle className={styles.cream} cx="98" cy="41" r="8" />
      <circle className={styles.cream} cx="117" cy="43" r="7" />
      <rect
        className={styles.ice}
        x="80"
        y="78"
        width="20"
        height="20"
        rx="4"
        transform="rotate(-12 90 88)"
      />
      <rect
        className={styles.ice}
        x="102"
        y="94"
        width="20"
        height="20"
        rx="4"
        transform="rotate(10 112 104)"
      />
      <path className={styles.straw} d="M120 16 L108 112" />
    </Glass>
  ),
  matcha: (
    <Glass>
      <path
        className={styles.light}
        d="M70 90 H130 L127 130 Q126 136 119 136 H81 Q74 136 73 130 Z"
      />
      <path className={styles.body} d="M68 58 H132 L130 90 H70 Z" />
      <path className={styles.creamLine} d="M70 90 q10 -6 20 0 t20 0 t20 0" />
      <rect
        className={styles.ice}
        x="80"
        y="62"
        width="18"
        height="18"
        rx="4"
        transform="rotate(-10 89 71)"
      />
      <rect
        className={styles.ice}
        x="104"
        y="68"
        width="18"
        height="18"
        rx="4"
        transform="rotate(12 113 77)"
      />
    </Glass>
  ),
  shaker: (
    <>
      <path
        className={styles.bodyStroke}
        d="M66 60 H134 V124 Q134 136 122 136 H78 Q66 136 66 124 Z"
      />
      <path className={styles.creamStroke} d="M70 40 H130 V60 H70 Z" />
      <path className={styles.inkStroke} d="M88 26 H112 V40 H88 Z" />
      <rect className={styles.creamStroke} x="80" y="82" width="40" height="30" rx="6" />
      <ellipse
        className={styles.body}
        cx="100"
        cy="97"
        rx="6"
        ry="9"
        transform="rotate(-8 100 97)"
      />
      <path className={styles.creamLine} d="M124 74 h6 M124 88 h6 M124 102 h6 M124 116 h6" />
    </>
  ),
  smoothie: (
    <Glass>
      <path
        className={styles.light}
        d="M68 58 H132 L127 130 Q126 136 119 136 H81 Q74 136 73 130 Z"
      />
      <circle className={styles.cream} cx="86" cy="84" r="4" />
      <circle className={styles.cream} cx="110" cy="100" r="5" />
      <circle className={styles.cream} cx="96" cy="118" r="3" />
      <path className={styles.straw} d="M112 14 L100 104" />
      <circle className={styles.creamStroke} cx="134" cy="42" r="15" />
      <path className={styles.slice} d="M134 30 V54 M122 42 H146 M126 34 L142 50 M142 34 L126 50" />
    </Glass>
  ),
  bowl: (
    <>
      <ellipse className={styles.creamStroke} cx="100" cy="86" rx="62" ry="8" />
      <path className={styles.inkStroke} d="M50 86 Q58 54 100 52 Q142 54 150 86 Z" />
      <ellipse
        className={styles.creamStroke}
        cx="82"
        cy="66"
        rx="22"
        ry="12"
        transform="rotate(-10 82 66)"
      />
      <path className={styles.lightStroke} d="M104 70 q18 -26 42 -6 q-20 14 -42 6 Z" />
      <path className={styles.lightStroke} d="M100 82 q16 -16 34 -2 q-16 10 -34 2 Z" />
      <circle className={styles.cream} cx="62" cy="80" r="3" />
      <circle className={styles.cream} cx="140" cy="82" r="3" />
      <BowlFront />
      <path className={styles.creamLine} d="M58 104 Q100 112 142 104" />
    </>
  ),
  jar: (
    <>
      <path className={styles.glass} d="M66 50 H134 V128 Q134 138 124 138 H76 Q66 138 66 128 Z" />
      <path className={styles.cream} d="M70 104 H130 V126 Q130 134 122 134 H78 Q70 134 70 126 Z" />
      <path className={styles.body} d="M70 84 H130 V104 H70 Z" />
      <circle className={styles.light} cx="84" cy="76" r="7" />
      <circle className={styles.body} cx="100" cy="72" r="7" />
      <circle className={styles.light} cx="116" cy="76" r="7" />
      <path className={styles.oats} d="M80 116 h4 M96 122 h4 M112 114 h4 M88 126 h4" />
      <path className={styles.outline} d="M66 50 H134 V128 Q134 138 124 138 H76 Q66 138 66 128 Z" />
      <rect className={styles.bodyStroke} x="60" y="34" width="80" height="18" rx="4" />
      <path className={styles.creamLine} d="M74 43 H126" />
    </>
  ),
  yogurt: (
    <>
      <ellipse className={styles.creamStroke} cx="100" cy="86" rx="62" ry="8" />
      <path className={styles.creamStroke} d="M50 86 Q58 50 100 48 Q142 50 150 86 Z" />
      <circle className={styles.bodyStroke} cx="88" cy="62" r="8" />
      <circle className={styles.bodyStroke} cx="108" cy="58" r="8" />
      <circle className={styles.lightStroke} cx="122" cy="70" r="7" />
      <circle className={styles.lightStroke} cx="76" cy="74" r="6" />
      <path className={styles.oats} d="M66 80 h5 M98 76 h5 M130 80 h5 M112 82 h5" />
      <BowlFront />
    </>
  ),
  acai: (
    <>
      <ellipse className={styles.creamStroke} cx="100" cy="86" rx="62" ry="8" />
      <path className={styles.bodyStroke} d="M50 86 Q58 50 100 48 Q142 50 150 86 Z" />
      <circle className={styles.creamStroke} cx="82" cy="66" r="10" />
      <circle className={styles.ink} cx="82" cy="66" r="2" />
      <circle className={styles.creamStroke} cx="104" cy="60" r="10" />
      <circle className={styles.ink} cx="104" cy="60" r="2" />
      <circle className={styles.lightStroke} cx="124" cy="72" r="7" />
      <path className={styles.creamLine} d="M64 80 h5 M90 82 h5 M134 82 h5" />
      <BowlFront />
    </>
  ),
  croissant: (
    <g className={styles.croissant}>
      <path className={styles.lightStroke} d="M30 108 Q38 86 62 84 L68 116 Q46 122 30 108 Z" />
      <path
        className={styles.lightStroke}
        d="M170 108 Q162 86 138 84 L132 116 Q154 122 170 108 Z"
      />
      <path className={styles.bodyStroke} d="M62 84 Q72 64 92 62 L96 120 Q80 122 68 116 Z" />
      <path className={styles.bodyStroke} d="M138 84 Q128 64 108 62 L104 120 Q120 122 132 116 Z" />
      <path className={styles.bodyStroke} d="M92 62 Q100 56 108 62 L104 120 Q100 122 96 120 Z" />
      <path className={styles.creamLine} d="M76 76 q4 14 2 32 M124 76 q-4 14 -2 32" />
    </g>
  ),
  concha: (
    <>
      <path
        className={styles.creamStroke}
        d="M42 116 Q42 66 100 62 Q158 66 158 116 Q158 126 148 126 H52 Q42 126 42 116 Z"
      />
      <path
        className={styles.bodyStroke}
        d="M48 104 Q50 68 100 64 Q150 68 152 104 Q100 90 48 104 Z"
      />
      <path
        className={styles.creamLine}
        d="M100 68 V94 M78 72 Q84 84 86 96 M122 72 Q116 84 114 96 M60 84 Q70 92 72 100 M140 84 Q130 92 128 100"
      />
    </>
  ),
};

interface ProductArtProps {
  art: ArtKind;
  className?: string;
}

export function ProductArt({ art, className }: ProductArtProps) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 200 160"
      className={[styles.art, className].filter(Boolean).join(' ')}
    >
      <ellipse className={styles.shadow} cx="100" cy="146" rx="60" ry="6" />
      {ART[art]}
    </svg>
  );
}
