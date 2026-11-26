
import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator, Alert, Animated, Easing, Modal, PanResponder, Platform, Pressable,
  SafeAreaView, StatusBar, StyleSheet, Text, TouchableOpacity, View,
} from 'react-native';
import { Garden } from './Btlevel2screen';
import { Apple, Bowl } from './Btlevel44art';
import { fetchLevel44, checkLevel44, getLevel44Hint, Level44Data } from './Btlevel44api';

// play area inside the card
const AREA_W = 320;
const AREA_H = 230;
const APPLE = 58;

const SERIF = Platform.select({ ios: 'Georgia', android: 'serif', default: 'serif' });
const QUESTION_SUFFIX = 'apples in basket.';
const DEFAULT_HINT = 'Think about how to reverse the number.';

// start positions of the 6 apples (top-left corner inside the area)
const APPLE_POS = [
  { x: 262, y: 20 }, { x: 40, y: 85 }, { x: 142, y: 98 },
  { x: 240, y: 105 }, { x: 80, y: 152 }, { x: 180, y: 158 },
];
const BOWL_POS = { x: 70, y: 0, w: 170 };
// where each apple settles inside the bowl (centre point)
const SLOTS = [
  { x: 110, y: 26 }, { x: 155, y: 26 }, { x: 200, y: 26 },
  { x: 132, y: 12 }, { x: 178, y: 12 }, { x: 155, y: 0 },
];
const PLACED_SCALE = 0.62;

const FALLBACK: Level44Data = {
  level: 44, prefix: 'We need', suffix: QUESTION_SUFFIX, shownNumber: 9, appleCount: 6, hintCost: 0, skipCost: 50,
};

const inBowlZone = (cx: number, cy: number) =>
  cx > BOWL_POS.x - 5 && cx < BOWL_POS.x + BOWL_POS.w + 5 && cy > -30 && cy < 80;

type DragProps = {
  pos: { x: number; y: number };
  inZone: (cx: number, cy: number) => boolean;
  onPlace: () => { x: number; y: number };
  locked: boolean;
};

/** One apple that can be dragged into the bowl. If dropped outside, it springs back. */
function DraggableApple({ pos, inZone, onPlace, locked }: DragProps) {
  const pan = useRef(new Animated.ValueXY()).current;
  const scale = useRef(new Animated.Value(1)).current;
  const cur = useRef({ x: 0, y: 0 });
  const start = useRef({ x: 0, y: 0 });
  const placed = useRef(false);
  const [lifted, setLifted] = useState(false);
  const latest = useRef({ pos, inZone, onPlace, locked });
  latest.current = { pos, inZone, onPlace, locked };

  const finishDrag = () => {
    setLifted(false);
    const { pos: p, inZone: zone, onPlace: place } = latest.current;
    const cx = p.x + APPLE / 2 + cur.current.x;
    const cy = p.y + APPLE / 2 + cur.current.y;
    if (zone(cx, cy)) {
      const slot = place();
      placed.current = true;
      const tx = slot.x - (p.x + APPLE / 2);
      const ty = slot.y - (p.y + APPLE / 2);
      cur.current = { x: tx, y: ty };
      Animated.parallel([
        Animated.spring(pan, { toValue: { x: tx, y: ty }, friction: 6, useNativeDriver: false }),
        Animated.timing(scale, { toValue: PLACED_SCALE, duration: 250, useNativeDriver: false }),
      ]).start();
    } else {
      cur.current = { x: 0, y: 0 };
      Animated.parallel([
        Animated.spring(pan, { toValue: { x: 0, y: 0 }, friction: 6, useNativeDriver: false }),
        Animated.spring(scale, { toValue: 1, useNativeDriver: false }),
      ]).start();
    }
  };

  const responder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => !placed.current && !latest.current.locked,
      onMoveShouldSetPanResponder: () => !placed.current && !latest.current.locked,
      onPanResponderGrant: () => {
        start.current = { ...cur.current };
        setLifted(true);
        Animated.spring(scale, { toValue: 1.15, useNativeDriver: false }).start();
      },
      onPanResponderMove: (_, g) => {
        const x = start.current.x + g.dx;
        const y = start.current.y + g.dy;
        cur.current = { x, y };
        pan.setValue({ x, y });
      },
      onPanResponderRelease: finishDrag,
      onPanResponderTerminate: finishDrag,
    })
  ).current;

  return (
    <Animated.View
      {...responder.panHandlers}
      style={{
        position: 'absolute', left: pos.x, top: pos.y, zIndex: lifted ? 30 : 5,
        transform: [{ translateX: pan.x }, { translateY: pan.y }, { scale }],
      }}
    >
      <Apple size={APPLE} />
    </Animated.View>
  );
}

export default function Btlevel44screen({ playerId, hints, setHints, onExit, onWatchAd, onComplete }: any) {
  const USER_ID = String(playerId ?? 'guest');
  const bal = Number(hints) || 0;
  const tries = useRef(0);
  const [data, setData] = useState<Level44Data>(FALLBACK);
  const dataRef = useRef<Level44Data>(FALLBACK);
  const [solved, setSolved] = useState(false);
  const [busy, setBusy] = useState(false);
  const [resetKey, setResetKey] = useState(0);
  const [hintOpen, setHintOpen] = useState(false);
  const [hintText, setHintText] = useState(DEFAULT_HINT);
  const [hintBusy, setHintBusy] = useState(false);

  const flip = useRef(new Animated.Value(0)).current;
  const flippedRef = useRef(false); // false = shows 9, true = shows 6
  const placedCount = useRef(0);

  useEffect(() => {
    fetchLevel44()
      .then((d) => { dataRef.current = d; setData(d); })
      .catch(() => { dataRef.current = FALLBACK; setData(FALLBACK); }); // works offline too
  }, []);

  // 9 rotated 180deg looks exactly like 6
  const rotate = flip.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '180deg'] });

  // tap the number: 9 <-> 6
  const onTapNumber = () => {
    if (solved || busy) return;
    const next = !flippedRef.current;
    flippedRef.current = next;
    Animated.timing(flip, {
      toValue: next ? 1 : 0, duration: 600, easing: Easing.out(Easing.back(1.5)), useNativeDriver: true,
    }).start();
  };

  // all apples are in the bowl -> submit the number that is currently shown
  const finish = async () => {
    tries.current += 1;
    const answer = flippedRef.current ? 6 : dataRef.current.shownNumber;
    let correct = false;
    try {
      correct = (await checkLevel44(USER_ID, answer)).correct;
    } catch {
      correct = answer === dataRef.current.appleCount; // offline fallback
    }
    if (correct) {
      setSolved(true);
      setTimeout(() => {
        onComplete?.({ correct: true, attempts: Math.max(1, tries.current), skipped: false });
      }, 1100);
    } else {
      setTimeout(() => {
        placedCount.current = 0;
        setBusy(false);
        setResetKey((k) => k + 1); // apples go back to the start
      }, 1500);
    }
  };

  const handlePlace = () => {
    const slot = SLOTS[placedCount.current];
    placedCount.current += 1;
    if (placedCount.current === APPLE_POS.length) {
      setBusy(true);
      setTimeout(finish, 700);
    }
    return slot;
  };

  // Hint: frontend -> backend (saves to DB) -> JSON -> popup. Text only.
  const onHint = async () => {
    if (hintBusy || solved) return;
    setHintBusy(true);
    try {
      const r = await getLevel44Hint(USER_ID);
      setHintText(r.hint || DEFAULT_HINT);
      setHintOpen(true);
    } catch {
      Alert.alert('Hint unavailable', 'Could not load the hint. Please try again.');
    } finally {
      setHintBusy(false);
    }
  };

  const onSkip = () => {
    if (solved) return;
    if (bal < data.skipCost) {
      Alert.alert('Skip', `Need ${data.skipCost} hints. You have ${bal}.`);
      return;
    }
    setHints?.(bal - data.skipCost);
    onComplete?.({ skipped: true, attempts: Math.max(1, tries.current) });
  };

  return (
    <SafeAreaView style={s.root}>
      <StatusBar barStyle="light-content" />

      {/* Level 1 background */}
      <Garden />

      {/* top bar */}
      <View style={s.topRow}>
        <View style={{ flexDirection: 'row', gap: 6 }}>
          <Pressable style={s.round} onPress={onExit}><Text style={s.roundTxt}>🏠</Text></Pressable>
          <View style={s.round}><Text style={s.roundTxt}>⚙️</Text></View>
        </View>

        <View style={s.signWrap}>
          <View style={s.chains}>
            <View style={s.chain} /><View style={s.chain} />
          </View>
          <View style={s.sign}>
            <Text style={s.arrow}>‹</Text>
            <Text style={s.levelTxt}>LEVEL {data.level}</Text>
            <Text style={s.arrow}>›</Text>
          </View>
        </View>

        <View style={s.bulbPill}>
          <Text style={s.bulbTxt}>{bal}</Text>
          <Text style={{ fontSize: 20 }}>💡</Text>
        </View>
      </View>

      {/* question: "We need 9 apples in basket." (tap the number to flip it) */}
      <View style={[s.questionBar, solved && { backgroundColor: '#C9F0C2' }]}>
        <Text style={s.questionTxt}>{data.prefix} </Text>
        <TouchableOpacity activeOpacity={0.7} onPress={onTapNumber} style={s.numberBtn}>
          <Animated.Text style={[s.questionTxt, s.number, { transform: [{ rotate }] }]}>
            {data.shownNumber}
          </Animated.Text>
        </TouchableOpacity>
        <Text style={s.questionTxt}> {QUESTION_SUFFIX}</Text>
      </View>

      {/* main card: bowl + draggable apples */}
      <View style={s.card}>
        <View style={s.area}>
          <View style={{ position: 'absolute', left: BOWL_POS.x, top: BOWL_POS.y, zIndex: 1 }}>
            <Bowl width={BOWL_POS.w} />
          </View>
          {APPLE_POS.map((p, i) => (
            <DraggableApple
              key={`${i}-${resetKey}`}
              pos={p}
              inZone={inBowlZone}
              onPlace={handlePlace}
              locked={busy || solved}
            />
          ))}
        </View>
      </View>

      {/* bottom wooden panel */}
      <View style={s.mat}>
        <View style={[s.screw, { top: 9, left: 12 }]} />
        <View style={[s.screw, { top: 9, right: 12 }]} />
        <View style={[s.screw, { bottom: 9, left: 12 }]} />
        <View style={[s.screw, { bottom: 9, right: 12 }]} />

        {/* Hint */}
        <View style={s.matItem}>
          <Pressable
            style={[s.circle, { backgroundColor: '#8DB63C', borderColor: '#E8DFC9' }, hintBusy && { opacity: 0.6 }]}
            onPress={onHint}
            disabled={hintBusy}
          >
            {hintBusy ? <ActivityIndicator color={NAVY} /> : <Text style={{ fontSize: 28 }}>🔍</Text>}
          </Pressable>
          <View style={[s.chip, { opacity: 0 }]}><Text style={s.chipTxt}>.</Text></View>
        </View>

        {/* Watch video */}
        <View style={s.matItem}>
          <Pressable style={[s.circle, { backgroundColor: '#E8DFC9', borderColor: '#E8DFC9' }]} onPress={onWatchAd}>
            <View style={s.videoBox}><Text style={{ color: '#7B5BD6', fontSize: 14 }}>▶</Text></View>
          </Pressable>
          <View style={s.chip}><Text style={s.chipTxt}>🪙 +75</Text></View>
        </View>

        {/* Skip */}
        <View style={s.matItem}>
          <Pressable style={[s.circle, { backgroundColor: '#C6354F', borderColor: '#E8DFC9' }]} onPress={onSkip}>
            <Text style={{ fontSize: 26, color: '#3A0A18' }}>⏭</Text>
          </Pressable>
          <View style={s.chip}><Text style={s.chipTxt}>💡 {data.skipCost}</Text></View>
        </View>
      </View>

      {/* HINTS modal */}
      <Modal visible={hintOpen} transparent animationType="fade" onRequestClose={() => setHintOpen(false)}>
        <View style={s.modalBg}>
          <View style={s.modalBox}>
            <Text style={s.modalTitle}>HINTS</Text>
            <Pressable style={s.closeBtn} onPress={() => setHintOpen(false)} hitSlop={10}>
              <Text style={s.closeTxt}>✕</Text>
            </Pressable>

            <View style={s.hintCard}>
              <View style={s.hintNum}><Text style={s.hintNumTxt}>1</Text></View>
              <View style={{ flex: 1 }}>
                <Text style={s.hintHead}>Hint 1</Text>
                <Text style={s.hintBody}>{hintText}</Text>
              </View>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const BROWN = '#B5651D';
const SIGN = '#8A5530';
const WOOD = '#C97A33';
const WOOD_DARK = '#6E4120';
const CREAM = '#F3E6D2';
const NAVY = '#16295C';
const ORANGE = '#E8902F';

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#4FA3E3', overflow: 'hidden' },

  // top bar
  topRow: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', paddingHorizontal: 12, paddingTop: 12 },
  round: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#E5A82E', borderWidth: 3, borderColor: '#8A5A12', alignItems: 'center', justifyContent: 'center' },
  roundTxt: { fontSize: 18 },
  signWrap: { alignItems: 'center' },
  chains: { flexDirection: 'row', gap: 90, height: 14 },
  chain: { width: 3, height: 14, backgroundColor: '#4A4A4A' },
  sign: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: SIGN, borderRadius: 8, borderWidth: 3, borderColor: '#6A3F20', paddingHorizontal: 16, paddingVertical: 6 },
  levelTxt: { color: '#E9D7BD', fontSize: 20, fontWeight: '900', letterSpacing: 1 },
  arrow: { color: '#E5A82E', fontSize: 22, fontWeight: '900' },
  bulbPill: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#E3E0DC', borderRadius: 18, borderWidth: 2, borderColor: '#F3F0EC', paddingHorizontal: 12, height: 36, marginTop: 4 },
  bulbTxt: { fontSize: 20, fontWeight: '900', color: '#111' },

  // question
  questionBar: { marginHorizontal: 20, marginTop: 14, backgroundColor: '#E3DDD6', borderRadius: 26, borderWidth: 2, borderColor: '#EFEAE4', paddingVertical: 10, paddingHorizontal: 14, flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center' },
  questionTxt: { fontSize: 20, fontStyle: 'italic', fontFamily: SERIF, color: NAVY },
  numberBtn: { paddingHorizontal: 6 },
  number: { fontWeight: '900', fontStyle: 'normal', color: '#000', fontSize: 28 },

  // card
  card: { flex: 1, marginHorizontal: 16, marginTop: 10, backgroundColor: CREAM, borderRadius: 24, borderWidth: 4, borderColor: BROWN, alignItems: 'center', justifyContent: 'center' },
  area: { width: AREA_W, height: AREA_H },

  // wooden panel
  mat: { marginHorizontal: 12, marginTop: 10, marginBottom: 12, backgroundColor: WOOD, borderRadius: 30, borderWidth: 5, borderColor: WOOD_DARK, paddingVertical: 14, flexDirection: 'row', justifyContent: 'space-evenly' },
  screw: { position: 'absolute', width: 8, height: 8, borderRadius: 4, backgroundColor: WOOD_DARK },
  matItem: { alignItems: 'center' },
  circle: { width: 62, height: 62, borderRadius: 31, borderWidth: 4, alignItems: 'center', justifyContent: 'center', elevation: 4 },
  videoBox: { width: 28, height: 22, borderRadius: 3, borderWidth: 2, borderColor: '#3A2A6B', backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' },
  chip: { marginTop: 8, backgroundColor: '#7A4A22', borderRadius: 14, paddingHorizontal: 16, paddingVertical: 3 },
  chipTxt: { color: '#F6E6C6', fontWeight: '900', fontSize: 15 },

  // hint modal
  modalBg: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 18 },
  modalBox: { alignSelf: 'stretch', backgroundColor: '#FAF0DF', borderRadius: 28, borderWidth: 6, borderColor: ORANGE, paddingTop: 18, paddingBottom: 20, paddingHorizontal: 18 },
  modalTitle: { textAlign: 'center', fontSize: 28, fontWeight: '900', color: NAVY, letterSpacing: 1, marginBottom: 14 },
  closeBtn: { position: 'absolute', top: 12, right: 14, width: 38, height: 38, borderRadius: 19, backgroundColor: '#FFD93B', borderWidth: 2, borderColor: '#222', alignItems: 'center', justifyContent: 'center' },
  closeTxt: { color: '#E8404F', fontSize: 20, fontWeight: '900' },
  hintCard: { flexDirection: 'row', alignItems: 'center', gap: 14, backgroundColor: '#fff', borderRadius: 20, borderWidth: 3, borderColor: '#3FC95A', paddingVertical: 14, paddingHorizontal: 14 },
  hintNum: { width: 50, height: 50, borderRadius: 25, backgroundColor: '#C0672A', alignItems: 'center', justifyContent: 'center' },
  hintNumTxt: { color: '#fff', fontSize: 28, fontWeight: '900' },
  hintHead: { fontSize: 19, fontWeight: '900', color: '#C0672A', marginBottom: 2 },
  hintBody: { fontSize: 16, fontStyle: 'italic', fontFamily: SERIF, color: NAVY, lineHeight: 21 },
});