
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Animated,
  Modal,
  PanResponder,
  Platform,
  Pressable,
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import * as api from './api';
import { Garden } from './Btlevel2screen';
import {
  getLevel42Config,
  Level42Config,
  SliceConfig,
  submitLevel42Answer,
  requestLevel42Hint,
} from './Btlevel42api';
import { PizzaSlice } from './Btlevel42art';

type Props = {
  playerId: string | number;
  hints?: number;
  setHints?: (n: number) => void;
  onExit?: () => void;
  onWatchAd?: () => void;
  onComplete?: (r: any) => void;
};

const SKIP_COST = 50;
const SCALE = 0.85;
const AREA_W = 300;
const AREA_H = 230;
const DRAG_THRESHOLD = 20;
const SERIF = Platform.select({ ios: 'Georgia', android: 'serif', default: 'serif' });
const DEFAULT_HINT = 'Some slices may be hiding behind other slices.';

/* ---------- ring layout ---------- */
const SLICE_W = 78;
const SLICE_H = 92;
const RING_R = 58;
const RING_START = 180;

const layoutRing = (list: SliceConfig[]): SliceConfig[] => {
  const n = list.length || 1;
  return list.map((s, i) => {
    const phi = RING_START + (i * 360) / n;
    const rad = (phi * Math.PI) / 180;
    const cx = AREA_W / 2 + RING_R * Math.sin(rad);
    const cy = AREA_H / 2 - RING_R * Math.cos(rad);
    return { ...s, x: cx - SLICE_W / 2, y: cy - SLICE_H / 2, rot: phi };
  });
};

/* ---------- draggable top slice ---------- */
const DraggableSlice = ({
  slice,
  active,
  onGrab,
  onMoved,
}: {
  slice: SliceConfig;
  active: boolean;
  onGrab: (id: number) => void;
  onMoved: (id: number) => void;
}) => {
  const pan = useRef(new Animated.ValueXY()).current;
  const moved = useRef(false);

  const responder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onPanResponderGrant: () => {
          pan.extractOffset();
          onGrab(slice.id);
        },
        onPanResponderMove: (e, g) => {
          pan.setValue({ x: g.dx, y: g.dy });
          if (!moved.current && Math.hypot(g.dx, g.dy) > DRAG_THRESHOLD) {
            moved.current = true;
            onMoved(slice.id);
          }
        },
        onPanResponderRelease: () => pan.flattenOffset(),
        onPanResponderTerminate: () => pan.flattenOffset(),
      }),
    [pan, slice.id, onGrab, onMoved]
  );

  return (
    <Animated.View
      {...responder.panHandlers}
      style={{
        position: 'absolute',
        left: slice.x,
        top: slice.y,
        zIndex: active ? 50 : 10,
        elevation: active ? 50 : 10,
        transform: [...pan.getTranslateTransform(), { rotate: `${slice.rot}deg` }],
      }}
    >
      <PizzaSlice size={SCALE} />
    </Animated.View>
  );
};

/* ---------- screen ---------- */
export default function Btlevel42screen({ playerId, hints = 0, setHints, onExit, onWatchAd, onComplete }: Props) {
  const userId = String(playerId);
  const bal = Number(hints) || 0;

  const [config, setConfig] = useState<Level42Config | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);
  const [count, setCount] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [solved, setSolved] = useState(false);
  const [wrong, setWrong] = useState(false);
  const [activeId, setActiveId] = useState<number | null>(null);
  const [hintOpen, setHintOpen] = useState(false);
  const [hintText, setHintText] = useState(DEFAULT_HINT);
  const [hintBusy, setHintBusy] = useState(false);
  const movedIds = useRef<Set<number>>(new Set());
  const busy = useRef(false);
  const lastResult = useRef<any>(null);

  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        setLoadError('');
        setConfig(await getLevel42Config(userId));
      } catch (e: any) {
        setLoadError(e.message || 'Could not load level');
      } finally {
        setLoading(false);
      }
    })();
  }, [userId, reloadKey]);

  const onGrab = useCallback((id: number) => setActiveId(id), []);
  const onMoved = useCallback((id: number) => {
    movedIds.current.add(id);
  }, []);

  const handleSubmit = async () => {
    if (submitting || solved) return;
    setSubmitting(true);
    try {
      const res = await submitLevel42Answer(userId, count, movedIds.current.size);
      if (res.correct) {
        lastResult.current = res;
        setSolved(true);
        setTimeout(() => onComplete?.({ ...res, skipped: false }), 1500);
      } else {
        setWrong(true);
        setTimeout(() => setWrong(false), 900);
      }
    } catch (e: any) {
      Alert.alert('Error', e.message || 'Submit failed');
    } finally {
      setSubmitting(false);
    }
  };

  // Hint: frontend -> backend (saves to DB) -> JSON -> popup. Text only.
  const handleHint = async () => {
    if (hintBusy || solved) return;
    setHintBusy(true);
    const r = await requestLevel42Hint(userId);
    setHintBusy(false);
    if (r.success) {
      setHintText(r.hint ?? DEFAULT_HINT);
      setHintOpen(true);
    } else {
      Alert.alert('Hint unavailable', r.message ?? 'Please try again.');
    }
  };

  const handleSkip = async () => {
    if (busy.current || solved) return;
    if (bal < SKIP_COST) {
      Alert.alert('Not enough hints', `Need ${SKIP_COST} hints. You have ${bal}.`);
      return;
    }
    busy.current = true;
    try {
      const r: any = await api.skip(42, playerId as any);
      setHints?.(typeof r?.hints === 'number' ? r.hints : bal - SKIP_COST);
      onComplete?.({ ...r, skipped: true, attempts: 1 });
    } catch (e: any) {
      Alert.alert('Error', e?.status === 402 ? 'Not enough hints' : 'Network error');
    } finally {
      busy.current = false;
    }
  };

  if (loading) {
    return (
      <View style={[s.root, s.center]}>
        <Garden />
        <ActivityIndicator size="large" color={NAVY} />
      </View>
    );
  }

  if (!config) {
    return (
      <View style={[s.root, s.center]}>
        <Garden />
        <Text style={s.loadError}>{loadError || 'Could not load Level 42.'}</Text>
        <Pressable style={s.retryBtn} onPress={() => setReloadKey((k) => k + 1)}>
          <Text style={s.retryTxt}>RETRY</Text>
        </Pressable>
        <Pressable style={[s.retryBtn, { backgroundColor: '#8EC9F2' }]} onPress={onExit}>
          <Text style={s.retryTxt}>BACK</Text>
        </Pressable>
      </View>
    );
  }

  const ringSlices = layoutRing(config.slices);
  const hiddenSlices = ringSlices.filter((sl) => sl.hasHidden);

  return (
    <SafeAreaView style={s.root}>
      <StatusBar barStyle="light-content" />

      {/* Level 1 background */}
      <Garden />

      {/* top bar */}
      <View style={s.topRow}>
        <View style={{ flexDirection: 'row', gap: 6 }}>
          <Pressable style={s.round} onPress={() => onExit?.()}><Text style={s.roundTxt}>🏠</Text></Pressable>
          <View style={s.round}><Text style={s.roundTxt}>⚙️</Text></View>
        </View>

        <View style={s.signWrap}>
          <View style={s.chains}>
            <View style={s.chain} /><View style={s.chain} />
          </View>
          <View style={s.sign}>
            <Text style={s.arrow}>‹</Text>
            <Text style={s.levelTxt}>LEVEL 42</Text>
            <Text style={s.arrow}>›</Text>
          </View>
        </View>

        <View style={s.bulbPill}>
          <Text style={s.bulbTxt}>{bal}</Text>
          <Text style={{ fontSize: 20 }}>💡</Text>
        </View>
      </View>

      {/* question */}
      <View style={s.questionBar}>
        <Text style={s.questionTxt}>{config.question}</Text>
      </View>

      {/* main card */}
      <View style={s.card}>
        <View style={s.playArea}>
          {hiddenSlices.map((sl) => (
            <View
              key={`h${sl.id}`}
              style={{
                position: 'absolute',
                left: sl.x,
                top: sl.y,
                zIndex: 1,
                elevation: 1,
                transform: [{ rotate: `${sl.rot}deg` }],
              }}
            >
              <PizzaSlice size={SCALE} />
            </View>
          ))}

          {ringSlices.map((sl) => (
            <DraggableSlice
              key={sl.id}
              slice={sl}
              active={activeId === sl.id}
              onGrab={onGrab}
              onMoved={onMoved}
            />
          ))}
        </View>

        {/* counter */}
        <View style={s.counterRow}>
          <Pressable style={s.counterBtn} onPress={() => setCount((c) => Math.max(0, c - 1))}>
            <Text style={s.counterBtnTxt}>−</Text>
          </Pressable>
          <Text style={[s.counterVal, wrong && { color: '#E5384F' }]}>
            {wrong ? '✗' : solved ? '✓' : count}
          </Text>
          <Pressable style={s.counterBtn} onPress={() => setCount((c) => Math.min(99, c + 1))}>
            <Text style={s.counterBtnTxt}>+</Text>
          </Pressable>
        </View>

        <Pressable
          style={[s.submitBtn, (submitting || solved) && { opacity: 0.6 }]}
          onPress={handleSubmit}
          disabled={submitting || solved}
        >
          {submitting ? <ActivityIndicator color={NAVY} /> : <Text style={s.submitTxt}>SUBMIT</Text>}
        </Pressable>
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
            onPress={handleHint}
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
          <Pressable style={[s.circle, { backgroundColor: '#C6354F', borderColor: '#E8DFC9' }]} onPress={handleSkip}>
            <Text style={{ fontSize: 26, color: '#3A0A18' }}>⏭</Text>
          </Pressable>
          <View style={s.chip}><Text style={s.chipTxt}>💡 {SKIP_COST}</Text></View>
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

      {/* solved overlay */}
      {solved && (
        <View style={s.overlay}>
          <View style={s.solvedBox}>
            <Text style={s.solvedTitle}>Correct! 🍕</Text>
            <Text style={s.solvedSub}>Total slices: {count}</Text>
            <Pressable
              style={s.nextBtn}
              onPress={() => onComplete?.({ ...lastResult.current, skipped: false })}
            >
              <Text style={s.nextTxt}>NEXT LEVEL</Text>
            </Pressable>
          </View>
        </View>
      )}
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
  center: { alignItems: 'center', justifyContent: 'center' },
  loadError: { color: '#fff', fontSize: 18, fontWeight: '800', textAlign: 'center', paddingHorizontal: 24 },
  retryBtn: { marginTop: 14, borderRadius: 16, backgroundColor: BROWN, paddingHorizontal: 30, paddingVertical: 12 },
  retryTxt: { color: '#fff', fontSize: 18, fontWeight: '900' },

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
  questionBar: { marginHorizontal: 20, marginTop: 14, backgroundColor: '#E3DDD6', borderRadius: 26, borderWidth: 2, borderColor: '#EFEAE4', paddingVertical: 12, paddingHorizontal: 16, alignItems: 'center' },
  questionTxt: { fontSize: 19, fontStyle: 'italic', fontFamily: SERIF, color: NAVY, textAlign: 'center' },

  // card
  card: { flex: 1, marginHorizontal: 16, marginTop: 10, backgroundColor: CREAM, borderRadius: 24, borderWidth: 4, borderColor: BROWN, paddingTop: 10, paddingBottom: 12, alignItems: 'center', justifyContent: 'space-between' },
  playArea: { width: AREA_W, height: AREA_H },

  counterRow: { flexDirection: 'row', alignItems: 'center', gap: 28 },
  counterBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: '#fff', borderWidth: 4, borderColor: BROWN, alignItems: 'center', justifyContent: 'center' },
  counterBtnTxt: { color: NAVY, fontSize: 26, fontWeight: '900', marginTop: -2 },
  counterVal: { fontSize: 32, fontWeight: '900', color: NAVY, minWidth: 50, textAlign: 'center' },
  submitBtn: { paddingHorizontal: 30, paddingVertical: 9, borderRadius: 24, borderWidth: 4, borderColor: BROWN, backgroundColor: '#fff' },
  submitTxt: { fontWeight: '900', fontSize: 18, color: NAVY },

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

  // solved overlay
  overlay: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, backgroundColor: 'rgba(0,0,0,0.55)', alignItems: 'center', justifyContent: 'center', zIndex: 999 },
  solvedBox: { width: '80%', backgroundColor: '#FAF0DF', borderRadius: 26, borderWidth: 6, borderColor: ORANGE, padding: 24, alignItems: 'center' },
  solvedTitle: { fontSize: 28, fontWeight: '900', color: NAVY },
  solvedSub: { fontSize: 17, fontWeight: '700', color: NAVY, marginVertical: 10 },
  nextBtn: { backgroundColor: '#8DB63C', borderRadius: 20, paddingHorizontal: 26, paddingVertical: 12, borderWidth: 4, borderColor: BROWN },
  nextTxt: { fontWeight: '900', color: NAVY, fontSize: 16 },
});