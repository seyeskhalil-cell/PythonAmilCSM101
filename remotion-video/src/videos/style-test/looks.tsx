import React, {createContext, useContext} from 'react';

// Each "look" re-skins the same scene: palette, outlines, timing feel, texture, type.
export type Look = {
  id: string;
  name: string;
  C: {
    bg: string;
    bg2: string;
    glow: string;
    amber: string;
    teal: string;
    ink: string;
    paper: string;
    hat: string;
    hatDark: string;
    rawBean: string;
    roasted: string;
    nib: string;
    choc: string;
    chocLine: string;
    metal: string;
    tray: string;
    eyeWhite: string;
  };
  outline: number; // multiplier for outlines around filled shapes (0 = none)
  step: number; // hold each drawing for N frames (1 = smooth, 2 = "on twos", 3 = stop-motion)
  font: string;
  captionSize: number;
  captionStyle: 'shadow' | 'tiles' | 'brush' | 'titlecard' | 'pixel' | 'clay';
  filter: 'none' | 'pixel' | 'paper' | 'paperlite' | 'ink' | 'clay';
  oldFilm?: boolean;
  rubberHose?: boolean; // pie-cut eyes, white gloves, bouncy arms
  brandMark: 'arrow' | 'seal';
};

export const LOOKS: Look[] = [
  {
    id: 'pixel',
    name: 'Pixel art',
    C: {
      bg: '#1A1626', bg2: '#2B2440', glow: '#5B2A1A', amber: '#FFA300', teal: '#29ADFF', ink: '#0B0912',
      paper: '#FFF1E8', hat: '#FFEC27', hatDark: '#E0B000', rawBean: '#83466B', roasted: '#7A3E1F', nib: '#5A2C14',
      choc: '#4A2412', chocLine: '#7A3E1F', metal: '#5F6B7A', tray: '#41414F', eyeWhite: '#FFF1E8',
    },
    outline: 1,
    step: 3,
    font: 'DejaVu Sans Mono',
    captionSize: 110,
    captionStyle: 'pixel',
    filter: 'pixel',
    brandMark: 'arrow',
  },
  {
    id: 'paper',
    name: 'Paper cutout',
    C: {
      bg: '#C9A57A', bg2: '#D8B98F', glow: '#E08A3A', amber: '#F08A24', teal: '#3FA7A0', ink: '#4A3426',
      paper: '#FBF6EC', hat: '#F7C948', hatDark: '#D9A520', rawBean: '#8C5A6E', roasted: '#6B3F26', nib: '#563220',
      choc: '#4B2C1C', chocLine: '#6B3F26', metal: '#7C8A8E', tray: '#5E5A55', eyeWhite: '#FBF6EC',
    },
    outline: 0,
    step: 3,
    font: 'Inter Display',
    captionSize: 96,
    captionStyle: 'tiles',
    filter: 'paper',
    brandMark: 'arrow',
  },
  {
    id: 'ink',
    name: 'Ink wash',
    C: {
      bg: '#EEE7D7', bg2: '#F4EFE3', glow: '#E6D6BC', amber: '#C0392B', teal: '#5E6E73', ink: '#161412',
      paper: '#F7F2E6', hat: '#C9A54A', hatDark: '#8E7030', rawBean: '#8E8178', roasted: '#55493F', nib: '#3B322B',
      choc: '#2B2420', chocLine: '#55493F', metal: '#8F8F8C', tray: '#55524E', eyeWhite: '#F7F2E6',
    },
    outline: 1.15,
    step: 1,
    font: 'Caladea',
    captionSize: 120,
    captionStyle: 'brush',
    filter: 'ink',
    brandMark: 'seal',
  },
  {
    id: 'thirties',
    name: '1930s cartoon',
    C: {
      bg: '#D9D2C3', bg2: '#ECE6D8', glow: '#F4EEDF', amber: '#9C9284', teal: '#7A7A7A', ink: '#121110',
      paper: '#FBF8F1', hat: '#E8E2D4', hatDark: '#7A7468', rawBean: '#6E6A64', roasted: '#3E3A36', nib: '#2E2B28',
      choc: '#262321', chocLine: '#55504A', metal: '#8E8A84', tray: '#3E3A36', eyeWhite: '#FBF8F1',
    },
    outline: 1.1,
    step: 2,
    font: 'Bitstream Charter',
    captionSize: 104,
    captionStyle: 'titlecard',
    filter: 'none',
    oldFilm: true,
    rubberHose: true,
    brandMark: 'arrow',
  },
  {
    id: 'clay',
    name: 'Clay',
    C: {
      bg: '#3A2E2A', bg2: '#5A463C', glow: '#8A4A22', amber: '#FF8C2E', teal: '#38B2A6', ink: '#2A1C16',
      paper: '#FFF4E4', hat: '#FFC93C', hatDark: '#E0A21A', rawBean: '#9A5B6E', roasted: '#7A4428', nib: '#64361E',
      choc: '#5A321D', chocLine: '#7A4428', metal: '#7E8C92', tray: '#5C5550', eyeWhite: '#FFF8EE',
    },
    outline: 0,
    step: 2,
    font: 'Inter Display',
    captionSize: 112,
    captionStyle: 'clay',
    filter: 'clay',
    brandMark: 'arrow',
  },
];

export const LookCtx = createContext<Look>(LOOKS[0]);
export const useLook = () => useContext(LookCtx);

// SVG filters, applied with CSS `filter: url(#fx-<id>)` to the character/props layer.
export const LookFilters: React.FC<{look: Look; frame: number}> = ({look, frame}) => {
  const boil = Math.floor(frame / Math.max(1, look.step)) % 4; // "boiling" edges change with each drawing
  return (
    <svg width={0} height={0} style={{position: 'absolute'}}>
      <defs>
        {look.filter === 'pixel' && (
          <filter id="fx-pixel" x="0" y="0" width="1920" height="1080" filterUnits="userSpaceOnUse">
            <feFlood x={7} y={7} width={2} height={2} />
            <feComposite width={16} height={16} />
            <feTile result="dots" />
            <feComposite in="SourceGraphic" in2="dots" operator="in" />
            <feMorphology operator="dilate" radius={8} />
          </filter>
        )}
        {look.filter === 'paper' && (
          <filter id="fx-paper" x="-5%" y="-5%" width="110%" height="110%">
            <feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves={2} seed={boil + 1} result="n" />
            <feDisplacementMap in="SourceGraphic" in2="n" scale={7} result="cut" />
            <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={3} result="fib" />
            <feColorMatrix in="fib" type="matrix" values="0 0 0 0 0.5  0 0 0 0 0.45  0 0 0 0 0.4  0 0 0 0.18 0" result="fib2" />
            <feComposite in="fib2" in2="cut" operator="in" result="fib3" />
            <feMerge result="tex">
              <feMergeNode in="cut" />
              <feMergeNode in="fib3" />
            </feMerge>
            <feDropShadow in="tex" dx={7} dy={10} stdDeviation={5} floodColor="#2A1A10" floodOpacity={0.45} />
          </filter>
        )}
        {look.filter === 'paperlite' && (
          // Cheaper paper: torn-edge wobble + drop shadow only (fibers live in the background image).
          <filter id="fx-paperlite" x="-3%" y="-3%" width="106%" height="106%">
            <feTurbulence type="fractalNoise" baseFrequency="0.045" numOctaves={1} seed={boil + 1} result="n" />
            <feDisplacementMap in="SourceGraphic" in2="n" scale={6} result="cut" />
            <feDropShadow in="cut" dx={6} dy={9} stdDeviation={4} floodColor="#2A1A10" floodOpacity={0.42} />
          </filter>
        )}
        {look.filter === 'ink' && (
          <filter id="fx-ink" x="-5%" y="-5%" width="110%" height="110%">
            <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves={3} seed={7} result="n" />
            <feDisplacementMap in="SourceGraphic" in2="n" scale={9} result="rough" />
            <feGaussianBlur in="rough" stdDeviation={2.2} result="bleed" />
            <feComponentTransfer in="bleed" result="bleed2">
              <feFuncA type="linear" slope={0.55} />
            </feComponentTransfer>
            <feMerge>
              <feMergeNode in="bleed2" />
              <feMergeNode in="rough" />
            </feMerge>
          </filter>
        )}
        {look.filter === 'clay' && (
          <filter id="fx-clay" x="-5%" y="-5%" width="110%" height="110%">
            <feTurbulence type="fractalNoise" baseFrequency="0.02" numOctaves={2} seed={boil + 11} result="n" />
            <feDisplacementMap in="SourceGraphic" in2="n" scale={6} result="lumpy" />
            <feGaussianBlur in="lumpy" stdDeviation={7} result="soft" />
            <feSpecularLighting in="soft" surfaceScale={7} specularConstant={0.75} specularExponent={18} lightingColor="#FFF3E0" result="spec">
              <fePointLight x={500} y={-300} z={600} />
            </feSpecularLighting>
            <feComposite in="spec" in2="lumpy" operator="in" result="specIn" />
            <feTurbulence type="fractalNoise" baseFrequency="0.6" numOctaves={1} seed={boil + 2} result="thumb" />
            <feColorMatrix in="thumb" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.12 0" result="thumb2" />
            <feComposite in="thumb2" in2="lumpy" operator="in" result="thumbIn" />
            <feComposite in="lumpy" in2="specIn" operator="arithmetic" k1={0} k2={1} k3={0.55} k4={0} result="lit" />
            <feMerge result="litTex">
              <feMergeNode in="lit" />
              <feMergeNode in="thumbIn" />
            </feMerge>
            <feDropShadow in="litTex" dx={0} dy={14} stdDeviation={10} floodColor="#120A06" floodOpacity={0.55} />
          </filter>
        )}
        {/* grain used by 1930s + paper backgrounds */}
        <filter id="fx-grain">
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={frame % 97} />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <filter id="fx-fibers">
          <feTurbulence type="fractalNoise" baseFrequency="0.012 0.25" numOctaves={3} seed={5} />
          <feColorMatrix type="saturate" values="0" />
        </filter>
      </defs>
    </svg>
  );
};
