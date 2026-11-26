
import React, { useMemo } from 'react';
import Svg, { Circle, Ellipse, G, Line, Path } from 'react-native-svg';

export const THEME = {
  bg: '#A9CFEF',
  sign: '#8B4A17',
  pill: '#F6EEDB',
  navy: '#14285B',
  yellow: '#F7C93B',
  green: '#A4E321',
  red: '#EE4B55',
  brown: '#6B3F1D',
  paper: '#FFFFFF',
};

/* ---------- banana tree top: big drooping leaves + the stalk the bunch hangs from ---------- */
export const BananaTreeTop = ({ w = 320, cx = 160 }: { w?: number; cx?: number }) => (
  <Svg width={w} height={90} viewBox={`0 0 ${w} 90`}>
    {/* lower, lighter leaves */}
    <Path
      d={`M ${cx} 14 C ${cx - 30} 24 ${cx - 70} 42 ${cx - 100} 74 C ${cx - 68} 56 ${cx - 32} 42 ${cx} 24 Z`}
      fill="#6CC24A" stroke="#2C7A2A" strokeWidth={2} strokeLinejoin="round"
    />
    <Path
      d={`M ${cx} 14 C ${cx + 30} 24 ${cx + 70} 42 ${cx + 100} 74 C ${cx + 68} 56 ${cx + 32} 42 ${cx} 24 Z`}
      fill="#6CC24A" stroke="#2C7A2A" strokeWidth={2} strokeLinejoin="round"
    />
    {/* big upper leaves */}
    <Path
      d={`M ${cx} 6 C ${cx - 45} -8 ${cx - 105} 2 ${cx - 150} 44 C ${cx - 105} 24 ${cx - 55} 22 ${cx} 16 Z`}
      fill="#4DAF3A" stroke="#2C7A2A" strokeWidth={2} strokeLinejoin="round"
    />
    <Path
      d={`M ${cx} 6 C ${cx + 45} -8 ${cx + 105} 2 ${cx + 150} 44 C ${cx + 105} 24 ${cx + 55} 22 ${cx} 16 Z`}
      fill="#4DAF3A" stroke="#2C7A2A" strokeWidth={2} strokeLinejoin="round"
    />
    {/* leaf ribs */}
    <Path d={`M ${cx - 6} 11 C ${cx - 50} 6 ${cx - 100} 16 ${cx - 142} 42`} stroke="#2C7A2A" strokeWidth={2} fill="none" strokeLinecap="round" />
    <Path d={`M ${cx + 6} 11 C ${cx + 50} 6 ${cx + 100} 16 ${cx + 142} 42`} stroke="#2C7A2A" strokeWidth={2} fill="none" strokeLinecap="round" />
    {/* stalk */}
    <Path
      d={`M ${cx - 7} 0 L ${cx + 7} 0 L ${cx + 5} 20 L ${cx - 5} 20 Z`}
      fill="#7A5A1E" stroke="#4E3410" strokeWidth={2} strokeLinejoin="round"
    />
  </Svg>
);

/* ---------- one banana hanging from the crown (origin = top of the banana) ---------- */
const OneBanana = ({ angle, flip = false }: { angle: number; flip?: boolean }) => (
  <G transform={`translate(50 8) ${flip ? 'scale(-1 1) ' : ''}rotate(${angle})`}>
    {/* body */}
    <Path
      d="M-5 0 L5 0 C20 14 22 46 33 67 C34 71 29 73 27 70 C12 52 -2 30 -5 0 Z"
      fill="#F9D530"
      stroke="#6B4A12"
      strokeWidth={2.2}
      strokeLinejoin="round"
    />
    {/* green shading near the stem, like a real banana */}
    <Path d="M-4 0 L5 0 C8 5 9 9 9 13 C3 11 -3 8 -5 3 Z" fill="#B7CC3A" />
    {/* shine + ridge */}
    <Path d="M2 8 C9 24 12 42 24 62" stroke="#FFF29A" strokeWidth={2.4} fill="none" strokeLinecap="round" />
    <Path d="M10 6 C17 22 19 42 28 62" stroke="#D2A91C" strokeWidth={1.4} fill="none" strokeLinecap="round" />
    {/* dark tip */}
    <Path d="M33 67 C34 71 29 73 27 70 C29 69 31 68 33 67 Z" fill="#4A2E0E" />
  </G>
);

/* ---------- bunch of 5 bananas on one crown ---------- */
export const Banana = ({ w = 100, h = 84 }: { w?: number; h?: number }) => (
  <Svg width={w} height={h} viewBox="-4 0 108 84">
    <G transform="translate(0 0) scale(1 1)">
      {/* back bananas first, front ones last */}
      <OneBanana angle={-26} flip />
      <OneBanana angle={-26} />
      <OneBanana angle={-12} flip />
      <OneBanana angle={-12} />
      <OneBanana angle={-2} />
    </G>
    {/* crown that holds the bananas together */}
    <Path
      d="M40 0 L60 0 C62 0 63 2 62 4 L58 14 C57 16 55 17 53 17 L47 17 C45 17 43 16 42 14 L38 4 C37 2 38 0 40 0 Z"
      fill="#7A5A1E"
      stroke="#4E3410"
      strokeWidth={2.2}
      strokeLinejoin="round"
    />
    <Path d="M44 5 L56 5" stroke="#A98544" strokeWidth={2} strokeLinecap="round" />
  </Svg>
);

/* ---------- monkey (hungry / happy) ---------- */
export const Monkey = ({ w = 120, h = 130, happy = false }: { w?: number; h?: number; happy?: boolean }) => (
  <Svg width={w} height={h} viewBox="0 0 120 130">
    <Path d="M92 112 C122 112 118 78 100 82" stroke="#7A4A22" strokeWidth={8} fill="none" strokeLinecap="round" />
    <Ellipse cx={60} cy={102} rx={30} ry={26} fill="#9A5E2E" stroke="#4A2A12" strokeWidth={2.5} />
    <Ellipse cx={60} cy={106} rx={18} ry={17} fill="#F1CF9E" />
    <Circle cx={20} cy={46} r={14} fill="#9A5E2E" stroke="#4A2A12" strokeWidth={2.5} />
    <Circle cx={20} cy={46} r={7} fill="#F1CF9E" />
    <Circle cx={100} cy={46} r={14} fill="#9A5E2E" stroke="#4A2A12" strokeWidth={2.5} />
    <Circle cx={100} cy={46} r={7} fill="#F1CF9E" />
    <Circle cx={60} cy={48} r={36} fill="#9A5E2E" stroke="#4A2A12" strokeWidth={2.5} />
    <Path
      d="M60 30 C44 22 28 34 32 52 C34 68 48 74 60 74 C72 74 86 68 88 52 C92 34 76 22 60 30 Z"
      fill="#F1CF9E"
    />
    {happy ? (
      <G stroke="#2A1608" strokeWidth={3} fill="none" strokeLinecap="round">
        <Path d="M42 46 Q48 38 54 46" />
        <Path d="M66 46 Q72 38 78 46" />
      </G>
    ) : (
      <G>
        <Circle cx={48} cy={46} r={5} fill="#2A1608" />
        <Circle cx={72} cy={46} r={5} fill="#2A1608" />
        <Circle cx={50} cy={44} r={1.6} fill="#fff" />
        <Circle cx={74} cy={44} r={1.6} fill="#fff" />
      </G>
    )}
    <Ellipse cx={55} cy={56} rx={1.8} ry={2.4} fill="#4A2A12" />
    <Ellipse cx={65} cy={56} rx={1.8} ry={2.4} fill="#4A2A12" />
    {happy ? (
      <Path d="M48 62 Q60 76 72 62 Z" fill="#B3363A" stroke="#4A2A12" strokeWidth={2} strokeLinejoin="round" />
    ) : (
      <Path d="M50 68 Q60 60 70 68" stroke="#4A2A12" strokeWidth={3} fill="none" strokeLinecap="round" />
    )}
    <Path d="M34 90 C22 100 24 116 34 118" stroke="#9A5E2E" strokeWidth={9} fill="none" strokeLinecap="round" />
    <Path d="M86 90 C98 100 96 116 86 118" stroke="#9A5E2E" strokeWidth={9} fill="none" strokeLinecap="round" />
  </Svg>
);

/* ---------- barbed wire (stays in the middle, never changes) ---------- */
export const BarbedWire = ({ w = 320, h = 76 }: { w?: number; h?: number }) => {
  const { d, barbs } = useMemo(() => {
    const loops = 9;
    const T = Math.PI * 2 * loops;
    const steps = 360;
    const amp = h * 0.34;
    const cy = h / 2;
    const pts: { x: number; y: number }[] = [];
    for (let i = 0; i <= steps; i++) {
      const t = (T * i) / steps;
      const x = 6 + ((w - 12) * t) / T - amp * 0.55 * Math.sin(t);
      const y = cy - amp * Math.cos(t);
      pts.push({ x, y });
    }
    const path = pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');
    const b: { x: number; y: number }[] = [];
    for (let i = 20; i < steps; i += 30) b.push(pts[i]);
    return { d: path, barbs: b };
  }, [w, h]);

  return (
    <Svg width={w} height={h} viewBox={`0 0 ${w} ${h}`}>
      <Path d={d} stroke="#111" strokeWidth={3} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      {barbs.map((p, i) => (
        <G key={i} stroke="#111" strokeWidth={2.4} strokeLinecap="round">
          <Line x1={p.x - 5} y1={p.y - 5} x2={p.x + 5} y2={p.y + 5} />
          <Line x1={p.x - 5} y1={p.y + 5} x2={p.x + 5} y2={p.y - 5} />
        </G>
      ))}
    </Svg>
  );
};