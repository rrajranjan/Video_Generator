import React from 'react';
import {AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {loadFont as loadMarker} from '@remotion/google-fonts/PermanentMarker';
import {loadFont as loadHand} from '@remotion/google-fonts/PatrickHand';

export const MARKER = loadMarker().fontFamily;
export const HAND = loadHand().fontFamily;

export const K = {
  paper: '#f6f8fc',
  ink: '#161a22',
  coral: '#e5484d',
  sun: '#ffc107',
  mint: '#20c997',
  sky: '#6f8fd8',
  grape: '#6a4fb3',
  navy: '#3951A3',
  skin: '#f6c9a0',
  skin2: '#c98f62',
  skin3: '#8d5a3a',
  soft: '#e6eaf4',
  white: '#ffffff',
};

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

/** Beat helper: fraction of the scene (0..1) -> frame. */
export const useAt = () => {
  const {durationInFrames} = useVideoConfig();
  return (f: number) => Math.round(f * durationInFrames);
};

export const usePop = (at = 0) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  return spring({frame: f - at, fps, config: {damping: 11, stiffness: 150, mass: 0.7}});
};

/** Scene wrapper: paper, dotted grid, fade, and the "boiling line" pencil wobble. */
export const Sketch: React.FC<{children: React.ReactNode}> = ({children}) => {
  const f = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const o = interpolate(f, [0, 8, durationInFrames - 8, durationInFrames], [0, 1, 1, 0], clamp);
  return (
    <AbsoluteFill style={{background: K.paper, opacity: o}}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080">
        <defs>
          <filter id="rough" x="-5%" y="-5%" width="110%" height="110%">
            <feTurbulence type="fractalNoise" baseFrequency="0.018" numOctaves={2} seed={7} result="n" />
            <feDisplacementMap in="SourceGraphic" in2="n" scale={5} xChannelSelector="R" yChannelSelector="G" />
          </filter>
          <pattern id="dots" width="48" height="48" patternUnits="userSpaceOnUse">
            <circle cx="3" cy="3" r="2" fill="#dde3f0" />
          </pattern>
        </defs>
        <rect width="1920" height="1080" fill="url(#dots)" />
        <g filter="url(#rough)">{children}</g>
      </svg>
    </AbsoluteFill>
  );
};

// ---------- path helpers ----------
export const rr = (x: number, y: number, w: number, h: number, r = 14) =>
  `M${x + r} ${y} H${x + w - r} Q${x + w} ${y} ${x + w} ${y + r} V${y + h - r} Q${x + w} ${y + h} ${x + w - r} ${y + h} H${x + r} Q${x} ${y + h} ${x} ${y + h - r} V${y + r} Q${x} ${y} ${x + r} ${y} Z`;
export const circ = (cx: number, cy: number, r: number) =>
  `M${cx - r} ${cy} a${r} ${r} 0 1 0 ${2 * r} 0 a${r} ${r} 0 1 0 ${-2 * r} 0`;
const pt = (cx: number, cy: number, r: number, deg: number) => [
  cx + r * Math.cos((deg * Math.PI) / 180),
  cy + r * Math.sin((deg * Math.PI) / 180),
];
export const arc = (cx: number, cy: number, r: number, a0: number, a1: number) => {
  const [x0, y0] = pt(cx, cy, r, a0);
  const [x1, y1] = pt(cx, cy, r, a1);
  return `M${x0} ${y0} A${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1} ${y1}`;
};

// ---------- basic drawing pieces ----------
export const Stroke: React.FC<{
  d: string;
  at?: number;
  len?: number;
  color?: string;
  w?: number;
  fill?: string;
}> = ({d, at = 0, len = 20, color = K.ink, w = 6, fill}) => {
  const f = useCurrentFrame();
  const p = interpolate(f - at, [0, len], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  if (p <= 0) return null;
  return (
    <>
      {fill && <path d={d} fill={fill} opacity={interpolate(f - at, [len * 0.4, len * 1.2], [0, 1], clamp)} />}
      <path
        d={d}
        fill="none"
        stroke={color}
        strokeWidth={w}
        strokeLinecap="round"
        strokeLinejoin="round"
        pathLength={1}
        strokeDasharray="1 2"
        strokeDashoffset={1 - p}
      />
    </>
  );
};

/** Group that pops in with a spring, with optional idle bobbing. */
export const Pop: React.FC<{
  x?: number;
  y?: number;
  s?: number;
  at?: number;
  rot?: number;
  bob?: number;
  children: React.ReactNode;
}> = ({x = 0, y = 0, s = 1, at = 0, rot = 0, bob = 0, children}) => {
  const f = useCurrentFrame();
  const p = usePop(at);
  if (p <= 0.001) return null;
  const dy = 0; // idle floating removed: it read as shaking
  void bob;
  void f;
  return (
    <g transform={`translate(${x} ${y + dy}) rotate(${rot}) scale(${s * p})`} opacity={Math.min(1, p * 2)}>
      {children}
    </g>
  );
};

export const Txt: React.FC<{
  x: number;
  y: number;
  size?: number;
  color?: string;
  at?: number;
  anchor?: 'start' | 'middle' | 'end';
  font?: string;
  rot?: number;
  children: string;
}> = ({x, y, size = 56, color = K.ink, at = 0, anchor = 'middle', font = HAND, rot = 0, children}) => {
  const p = usePop(at);
  if (p <= 0.001) return null;
  const lines = children.split('\n');
  return (
    <text
      transform={`translate(${x} ${y}) rotate(${rot}) scale(${p})`}
      textAnchor={anchor}
      fontFamily={font}
      fontSize={size}
      fill={color}
      opacity={Math.min(1, p * 2)}
    >
      {lines.map((l, i) => (
        <tspan key={i} x={0} dy={i === 0 ? 0 : size * 1.15}>
          {l}
        </tspan>
      ))}
    </text>
  );
};

export const Underline: React.FC<{x1: number; x2: number; y: number; at?: number; color?: string}> = ({
  x1,
  x2,
  y,
  at = 0,
  color = K.coral,
}) => {
  const m = (x1 + x2) / 2;
  return <Stroke d={`M${x1} ${y} Q${m} ${y + 14} ${x2} ${y - 4}`} at={at} len={14} color={color} w={8} />;
};

// ---------- characters ----------
type Mood = 'happy' | 'sad' | 'angry' | 'worried' | 'smug';
type Pose = 'down' | 'wave' | 'stop' | 'up' | 'hold';

export const Person: React.FC<{
  x: number;
  y: number;
  s?: number;
  at?: number;
  skin?: string;
  shirt?: string;
  hair?: 'bun' | 'short' | 'none' | 'long';
  hairColor?: string;
  mood?: Mood;
  cap?: string;
  badge?: boolean;
  mask?: boolean;
  stripes?: boolean;
  pose?: Pose;
  flip?: boolean;
  walk?: number;
  bob?: number;
  hand?: React.ReactNode;
}> = ({
  x,
  y,
  s = 1,
  at = 0,
  skin = K.skin,
  shirt = K.sky,
  hair = 'short',
  hairColor = '#3a2a22',
  mood = 'happy',
  cap,
  badge,
  mask,
  stripes,
  pose = 'down',
  flip,
  walk = 0,
  bob = 0,
  hand,
}) => {
  const f = useCurrentFrame();
  const sway = walk ? Math.sin(f / 4) * 14 * walk : 0;
  const hop = walk ? Math.abs(Math.sin(f / 4)) * 8 * walk : 0;
  const w = Math.sin(f / 4) * 22;
  const rArm: [number, number] =
    pose === 'wave' ? [78 + w * 0.3, -215 + Math.abs(w) * 0.3] : pose === 'stop' ? [66, -190] : pose === 'up' ? [60, -230] : pose === 'hold' ? [70, -120] : [56, -62];
  const lArm: [number, number] = pose === 'hold' ? [-60, -100] : [-56, -62];
  const mouth =
    mood === 'happy'
      ? 'M-15 -172 Q0 -152 15 -172'
      : mood === 'sad'
        ? 'M-13 -166 Q0 -182 13 -166'
        : mood === 'angry'
          ? 'M-14 -168 L14 -168'
          : mood === 'smug'
            ? 'M-12 -170 Q4 -158 16 -176'
            : 'M-14 -168 Q-7 -176 0 -168 Q7 -160 14 -168';
  const eye = mask ? '#fff' : K.ink;
  return (
    <Pop x={x} y={y - hop} s={s} at={at} bob={bob}>
      <g transform={flip ? 'scale(-1 1)' : undefined}>
        {/* legs */}
        <path d={`M-18 -56 L${-18 - sway} 0`} stroke={K.ink} strokeWidth={9} strokeLinecap="round" />
        <path d={`M18 -56 L${18 + sway} 0`} stroke={K.ink} strokeWidth={9} strokeLinecap="round" />
        {/* arms */}
        <path d={`M-38 -130 L${lArm[0]} ${lArm[1] - 40}`} stroke={K.ink} strokeWidth={9} strokeLinecap="round" />
        <path d={`M38 -130 L${rArm[0]} ${rArm[1] - 40}`} stroke={K.ink} strokeWidth={9} strokeLinecap="round" />
        <circle cx={rArm[0]} cy={rArm[1] - 40} r={13} fill={pose === 'stop' ? '#fff' : skin} stroke={K.ink} strokeWidth={5} />
        <circle cx={lArm[0]} cy={lArm[1] - 40} r={13} fill={skin} stroke={K.ink} strokeWidth={5} />
        {hand && <g transform={`translate(${rArm[0]} ${rArm[1] - 40})`}>{hand}</g>}
        {/* torso */}
        <path d={rr(-40, -150, 80, 98, 24)} fill={shirt} stroke={K.ink} strokeWidth={6} />
        {stripes && [-122, -96, -70].map((yy) => <path key={yy} d={`M-38 ${yy} H38`} stroke={K.ink} strokeWidth={7} />)}
        {badge && <path d="M0 -128 L16 -120 V-102 Q16 -88 0 -80 Q-16 -88 -16 -102 V-120 Z" fill={K.sun} stroke={K.ink} strokeWidth={4} />}
        {/* head */}
        <circle cx={0} cy={-190} r={44} fill={skin} stroke={K.ink} strokeWidth={6} />
        {hair === 'short' && <path d="M-44 -194 A44 44 0 0 1 44 -194 Q0 -222 -44 -194 Z" fill={hairColor} stroke={K.ink} strokeWidth={4} />}
        {hair === 'bun' && (
          <>
            <circle cx={0} cy={-246} r={20} fill={hairColor} stroke={K.ink} strokeWidth={5} />
            <path d="M-44 -194 A44 44 0 0 1 44 -194 Q0 -222 -44 -194 Z" fill={hairColor} stroke={K.ink} strokeWidth={4} />
          </>
        )}
        {hair === 'long' && <path d="M-46 -150 V-194 A46 46 0 0 1 46 -194 V-150 Q36 -178 0 -216 Q-36 -178 -46 -150 Z" fill={hairColor} stroke={K.ink} strokeWidth={4} />}
        {cap && (
          <>
            <path d="M-48 -206 Q0 -270 48 -206 Z" fill={cap} stroke={K.ink} strokeWidth={5} />
            <path d="M-48 -206 H78" stroke={K.ink} strokeWidth={7} strokeLinecap="round" />
          </>
        )}
        {mask && <path d={rr(-46, -208, 92, 26, 10)} fill={K.ink} />}
        {/* face */}
        <circle cx={-15} cy={-195} r={mask ? 6 : 5} fill={eye} />
        <circle cx={15} cy={-195} r={mask ? 6 : 5} fill={eye} />
        {mood === 'angry' && (
          <>
            <path d="M-26 -212 L-8 -204" stroke={K.ink} strokeWidth={5} strokeLinecap="round" />
            <path d="M26 -212 L8 -204" stroke={K.ink} strokeWidth={5} strokeLinecap="round" />
          </>
        )}
        {(mood === 'sad' || mood === 'worried') && (
          <>
            <path d="M-26 -206 L-8 -212" stroke={K.ink} strokeWidth={5} strokeLinecap="round" />
            <path d="M26 -206 L8 -212" stroke={K.ink} strokeWidth={5} strokeLinecap="round" />
          </>
        )}
        <path d={mouth} fill="none" stroke={K.ink} strokeWidth={5} strokeLinecap="round" />
        {mood === 'sad' && <path d="M-22 -184 q-4 14 0 20 q5 -6 0 -20" fill={K.sky} stroke={K.ink} strokeWidth={3} />}
      </g>
    </Pop>
  );
};

/** The friendly doorman (a guard character). */
export const Guard: React.FC<{x: number; y: number; s?: number; at?: number; pose?: Pose; mood?: Mood}> = ({
  x,
  y,
  s = 1.3,
  at = 0,
  pose = 'stop',
  mood = 'happy',
}) => (
  <Person x={x} y={y} s={s} at={at} skin={K.skin2} shirt={K.navy} cap={K.navy} badge hair="none" pose={pose} mood={mood} bob={3} />
);

export const Thief: React.FC<{x: number; y: number; s?: number; at?: number; flip?: boolean; walk?: number}> = ({
  x,
  y,
  s = 1,
  at = 0,
  flip,
  walk,
}) => (
  <Person
    x={x}
    y={y}
    s={s}
    at={at}
    flip={flip}
    walk={walk}
    mask
    stripes
    shirt="#fff"
    cap="#444"
    hair="none"
    mood="smug"
    hand={
      <g transform="translate(14 30)">
        <path d="M-28 0 Q-34 40 0 44 Q34 40 28 0 Z" fill="#c9b27a" stroke={K.ink} strokeWidth={5} />
        <text y={34} textAnchor="middle" fontFamily={MARKER} fontSize={34} fill={K.ink}>
          ₹
        </text>
      </g>
    }
  />
);

// ---------- icons (local coords, centred on 0,0) ----------
export const Check: React.FC<{at?: number; color?: string; s?: number}> = ({at = 0, color = K.mint, s = 1}) => (
  <g transform={`scale(${s})`}>
    <Stroke d="M-34 2 L-10 28 L38 -30" at={at} len={14} color={color} w={16} />
  </g>
);
export const Cross: React.FC<{at?: number; color?: string; s?: number}> = ({at = 0, color = K.coral, s = 1}) => (
  <g transform={`scale(${s})`}>
    <Stroke d="M-28 -28 L28 28" at={at} len={10} color={color} w={16} />
    <Stroke d="M28 -28 L-28 28" at={at + 6} len={10} color={color} w={16} />
  </g>
);
export const Shield: React.FC<{fill?: string; s?: number; tick?: boolean}> = ({fill = K.sky, s = 1, tick = true}) => (
  <g transform={`scale(${s})`}>
    <path d="M0 -100 L78 -68 V8 Q78 74 0 108 Q-78 74 -78 8 V-68 Z" fill={fill} stroke={K.ink} strokeWidth={7} strokeLinejoin="round" />
    {tick && <path d="M-34 4 L-8 32 L38 -26" fill="none" stroke="#fff" strokeWidth={16} strokeLinecap="round" strokeLinejoin="round" />}
  </g>
);
export const Phone: React.FC<{fill?: string; s?: number; children?: React.ReactNode}> = ({fill = '#fff', s = 1, children}) => (
  <g transform={`scale(${s})`}>
    <path d={rr(-62, -112, 124, 224, 20)} fill={fill} stroke={K.ink} strokeWidth={7} />
    <path d={rr(-50, -92, 100, 170, 8)} fill={K.soft} stroke={K.ink} strokeWidth={3} />
    <circle cx={0} cy={96} r={7} fill={K.ink} />
    {children}
  </g>
);
export const Lock: React.FC<{fill?: string; s?: number; open?: boolean}> = ({fill = K.sun, s = 1, open}) => (
  <g transform={`scale(${s})`}>
    <path d={open ? 'M-34 -10 V-52 A34 34 0 0 1 34 -52' : 'M-34 -10 V-50 A34 34 0 0 1 34 -50 V-10'} fill="none" stroke={K.ink} strokeWidth={11} strokeLinecap="round" />
    <path d={rr(-56, -12, 112, 92, 16)} fill={fill} stroke={K.ink} strokeWidth={7} />
    <circle cx={0} cy={28} r={11} fill={K.ink} />
  </g>
);
export const Fingerprint: React.FC<{color?: string; s?: number}> = ({color = K.grape, s = 1}) => (
  <g transform={`scale(${s})`} fill="none" stroke={color} strokeWidth={8} strokeLinecap="round">
    <path d="M-42 8 A42 46 0 0 1 42 8" />
    <path d="M-28 22 A28 34 0 0 1 28 22" />
    <path d="M-14 38 A14 22 0 0 1 14 38" />
    <path d="M0 -6 V52" />
    <path d="M-52 -14 A56 56 0 0 1 52 -14" />
  </g>
);
export const Envelope: React.FC<{s?: number; fill?: string}> = ({s = 1, fill = '#fff'}) => (
  <g transform={`scale(${s})`}>
    <path d={rr(-82, -54, 164, 108, 10)} fill={fill} stroke={K.ink} strokeWidth={7} />
    <path d="M-80 -50 L0 12 L80 -50" fill="none" stroke={K.ink} strokeWidth={7} strokeLinejoin="round" />
  </g>
);
export const Clock: React.FC<{s?: number}> = ({s = 1}) => {
  const f = useCurrentFrame();
  return (
    <g transform={`scale(${s})`}>
      <circle cx={0} cy={0} r={64} fill="#fff" stroke={K.ink} strokeWidth={7} />
      <path d={`M0 0 L0 -40`} stroke={K.ink} strokeWidth={7} strokeLinecap="round" transform={`rotate(${f * 4})`} />
      <path d={`M0 0 L32 0`} stroke={K.coral} strokeWidth={7} strokeLinecap="round" transform={`rotate(${f * 0.5})`} />
    </g>
  );
};
export const Robot: React.FC<{s?: number}> = ({s = 1}) => (
  <g transform={`scale(${s})`}>
    <path d="M0 -92 V-64" stroke={K.ink} strokeWidth={6} />
    <circle cx={0} cy={-98} r={9} fill={K.coral} stroke={K.ink} strokeWidth={4} />
    <path d={rr(-60, -64, 120, 100, 18)} fill="#d6ddf0" stroke={K.ink} strokeWidth={7} />
    <circle cx={-26} cy={-22} r={14} fill="#fff" stroke={K.ink} strokeWidth={5} />
    <circle cx={26} cy={-22} r={14} fill="#fff" stroke={K.ink} strokeWidth={5} />
    <circle cx={-26} cy={-22} r={5} fill={K.ink} />
    <circle cx={26} cy={-22} r={5} fill={K.ink} />
    <path d="M-26 14 H26" stroke={K.ink} strokeWidth={6} strokeLinecap="round" />
    <path d={rr(-44, 36, 88, 56, 12)} fill="#d6ddf0" stroke={K.ink} strokeWidth={7} />
  </g>
);
export const Sun: React.FC<{s?: number}> = ({s = 1}) => {
  const f = useCurrentFrame();
  return (
    <g transform={`scale(${s}) rotate(${f * 0.4})`}>
      {Array.from({length: 12}).map((_, i) => (
        <path key={i} d="M0 -74 V-104" stroke={K.sun} strokeWidth={9} strokeLinecap="round" transform={`rotate(${i * 30})`} />
      ))}
      <circle r={52} fill={K.sun} stroke={K.ink} strokeWidth={6} />
    </g>
  );
};

/** Speech bubble with tail pointing down-left. */
export const Bubble: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  at?: number;
  fill?: string;
  tail?: 'left' | 'right';
  size?: number;
  children: string;
}> = ({x, y, w, h, at = 0, fill = '#fff', tail = 'left', size = 44, children}) => {
  const tx = tail === 'left' ? 40 : w - 40;
  return (
    <Pop x={x} y={y} at={at}>
      <path
        d={`${rr(0, 0, w, h, 26)} M${tx} ${h - 2} L${tx + (tail === 'left' ? -14 : 14)} ${h + 44} L${tx + 34} ${h - 2}`}
        fill={fill}
        stroke={K.ink}
        strokeWidth={6}
        strokeLinejoin="round"
      />
      <text x={w / 2} y={h / 2 + size * 0.32} textAnchor="middle" fontFamily={HAND} fontSize={size} fill={K.ink}>
        {children}
      </text>
    </Pop>
  );
};

export const SampleTag: React.FC<{x: number; y: number; at?: number}> = ({x, y, at = 0}) => (
  <Txt x={x} y={y} size={32} color="#8a8470" at={at} rot={-3}>
    (sample data)
  </Txt>
);

/** A door with a plaque (plaque text via the `label` prop). */
export const Door: React.FC<{x: number; y: number; open?: boolean; at?: number; glow?: string; label?: string}> = ({x, y, open, at = 0, glow, label = 'SIGN IN'}) => (
  <Pop x={x} y={y} at={at}>
    {glow && <ellipse cx={0} cy={-150} rx={170} ry={230} fill={glow} opacity={0.3} />}
    <path d={rr(-90, -300, 180, 300, 18)} fill={open ? '#3a2a22' : '#c98a52'} stroke={K.ink} strokeWidth={7} />
    {!open && <path d={rr(-62, -272, 124, 110, 10)} fill="none" stroke={K.ink} strokeWidth={4} />}
    {!open && <circle cx={60} cy={-120} r={9} fill={K.sun} stroke={K.ink} strokeWidth={4} />}
    <path d={rr(-80, -352, 160, 46, 10)} fill="#fff" stroke={K.ink} strokeWidth={5} />
    <text y={-318} textAnchor="middle" fontFamily={MARKER} fontSize={32} fill={K.ink}>
      {label}
    </text>
  </Pop>
);
