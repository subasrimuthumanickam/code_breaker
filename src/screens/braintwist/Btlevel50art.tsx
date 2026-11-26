
import React from 'react';
import { Modal, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Svg, {
  Circle, Defs, Ellipse, G, Line, LinearGradient, Path, Rect, Stop,
} from 'react-native-svg';
import { Ionicons } from '@expo/vector-icons';

export const COLORS = {
  navy: '#1B2F6E',
  cream: '#FBF1DC',
  creamBorder: '#E3C79A',
  yellow: '#FFD966',
  glow: '#FFE45C',
  green: '#9ACD32',
  greenRing: '#C9EA7A',
  red: '#EF4452',
  wood: '#CC8238',
  woodDark: '#B0651F',
  woodEdge: '#8A4A18',
  woodLight: '#E3A55F',
};

const SERIF = Platform.select({ ios: 'Georgia', android: 'serif', default: 'Georgia, serif' });

const Cloud = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <G x={x} y={y}>
    <Ellipse cx={30 * s} cy={14 * s} rx={30 * s} ry={12 * s} fill="#fff" />
    <Circle cx={22 * s} cy={8 * s} r={12 * s} fill="#fff" />
    <Circle cx={40 * s} cy={6 * s} r={10 * s} fill="#fff" />
  </G>
);

export function RoomBackground({ width: w, height: h }: { width: number; height: number }) {
  const fenceTop = h * 0.66;
  const fenceBot = h * 0.82;
  const pickets = Math.ceil(w / 40) + 1;
  const sx = w * 0.82;
  const sw = w * 0.3;
  const sy = h * 0.4;
  const sh = h * 0.4;
  const rows = sh / 3;
  return (
    <Svg width={w} height={h} style={StyleSheet.absoluteFill}>
      <Defs>
        <LinearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#3FA9EC" />
          <Stop offset="1" stopColor="#9ED8F7" />
        </LinearGradient>
        <LinearGradient id="grass" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#8BD14F" />
          <Stop offset="1" stopColor="#4FAE3A" />
        </LinearGradient>
      </Defs>
      <Rect x={0} y={0} width={w} height={h} fill="url(#sky)" />

      <Cloud x={w * 0.66} y={h * 0.14} s={1.1} />
      <Cloud x={w * 0.02} y={h * 0.58} s={0.9} />
      <Cloud x={w * 0.62} y={h * 0.62} s={0.8} />

      {/* leaves hanging from the top */}
      <Ellipse cx={w * 0.14} cy={0} rx={w * 0.24} ry={34} fill="#4CAA38" />
      <Ellipse cx={w * 0.04} cy={26} rx={w * 0.12} ry={16} fill="#3E9830" />
      <Ellipse cx={w * 0.9} cy={0} rx={w * 0.26} ry={38} fill="#4CAA38" />
      <Ellipse cx={w * 0.74} cy={10} rx={w * 0.1} ry={14} fill="#3E9830" />

      {/* grass */}
      <Rect x={0} y={fenceBot - 8} width={w} height={h - fenceBot + 8} fill="url(#grass)" />

      {/* picket fence */}
      <Rect x={0} y={fenceTop + 22} width={w} height={8} fill="#E3A55F" />
      <Rect x={0} y={fenceTop + 52} width={w} height={8} fill="#E3A55F" />
      {Array.from({ length: pickets }).map((_, i) => (
        <G key={i}>
          <Path
            d={`M ${i * 40} ${fenceBot} L ${i * 40} ${fenceTop + 10} L ${i * 40 + 15} ${fenceTop - 8} L ${i * 40 + 30} ${fenceTop + 10} L ${i * 40 + 30} ${fenceBot} Z`}
            fill="#F4C27E"
            stroke="#C98A3F"
            strokeWidth={2}
          />
          <Circle cx={i * 40 + 15} cy={fenceTop + 26} r={2} fill="#B9763A" />
        </G>
      ))}

      {/* bookshelf (right edge) */}
      <G>
        <Rect x={sx + 18} y={sy - 24} width={44} height={24} fill="#D9893E" />
        <Path d={`M ${sx + 26} ${sy - 24} Q ${sx + 18} ${sy - 62} ${sx + 34} ${sy - 80} Q ${sx + 42} ${sy - 50} ${sx + 40} ${sy - 24} Z`} fill="#4FAE3A" />
        <Path d={`M ${sx + 40} ${sy - 24} Q ${sx + 44} ${sy - 70} ${sx + 58} ${sy - 74} Q ${sx + 60} ${sy - 44} ${sx + 52} ${sy - 24} Z`} fill="#3E9830" />
        <Rect x={sx} y={sy} width={sw} height={sh} fill="#E3A55F" stroke="#B9763A" strokeWidth={4} />
        {[0, 1, 2].map((r) => (
          <Rect key={r} x={sx} y={sy + rows * r} width={sw} height={8} fill="#C98A3F" />
        ))}
        <Rect x={sx + 10} y={sy + 20} width={16} height={rows - 28} fill="#2AA7A0" />
        <Rect x={sx + 28} y={sy + 12} width={16} height={rows - 20} fill="#E86FAE" />
        <Rect x={sx + 46} y={sy + 20} width={16} height={rows - 28} fill="#8E7CD8" />
        <Rect x={sx + 10} y={sy + rows + 18} width={16} height={rows - 26} fill="#E04848" />
        <Rect x={sx + 28} y={sy + rows + 24} width={14} height={rows - 32} fill="#3F7FD6" />
        <Rect x={sx + 44} y={sy + rows + 14} width={20} height={rows - 22} fill="#4DAA4A" />
        <Rect x={sx + 10} y={sy + rows * 2 + 18} width={18} height={rows - 26} fill="#F2C14E" />
        <Rect x={sx + 30} y={sy + rows * 2 + 10} width={18} height={rows - 18} fill="#3F7FD6" />
        <Rect x={sx + 50} y={sy + rows * 2 + 22} width={14} height={rows - 30} fill="#E8903A" />
      </G>

      {/* leafy plant + smiling bush (left) */}
      <Ellipse cx={14} cy={h * 0.72} rx={22} ry={64} fill="#59B941" />
      <Ellipse cx={44} cy={h * 0.76} rx={14} ry={46} fill="#4AA836" />
      <Rect x={-8} y={h * 0.79} width={64} height={34} rx={16} fill="#FFF3F3" />
      <Circle cx={18} cy={h * 0.79 + 15} r={2.4} fill="#444" />
      <Circle cx={36} cy={h * 0.79 + 15} r={2.4} fill="#444" />
      <Circle cx={12} cy={h * 0.79 + 21} r={4} fill="#F7B6B6" />
      <Circle cx={42} cy={h * 0.79 + 21} r={4} fill="#F7B6B6" />
      <Path d={`M 24 ${h * 0.79 + 20} Q 27 ${h * 0.79 + 25} 30 ${h * 0.79 + 20}`} stroke="#444" strokeWidth={1.6} fill="none" />

      {/* flowers */}
      {[0.5, 0.74, 0.9].map((p, i) => (
        <G key={i}>
          <Circle cx={w * p} cy={fenceBot + 22 + (i % 2) * 6} r={6} fill="#fff" />
          <Circle cx={w * p} cy={fenceBot + 22 + (i % 2) * 6} r={2.5} fill="#F2C14E" />
        </G>
      ))}
    </Svg>
  );
}

/** wooden LEVEL sign hanging on chains */
export function LevelSign({ level }: { level: number }) {
  return (
    <View style={s.signWrap}>
      <View style={[s.chain, { left: 16 }]} />
      <View style={[s.chain, { right: 16 }]} />
      <View style={s.sign}>
        <Text style={s.arrow}>‹</Text>
        <Text style={s.signText}>LEVEL {level}</Text>
        <Text style={s.arrow}>›</Text>
      </View>
    </View>
  );
}

/** cream pill with the question */
export function QuestionPill({ text }: { text: string }) {
  return (
    <View style={s.pill}>
      <Text style={s.pillArrow}>‹</Text>
      <Text style={s.pillText}>{text}</Text>
      <Text style={s.pillArrow}>›</Text>
    </View>
  );
}

/** hint counter: cream pill + bulb peeking out */
export function HintCounter({ value }: { value: number }) {
  return (
    <View style={s.counterWrap}>
      <View style={s.counter}>
        <Text style={s.counterText}>{value}</Text>
      </View>
      <Ionicons name="bulb" size={26} color="#FFFFFF" style={s.counterBulb} />
    </View>
  );
}

/** round wooden ring with a cream centre (like the answer circles of level 1) */
export function WoodCircle({ d, children }: { d: number; children?: React.ReactNode }) {
  return (
    <View style={[s.ring, { width: d, height: d, borderRadius: d / 2 }]}>
      <View style={[s.ringInner, { borderRadius: d / 2 }]}>{children}</View>
    </View>
  );
}

/** wood plank holding the switches */
export function Plank({ children }: { children?: React.ReactNode }) {
  return <View style={s.plank}>{children}</View>;
}

/** wooden bottom panel with screws */
export function WoodPanel({ children, height }: { children?: React.ReactNode; height: number }) {
  return (
    <View style={[s.panel, { height }]}>
      <View style={[s.screw, { top: 10, left: 14 }]} />
      <View style={[s.screw, { top: 10, right: 14 }]} />
      <View style={[s.screw, { bottom: 10, left: 14 }]} />
      <View style={[s.screw, { bottom: 10, right: 14 }]} />
      {children}
    </View>
  );
}

/** HINTS popup */
export function HintsModal({ visible, hints, onClose }: { visible: boolean; hints: string[]; onClose: () => void }) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={s.overlay}>
        <View style={s.card}>
          <Text style={s.cardTitle}>HINTS</Text>
          <Pressable style={s.close} onPress={onClose} hitSlop={10}>
            <Ionicons name="close" size={22} color="#E8453C" />
          </Pressable>
          <ScrollView style={{ maxHeight: 320 }} showsVerticalScrollIndicator={false}>
            {hints.length === 0 && <Text style={s.empty}>No hints yet. Tap the search button for a hint.</Text>}
            {hints.map((t, i) => (
              <View key={i} style={s.hintRow}>
                <View style={s.num}>
                  <Text style={s.numText}>{i + 1}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={s.hintTitle}>Hint {i + 1}</Text>
                  <Text style={s.hintBody}>{t}</Text>
                </View>
              </View>
            ))}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

/** Light bulb (outline when off, yellow + glow when on) */
export function Bulb({ on, size = 80 }: { on: boolean; size?: number }) {
  const h = size * 1.4;
  return (
    <Svg width={size} height={h} viewBox="0 0 100 140">
      {on && (
        <G>
          <Circle cx={50} cy={52} r={52} fill={COLORS.glow} opacity={0.35} />
          {[0, 40, 80, 120, 160, 200, 240, 280, 320].map((a) => (
            <Line
              key={a}
              x1={50 + 56 * Math.cos((a * Math.PI) / 180)}
              y1={52 + 56 * Math.sin((a * Math.PI) / 180)}
              x2={50 + 68 * Math.cos((a * Math.PI) / 180)}
              y2={52 + 68 * Math.sin((a * Math.PI) / 180)}
              stroke="#F5B800"
              strokeWidth={4}
              strokeLinecap="round"
            />
          ))}
        </G>
      )}
      <Path
        d="M50 6 C22 6 8 28 8 50 C8 68 20 78 28 90 L28 98 L72 98 L72 90 C80 78 92 68 92 50 C92 28 78 6 50 6 Z"
        fill={on ? COLORS.glow : '#FFFFFF'}
        stroke="#1A1A1A"
        strokeWidth={3.5}
        strokeLinejoin="round"
      />
      <Path
        d="M38 98 L38 66 C30 58 34 50 42 56 L50 64 L58 56 C66 50 70 58 62 66 L62 98"
        fill="none"
        stroke={on ? '#E08A00' : '#1A1A1A'}
        strokeWidth={3}
        strokeLinecap="round"
      />
      <Rect x={28} y={98} width={44} height={9} rx={4} fill={on ? '#F2F2F2' : '#fff'} stroke="#1A1A1A" strokeWidth={3} />
      <Rect x={30} y={109} width={40} height={9} rx={4} fill={on ? '#F2F2F2' : '#fff'} stroke="#1A1A1A" strokeWidth={3} />
      <Rect x={34} y={120} width={32} height={9} rx={4} fill={on ? '#F2F2F2' : '#fff'} stroke="#1A1A1A" strokeWidth={3} />
    </Svg>
  );
}

/** Wall switch plate */
export function WallSwitch({ on, onPress, size = 66 }: { on: boolean; onPress: () => void; size?: number }) {
  return (
    <Pressable onPress={onPress} style={[s.plate, { width: size, height: size * 0.82 }]}>
      <View style={[s.rockerSlot, { width: size * 0.38, height: size * 0.56 }]}>
        <View
          style={[
            s.rocker,
            { backgroundColor: on ? '#7BD34A' : '#F2F2F2', top: on ? 2 : undefined, bottom: on ? undefined : 2 },
          ]}
        />
      </View>
    </Pressable>
  );
}

const s = StyleSheet.create({
  signWrap: { alignItems: 'center', paddingTop: 22 },
  chain: { position: 'absolute', top: -6, width: 5, height: 30, backgroundColor: '#6F6F75', borderRadius: 3 },
  sign: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.woodDark, borderColor: '#8A4A18',
    borderWidth: 3, borderRadius: 6, paddingHorizontal: 14, paddingVertical: 6, elevation: 5,
  },
  signText: {
    color: '#fff', fontWeight: '900', fontSize: 24, marginHorizontal: 6,
    textShadowColor: 'rgba(0,0,0,0.35)', textShadowOffset: { width: 1, height: 2 }, textShadowRadius: 1,
  },
  arrow: { color: '#FFC83D', fontSize: 26, fontWeight: '900', marginTop: -3 },
  pill: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', alignSelf: 'center',
    backgroundColor: '#FBF1DC', borderRadius: 30, borderWidth: 2, borderColor: COLORS.creamBorder,
    paddingHorizontal: 16, paddingVertical: 12, marginHorizontal: 14, width: '90%',
  },
  pillText: { flex: 1, textAlign: 'center', fontSize: 20, fontStyle: 'italic', color: COLORS.navy, fontFamily: SERIF },
  pillArrow: { color: '#F5A623', fontSize: 28, fontWeight: '900' },
  counterWrap: { marginTop: 24, marginRight: 4 },
  counter: {
    backgroundColor: '#FBF1DC', borderRadius: 18, borderWidth: 2, borderColor: COLORS.creamBorder,
    paddingHorizontal: 20, paddingVertical: 3, minWidth: 70, alignItems: 'center',
  },
  counterText: { fontSize: 20, fontWeight: '900', color: '#111' },
  counterBulb: { position: 'absolute', right: -8, top: -14 },
  ring: {
    backgroundColor: '#D98B3D', borderWidth: 4, borderColor: '#A8601F', padding: 5,
    elevation: 4, shadowColor: '#000', shadowOpacity: 0.2, shadowRadius: 4, shadowOffset: { width: 0, height: 3 },
  },
  ringInner: {
    flex: 1, backgroundColor: '#FBF1DC', borderWidth: 2, borderColor: '#C98A3F',
    alignItems: 'center', justifyContent: 'center',
  },
  plank: {
    flexDirection: 'row', alignSelf: 'center', backgroundColor: '#E3A55F', borderWidth: 4, borderColor: '#B9763A',
    borderRadius: 18, paddingHorizontal: 10, paddingVertical: 12, elevation: 4,
  },
  panel: {
    width: '96%', backgroundColor: COLORS.wood, borderRadius: 26, borderWidth: 4, borderColor: COLORS.woodEdge,
    flexDirection: 'row', justifyContent: 'space-evenly', alignItems: 'center', elevation: 8,
  },
  screw: { position: 'absolute', width: 8, height: 8, borderRadius: 4, backgroundColor: '#6B3A12' },
  plate: {
    backgroundColor: '#A9A9AD', borderRadius: 6, borderWidth: 2, borderColor: '#6E6E73',
    alignItems: 'center', justifyContent: 'center', elevation: 3,
  },
  rockerSlot: { backgroundColor: '#7A7A80', borderRadius: 7, borderWidth: 2, borderColor: '#5A5A60' },
  rocker: { position: 'absolute', left: 2, right: 2, height: '52%', borderRadius: 5, borderWidth: 1.5, borderColor: '#555' },
  // hints modal
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.55)', alignItems: 'center', justifyContent: 'center' },
  card: {
    width: '88%', maxWidth: 420, backgroundColor: '#FAF0DE', borderRadius: 26, borderWidth: 6,
    borderColor: '#F0A33A', padding: 18, paddingTop: 16,
  },
  cardTitle: { textAlign: 'center', fontSize: 30, fontWeight: '900', color: COLORS.navy, marginBottom: 14 },
  close: {
    position: 'absolute', right: 14, top: 14, width: 38, height: 38, borderRadius: 19,
    backgroundColor: '#FFD966', borderWidth: 3, borderColor: '#3A2A12', alignItems: 'center', justifyContent: 'center',
  },
  empty: { textAlign: 'center', color: COLORS.navy, fontFamily: SERIF, fontStyle: 'italic', fontSize: 17, paddingVertical: 14 },
  hintRow: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFFAF0', borderRadius: 20,
    borderWidth: 3, borderColor: '#3CC85A', padding: 12, marginBottom: 10,
  },
  num: {
    width: 52, height: 52, borderRadius: 26, backgroundColor: '#C0712A', alignItems: 'center',
    justifyContent: 'center', marginRight: 14,
  },
  numText: { color: '#fff', fontSize: 30, fontWeight: '900' },
  hintTitle: { color: '#B8651B', fontWeight: '900', fontSize: 18, marginBottom: 2 },
  hintBody: { color: COLORS.navy, fontFamily: SERIF, fontStyle: 'italic', fontSize: 17, lineHeight: 22 },
});