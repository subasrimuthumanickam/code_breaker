
import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Animated,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import Svg, { Rect, Path, Circle, Ellipse, Polygon, G } from 'react-native-svg';
import { Icon } from './Art';
import { F, INK, Stage, Coin, loop } from './BTShared';
import {
  startLevel31,
  answerLevel31,
  hintLevel31,
  skipLevel31,
  rewardLevel31,
  Level31Data,
  BASE_URL,
} from './Btlevel31api';

interface Props {
  playerId: any;
  hints: number;
  setHints?: (v: number) => void;
  onHints?: (v: number) => void;
  onExit?: () => void;
  onComplete?: (r: any) => void;
}

const NAVY = '#10245e';
const SKY = '#46b6f3';
const ORANGE = '#e8912e';
const WOOD = '#e8912e';
const WOOD_DARK = '#b5651d';
const CREAM = '#faf0e2';

// the hint is always this sentence
const FIXED_HINT = 'Read the sentence carefully.';

// full alphabet, always shown (no "..." truncation)
const ALPHA_ROWS = ['ABCDEFGHIJKLM', 'NOPQRSTUVWXYZ'];

// Level-3 theme background (colors sampled from the Level 3 screenshot)
const Cloud = ({ style }: any) => (
  <View style={[{ position: 'absolute', width: 80, height: 34 }, style]}>
    <View style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 18, borderRadius: 9, backgroundColor: '#fff' }} />
    <View style={{ position: 'absolute', bottom: 6, left: 10, width: 30, height: 24, borderRadius: 14, backgroundColor: '#fff' }} />
    <View style={{ position: 'absolute', bottom: 6, left: 32, width: 34, height: 30, borderRadius: 17, backgroundColor: '#fff' }} />
  </View>
);

const Flower = ({ style }: any) => (
  <View style={[{ position: 'absolute', width: 26, height: 26, borderRadius: 13, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' }, style]}>
    <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: '#ffd33d' }} />
  </View>
);

const Blade = ({ style }: any) => (
  <View style={[{ position: 'absolute', width: 8, height: 22, borderTopLeftRadius: 8, borderTopRightRadius: 8, backgroundColor: '#4fae35' }, style]} />
);

// little cream radish-creature with green leaves (bottom-left, behind the fence)
const Sprout = ({ style }: any) => (
  <View style={[{ position: 'absolute', width: 64, height: 80 }, style]}>
    <View style={{ position: 'absolute', top: 0, left: 8, width: 22, height: 48, borderRadius: 14, backgroundColor: '#8fd36a', transform: [{ rotate: '-18deg' }] }} />
    <View style={{ position: 'absolute', top: -4, left: 22, width: 24, height: 52, borderRadius: 14, backgroundColor: '#7ccb55' }} />
    <View style={{ position: 'absolute', top: 0, right: 6, width: 22, height: 48, borderRadius: 14, backgroundColor: '#8fd36a', transform: [{ rotate: '18deg' }] }} />
    <View style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 38, borderRadius: 19, backgroundColor: '#fbf3e3', alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 12 }}>
      <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: '#f6a3a8' }} />
      <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: '#f6a3a8' }} />
    </View>
  </View>
);

const Meadow = () => (
  <Svg
    pointerEvents="none"
    width="100%"
    height="100%"
    viewBox="0 0 942 1669"
    preserveAspectRatio="xMidYMid slice"
    style={StyleSheet.absoluteFill}
  >
    <Rect width="942" height="1669" fill="#46b6f3" />

    {/* matching reference: blue sky, leafy top corners, and clouds */}
    <Ellipse cx="60" cy="10" rx="170" ry="100" fill="#4aae3a" />
    <Ellipse cx="120" cy="-10" rx="150" ry="90" fill="#5bbb43" />
    <Ellipse cx="810" cy="5" rx="210" ry="100" fill="#58b843" />
    <Ellipse cx="760" cy="-15" rx="150" ry="85" fill="#66c64a" />
    <G fill="#fff">
      <Ellipse cx="850" cy="245" rx="70" ry="26" />
      <Ellipse cx="825" cy="229" rx="38" ry="26" />
      <Ellipse cx="872" cy="233" rx="30" ry="22" />
      <Ellipse cx="50" cy="985" rx="63" ry="23" />
      <Ellipse cx="25" cy="969" rx="34" ry="23" />
      <Ellipse cx="67" cy="974" rx="27" ry="20" />
    </G>

    {/* rolling garden hills */}
    <Ellipse cx="150" cy="1160" rx="300" ry="150" fill="#9ad95f" />
    <Ellipse cx="640" cy="1210" rx="420" ry="120" fill="#6cc13a" />
    <Ellipse cx="900" cy="1170" rx="200" ry="110" fill="#5fb832" />

    {/* picket fence */}
    {Array.from({ length: 11 }).map((_, i) => {
      const x = -10 + i * 90;
      return (
        <G key={i}>
          <Polygon points={`${x},1130 ${x + 33},1098 ${x + 66},1130`} fill="#f0b563" stroke="#c98a3e" strokeWidth="3" />
          <Rect x={x} y="1130" width="66" height="105" fill="#f0b563" stroke="#c98a3e" strokeWidth="3" />
        </G>
      );
    })}
    <Rect x="0" y="1160" width="942" height="20" fill="#f4c27a" stroke="#c98a3e" strokeWidth="3" />
    <Rect x="0" y="1208" width="942" height="16" fill="#f4c27a" stroke="#c98a3e" strokeWidth="3" />

    {/* bookshelf and plant on the right */}
    <G>
      <Rect x="780" y="650" width="162" height="575" fill="#eaa24f" />
      <Rect x="796" y="666" width="146" height="545" fill="#dc9d4f" />
      <Rect x="780" y="840" width="162" height="16" fill="#f2b866" />
      <Rect x="780" y="1030" width="162" height="16" fill="#f2b866" />
      <Rect x="780" y="650" width="162" height="16" fill="#f2b866" />
      <Rect x="810" y="710" width="36" height="130" fill="#2a9d9d" />
      <Rect x="850" y="690" width="34" height="150" fill="#f06ba8" />
      <Rect x="888" y="715" width="40" height="125" fill="#8a63da" />
      <Rect x="805" y="915" width="30" height="115" fill="#e5484d" />
      <Rect x="840" y="890" width="24" height="140" fill="#3b82e0" />
      <Rect x="868" y="910" width="38" height="120" fill="#4caf50" />
      <Rect x="810" y="1095" width="34" height="120" fill="#f5c518" />
      <Rect x="848" y="1065" width="40" height="150" fill="#2c6fdc" />
    </G>

    {/* left sprout friend */}
    <G>
      <Ellipse cx="70" cy="1140" rx="20" ry="56" transform="rotate(-25 70 1198)" fill="#5cb85c" />
      <Ellipse cx="70" cy="1140" rx="22" ry="62" fill="#6cc56a" />
      <Ellipse cx="70" cy="1140" rx="20" ry="56" transform="rotate(25 70 1198)" fill="#5cb85c" />
      <Rect x="10" y="1195" width="120" height="78" rx="36" fill="#fdf1ea" />
      <Ellipse cx="38" cy="1240" rx="11" ry="7" fill="#f6a5ae" />
      <Ellipse cx="102" cy="1240" rx="11" ry="7" fill="#f6a5ae" />
      <Circle cx="55" cy="1230" r="4.5" fill="#3a2a2a" />
      <Circle cx="85" cy="1230" r="4.5" fill="#3a2a2a" />
    </G>

    {/* foreground meadow */}
    <Path d="M0 1285 C140 1230 300 1255 470 1245 C650 1233 800 1205 942 1185 L942 1669 L0 1669 Z" fill="#74d13c" />

    {/* flowers */}
    <G>
      <Circle cx="885" cy="1215" r="22" fill="#fff" />
      <Circle cx="885" cy="1215" r="10" fill="#ffd33d" />
      <Circle cx="735" cy="1642" r="24" fill="#fff" />
      <Circle cx="735" cy="1642" r="10" fill="#ffd33d" />
      <Circle cx="200" cy="1642" r="24" fill="#fff" />
      <Circle cx="200" cy="1642" r="10" fill="#ffd33d" />
    </G>
  </Svg>
);

const Round = ({ n, onPress }: any) => (
  <TouchableOpacity onPress={onPress} style={s.round}>
    <Icon n={n} s={16} />
  </TouchableOpacity>
);

const Btlevel31screen: React.FC<Props> = ({ playerId, hints, setHints, onHints, onExit, onComplete }) => {
  const [data, setData] = useState<Level31Data | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [answer, setAnswer] = useState('');
  const [note, setNote] = useState('');
  const [noteOk, setNoteOk] = useState(false);
  const [solved, setSolved] = useState(false);
  const [clue, setClue] = useState('');
  const [showClue, setShowClue] = useState(false);
  const busy = useRef(false);
  const shake = useRef(new Animated.Value(0)).current;
  const sway = useRef(new Animated.Value(0)).current;
  const cardIn = useRef(new Animated.Value(0)).current;

  const updateHints = (v: number) => {
    setHints?.(v);
    onHints?.(v);
  };

  const flash = (m: string, ok = false) => {
    setNote(m);
    setNoteOk(ok);
    setTimeout(() => setNote(''), 1800);
  };

  const doShake = () =>
    Animated.sequence([10, -10, 6, -6, 0].map((v) => Animated.timing(shake, { toValue: v, duration: 55, useNativeDriver: true }))).start();

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const d = await startLevel31(playerId);
      setData(d);
      setSolved(d.progress.solved);
      if (typeof d.hints === 'number') updateHints(d.hints);
    } catch (e: any) {
      console.log('[Level31] load failed:', e?.url || BASE_URL, e?.message);
      setError('Server connect aagala.\n' + (e?.url || BASE_URL) + '\n' + (e?.message || ''));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [playerId]);

  useEffect(() => {
    loop(sway, 1800);
  }, []);

  useEffect(() => {
    if (data) Animated.spring(cardIn, { toValue: 1, friction: 6, tension: 70, useNativeDriver: true }).start();
  }, [!!data]);

  const swayR = sway.interpolate({ inputRange: [0, 1], outputRange: ['-1.5deg', '1.5deg'] }),
    cardY = cardIn.interpolate({ inputRange: [0, 1], outputRange: [-16, 0] });

  const check = async () => {
    const text = answer.trim();
    if (!text || solved || busy.current) return;
    busy.current = true;
    try { 
      const r = await answerLevel31(playerId, text);
      if (r.correct) {
        setSolved(true);
        flash('Correct! 🎉', true);
        setTimeout(() => onComplete?.({ correct: true, attempts: r.attempts, skipped: false }), 1100);
      } else {
        doShake();
        flash('Not quite. Try again!');
      }
    } catch (e: any) {
      flash('Network error');
    } finally {
      busy.current = false;
    }
  };

  // search icon: backend still deducts/validates hints, but the text shown is always FIXED_HINT
  const clueBtn = async () => {
    if (!data || busy.current || solved) return;
    busy.current = true;
    try {
      const r = await hintLevel31(playerId);
      updateHints(r.hints);
      setClue(FIXED_HINT);
      setShowClue(true);
    } catch (e: any) {
      flash(e?.status === 402 ? 'Not enough hints' : 'Network error');
    } finally {
      busy.current = false;
    }
  };

  const reward = async () => {
    if (busy.current || solved) return;
    busy.current = true;
    try {
      const r = await rewardLevel31(playerId);
      updateHints(r.hints);
      flash('+' + r.added + ' hints', true);
    } catch (e: any) {
      flash('Network error');
    } finally {
      busy.current = false;
    }
  };

  const skip = async () => {
    if (!data || busy.current || solved) return;
    if ((Number(hints) || 0) < data.skipCost) {
      flash(`Need ${data.skipCost} hints. You have ${Number(hints) || 0}.`);
      return;
    }
    busy.current = true;
    try {
      const r = await skipLevel31(playerId);
      updateHints(r.hints);
      setSolved(true);
      onComplete?.({ skipped: true, attempts: r.attempts });
    } catch (e: any) {
      flash(e?.status === 402 ? 'Not enough hints' : 'Network error');
    } finally {
      busy.current = false;
    }
  };

  if (loading) {
    return (
      <Stage bg={SKY}>
        <View style={s.wall}>
          <Meadow />
          <View style={[s.board, { justifyContent: 'center' }]}>
            <ActivityIndicator size="large" color="#F28C28" />
          </View>
        </View>
      </Stage>
    );
  }

  if (error || !data) {
    return (
      <Stage bg={SKY}>
        <View style={s.wall}>
          <Meadow />
          <View style={[s.board, { justifyContent: 'center', paddingHorizontal: 20 }]}>
            <Text style={s.errorText}>{error || 'No data'}</Text>
            <TouchableOpacity style={[s.checkBtn, { marginTop: 16 }]} onPress={load}>
              <Text style={s.checkText}>RETRY</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[s.checkBtn, { marginTop: 10, backgroundColor: ORANGE }]} onPress={onExit}>
              <Text style={s.checkText}>HOME</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Stage>
    );
  }

  return (
    <Stage bg={SKY}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={s.wall}>
          <Meadow />
          <View style={s.board}>
            {/* top bar */}
            <View style={s.top}>
              <View style={s.topL}>
                <Round n="home" onPress={onExit} />
                <Round n="gear" />
              </View>
              <Animated.View style={[s.signWrap, { transform: [{ rotate: swayR }] }]}>
                <View style={[s.string, { left: 26 }]} />
                <View style={[s.string, { right: 26 }]} />
                <View style={s.sign}>
                  <Text style={s.arrow}>{'<'}</Text>
                  <Text style={s.signt}>LEVEL 31</Text>
                  <Text style={s.arrow}>{'>'}</Text>
                </View>
              </Animated.View>
              <View style={s.topR}>
                <View style={s.bpill}>
                  <Text style={s.bpt}>{Number(hints) || 0}</Text>
                  <View style={{ position: 'absolute', right: -14, top: -10 }}>
                    <Icon n="bulb" s={34} />
                  </View>
                </View>
              </View>
            </View>

            {/* notebook card: question + full alphabet */}
            <Animated.View style={{ width: '100%', alignItems: 'center', marginTop: 26, opacity: cardIn, transform: [{ translateY: cardY }] }}>
              <View style={s.card}>
                <View style={s.dots}>
                  {Array.from({ length: 7 }).map((_, i) => (
                    <View key={i} style={s.dot} />
                  ))}
                </View>

                <View style={s.qWrap}>
                  <Text style={s.q}>{data.question}</Text>
                </View>

                <View style={s.lines}>
                  {ALPHA_ROWS.map((row, i) => (
                    <View key={i} style={s.alphaRow}>
                      {row.split('').map((ch) => (
                        <Text key={ch} style={s.alphaCh}>
                          {ch}
                        </Text>
                      ))}
                    </View>
                  ))}
                </View>
              </View>
            </Animated.View>

            {/* answer box */}
            <Animated.View style={{ width: '100%', alignItems: 'center', marginTop: 18, transform: [{ translateX: shake }] }}>
              <View style={s.answerRow}>
                <TextInput
                  style={s.input}
                  value={answer}
                  onChangeText={setAnswer}
                  placeholder="Type your answer..."
                  placeholderTextColor="#B9B2A0"
                  autoCapitalize="none"
                  autoCorrect={false}
                  returnKeyType="done"
                  editable={!solved}
                  onSubmitEditing={check}
                />
                <TouchableOpacity style={[s.checkBtn, (solved || !answer.trim()) && { opacity: 0.5 }]} onPress={check} disabled={solved}>
                  <Text style={s.checkText}>CHECK</Text>
                </TouchableOpacity>
              </View>
              <Text style={[s.note, noteOk && { color: '#2e8b3d' }]}>{note}</Text>
            </Animated.View>
          </View>

          {/* bottom wooden panel: search / video / skip */}
          <View style={s.panel}>
            <View style={[s.bolt, { top: 6, left: 8 }]} />
            <View style={[s.bolt, { top: 6, right: 8 }]} />
            <View style={[s.bolt, { bottom: 6, left: 8 }]} />
            <View style={[s.bolt, { bottom: 6, right: 8 }]} />

            <View style={s.btnCol}>
              <TouchableOpacity style={s.ringCream} activeOpacity={0.85} onPress={clueBtn}>
                <View style={s.circleGreen}>
                  <Icon n="search" s={32} />
                </View>
              </TouchableOpacity>
              <View style={s.badge}>
                <Icon n="bulb" s={13} />
                <Text style={s.badgeT}>FREE</Text>
              </View>
            </View>

            <View style={s.btnCol}>
              <TouchableOpacity style={s.ringCream} activeOpacity={0.85} onPress={reward}>
                <Icon n="film" s={36} />
              </TouchableOpacity>
              <View style={s.badge}>
                <Coin s={12} />
                <Text style={s.badgeT}>+{data.videoReward}</Text>
              </View>
            </View>

            <View style={s.btnCol}>
              <TouchableOpacity style={s.ringCream} activeOpacity={0.85} onPress={skip}>
                <View style={s.circleRed}>
                  <Icon n="play" s={30} />
                </View>
              </TouchableOpacity>
              <View style={s.badge}>
                <Icon n="bulb" s={13} />
                <Text style={s.badgeT}>{data.skipCost}</Text>
              </View>
            </View>
          </View>

          {/* HINT popup */}
          {showClue && (
            <View style={s.overlay}>
              <View style={s.clueCard}>
                <TouchableOpacity style={s.closeBtn} activeOpacity={0.85} onPress={() => setShowClue(false)}>
                  <Text style={s.closeT}>✕</Text>
                </TouchableOpacity>
                <Text style={s.clueTitle}>HINTS</Text>
                <View style={s.clueRow}>
                  <View style={s.clueNum}>
                    <Text style={s.clueNumT}>1</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={s.clueHead}>Hint 1</Text>
                    <Text style={s.clueBody}>{clue}</Text>
                  </View>
                </View>
              </View>
            </View>
          )}
        </View>
      </KeyboardAvoidingView>
    </Stage>
  );
};

export default Btlevel31screen;

const s = StyleSheet.create({
  wall: { flex: 1, backgroundColor: SKY, overflow: 'hidden' },
  board: { flex: 1, alignItems: 'center', paddingTop: 30, paddingBottom: 134 },
  errorText: { fontFamily: F, fontSize: 16, color: NAVY, fontWeight: 'bold', textAlign: 'center' },

  cloud: { position: 'absolute', backgroundColor: '#fff', borderRadius: 20, opacity: 0.95 },

  top: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', marginTop: 6, paddingHorizontal: 8, width: '100%' },
  topL: { flexDirection: 'row', gap: 6, minWidth: 80, marginTop: 10 },
  topR: { minWidth: 80, alignItems: 'flex-end', marginTop: 14, paddingRight: 14 },
  round: { width: 30, height: 30, borderRadius: 15, backgroundColor: '#fbc02d', borderWidth: 2, borderColor: '#c98a10', alignItems: 'center', justifyContent: 'center' },
                                   
  signWrap: { alignItems: 'center', paddingTop: 14 },
  string: { position: 'absolute', top: -10, width: 3, height: 26, backgroundColor: '#8a8a8a', borderRadius: 2 },
  sign: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: '#bd6b29', borderWidth: 3, borderColor: '#a85a1f', borderRadius: 8, paddingHorizontal: 14, paddingVertical: 6, elevation: 6, shadowColor: '#000', shadowOpacity: 0.25, shadowRadius: 4, shadowOffset: { width: 0, height: 3 } },
  signt: { fontFamily: F, fontSize: 22, fontWeight: 'bold', color: '#fff' },
  arrow: { fontFamily: F, fontSize: 20, fontWeight: '900', color: '#ffc83d' },

  bpill: { backgroundColor: '#faf0e2', borderRadius: 16, height: 30, minWidth: 58, paddingLeft: 12, paddingRight: 18, justifyContent: 'center', borderWidth: 2, borderColor: '#e6e6e6' },
  bpt: { fontFamily: F, fontSize: 18, fontWeight: 'bold', color: INK },

  // notebook card, Level-2 style (orange wood border, cream page)
  card: { width: '92%', maxWidth: 400, backgroundColor: CREAM, borderWidth: 6, borderColor: ORANGE, borderRadius: 26, paddingHorizontal: 12, paddingBottom: 16, paddingTop: 10, elevation: 4 },
  dots: { flexDirection: 'row', justifyContent: 'space-around', marginBottom: 10 },
  dot: { width: 14, height: 14, borderRadius: 7, backgroundColor: '#cd8b3f' },

  qWrap: { backgroundColor: '#faf0e2', borderWidth: 2, borderColor: '#f0d9b0', borderRadius: 20, paddingVertical: 10, paddingHorizontal: 16, width: '100%' },
  q: { fontFamily: F, fontSize: 17, fontWeight: 'bold', color: NAVY, textAlign: 'center' },

  lines: { width: '100%', marginTop: 16, gap: 12 },
  alphaRow: { flexDirection: 'row', width: '100%' },
  alphaCh: { flex: 1, fontFamily: F, fontSize: 20, fontWeight: '900', color: NAVY, textAlign: 'center' },

  answerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, width: '94%', maxWidth: 380 },
  input: { flex: 1, height: 50, borderWidth: 3, borderColor: '#F3C14B', borderRadius: 14, backgroundColor: '#fff', paddingHorizontal: 14, fontSize: 18, fontWeight: '700', color: NAVY },
  checkBtn: { backgroundColor: '#7CC043', paddingHorizontal: 18, paddingVertical: 13, borderRadius: 14 },
  checkText: { color: '#fff', fontWeight: '900', fontSize: 16 },
  note: { marginTop: 10, minHeight: 22, fontFamily: F, fontSize: 16, fontWeight: 'bold', color: '#c0392b', textAlign: 'center' },

  // wooden bottom panel
  panel: { position: 'absolute', left: 16, right: 16, bottom: 14, height: 112, borderRadius: 34, backgroundColor: '#eaa24f', borderWidth: 6, borderColor: '#c97b2e', flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-around', paddingTop: 8 },
  bolt: { position: 'absolute', width: 10, height: 10, borderRadius: 5, backgroundColor: '#8a4b14' },
  btnCol: { alignItems: 'center' },
  ringCream: { width: 62, height: 62, borderRadius: 31, backgroundColor: '#fbf3e3', alignItems: 'center', justifyContent: 'center' },
  circleGreen: { width: 52, height: 52, borderRadius: 26, backgroundColor: '#a4e02a', alignItems: 'center', justifyContent: 'center' },
  circleRed: { width: 50, height: 50, borderRadius: 25, backgroundColor: '#ee4558', alignItems: 'center', justifyContent: 'center' },
  badge: { flexDirection: 'row', alignItems: 'center', gap: 3, marginTop: 4, paddingHorizontal: 10, height: 22, borderRadius: 11, backgroundColor: '#6b4423' },
  badgeT: { fontFamily: F, fontSize: 13, fontWeight: '900', color: '#fff' },

  overlay: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(0,0,0,0.45)', alignItems: 'center', justifyContent: 'center', zIndex: 50 },
  clueCard: { width: '86%', maxWidth: 360, backgroundColor: '#f9efdf', borderColor: ORANGE, borderWidth: 6, borderRadius: 28, paddingHorizontal: 18, paddingTop: 18, paddingBottom: 10 },
  clueTitle: { fontFamily: F, fontSize: 28, fontWeight: '900', color: NAVY, textAlign: 'center', marginBottom: 14 },
  closeBtn: { position: 'absolute', top: -4, right: -4, width: 38, height: 38, borderRadius: 19, backgroundColor: '#ffe27a', borderWidth: 3, borderColor: ORANGE, alignItems: 'center', justifyContent: 'center', zIndex: 2 },
  closeT: { fontSize: 18, fontWeight: '900', color: '#ee4558' },
  clueRow: { flexDirection: 'row', alignItems: 'center', gap: 14, borderRadius: 22, borderWidth: 2.5, paddingVertical: 14, paddingHorizontal: 14, marginBottom: 12, backgroundColor: '#fff', borderColor: '#3ec45a' },
  clueNum: { width: 52, height: 52, borderRadius: 26, backgroundColor: '#c0702b', alignItems: 'center', justifyContent: 'center' },
  clueNumT: { fontFamily: F, fontSize: 28, fontWeight: '900', color: '#fff' },
  clueHead: { fontFamily: F, fontSize: 20, fontWeight: '900', color: '#c0702b' },
  clueBody: { fontFamily: F, fontSize: 16, fontStyle: 'italic', color: NAVY, marginTop: 2 },
});
