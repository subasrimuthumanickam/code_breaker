
import React, { useEffect, useRef, useState } from 'react';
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
import * as api from './api'; // same api.ts used by BTGameScreen (api.skip)
import { Garden } from './Btlevel2screen';
import {
  getLevel43Config,
  Level43Config,
  requestLevel43Hint,
  submitLevel43Drop,
} from './Btlevel43api';
import { Banana, BananaTreeTop, BarbedWire, Monkey } from './Btlevel43art';

type Props = {
  playerId: string | number;
  hints?: number;
  setHints?: (n: number) => void;
  onExit?: () => void;
  onWatchAd?: () => void;
  onComplete?: (r: any) => void;
};

type Box = { x: number; y: number; w: number; h: number };

const SKIP_COST = 50;
const MIN_DRAG = 30; // ignore tiny moves, they are not a "feed" attempt
const PAD = 14; // extra touch area around a target
const SERIF = Platform.select({ ios: 'Georgia', android: 'serif', default: 'serif' });
const DEFAULT_HINT = 'Read the question again. Where is the word "monkey"?';

// Alert.alert does nothing on web, so use window.alert there
const notify = (title: string, msg?: string) => {
  if (Platform.OS === 'web') {
    // eslint-disable-next-line no-alert
    window.alert(msg ? `${title}\n${msg}` : title);
  } else {
    Alert.alert(title, msg);
  }
};

const inside = (b: Box | null, x: number, y: number, pad = PAD) =>
  !!b && x >= b.x - pad && x <= b.x + b.w + pad && y >= b.y - pad && y <= b.y + b.h + pad;

const measure = (ref: React.RefObject<any>): Promise<Box | null> =>
  new Promise((resolve) => {
    const node = ref.current;
    if (!node || !node.measureInWindow) return resolve(null);
    node.measureInWindow((x: number, y: number, w: number, h: number) =>
      resolve(w > 0 && h > 0 ? { x, y, w, h } : null)
    );
  });

export default function Btlevel43screen({ playerId, hints = 0, setHints, onExit, onWatchAd, onComplete }: Props) {
  const userId = String(playerId);
  const bal = Number(hints) || 0;

  const [config, setConfig] = useState<Level43Config | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);
  const [solved, setSolved] = useState(false);
  const [note, setNote] = useState('');
  const [hintOpen, setHintOpen] = useState(false);
  const [hintText, setHintText] = useState(DEFAULT_HINT);
  const [hintBusy, setHintBusy] = useState(false);

  const pan = useRef(new Animated.ValueXY()).current;
  const shake = useRef(new Animated.Value(0)).current;
  const busy = useRef(false);
  const lastResult = useRef<any>(null);
  const configRef = useRef<Level43Config | null>(null);
  const solvedRef = useRef(false);
  const dropRef = useRef<(dx: number, dy: number, moveX: number, moveY: number) => void>(() => {});

  // real on-screen positions
  const wordRef = useRef<View>(null); // the word "monkey" inside the question -> CORRECT target
  const monkeyRef = useRef<View>(null); // the drawn monkey at the bottom        -> WRONG target
  const bananaRef = useRef<any>(null);
  const bananaStart = useRef<Box | null>(null);

  useEffect(() => {
    let alive = true;
    (async () => {
      setLoading(true);
      setLoadError('');
      try {
        const c = await getLevel43Config(userId);
        if (!alive) return;
        configRef.current = c;
        setConfig(c);
      } catch (e: any) {
        if (!alive) return;
        setLoadError(e?.message || 'Could not load level');
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, [userId, reloadKey]);

  const flash = (m: string) => {
    setNote(m);
    setTimeout(() => setNote(''), 1800);
  };

  const doShake = () =>
    Animated.sequence(
      [10, -10, 6, -6, 0].map((v) =>
        Animated.timing(shake, { toValue: v, duration: 55, useNativeDriver: true })
      )
    ).start();

  const springBack = () =>
    Animated.spring(pan, { toValue: { x: 0, y: 0 }, useNativeDriver: false }).start();

  // called when the finger is released. Latest closure is stored in dropRef.
  dropRef.current = async (dx: number, dy: number, moveX: number, moveY: number) => {
    const c = configRef.current;
    if (!c || solvedRef.current || busy.current) return;
    if (Math.hypot(dx, dy) < MIN_DRAG) {
      springBack();
      return;
    }

    busy.current = true;
    try {
      const [word, monkey] = await Promise.all([measure(wordRef), measure(monkeyRef)]);
      const start = bananaStart.current;

      const bx = start ? start.x + start.w / 2 + dx : -1;
      const by = start ? start.y + start.h / 2 + dy : -1;
      const hitWord = inside(word, bx, by) || inside(word, moveX, moveY);
      const hitMonkey = inside(monkey, bx, by, 0) || inside(monkey, moveX, moveY, 0);

      const target = hitWord ? 'monkey_word' : hitMonkey ? 'monkey_image' : 'none';
      const res = await submitLevel43Drop(userId, 'banana', target, bx, by);

      if (res.correct) {
        solvedRef.current = true;
        lastResult.current = res;
        const tx = word && start ? word.x + word.w / 2 - (start.x + start.w / 2) : dx;
        const ty = word && start ? word.y + word.h / 2 - (start.y + start.h / 2) : dy;
        Animated.timing(pan, {
          toValue: { x: tx, y: ty },
          duration: 350,
          useNativeDriver: false,
        }).start();
        setSolved(true);
        setTimeout(() => onComplete?.({ ...res, skipped: false }), 1600);
      } else {
        doShake();
        flash(res.message);
        springBack();
      }
    } catch (e: any) {
      flash('Network error');
      springBack();
    } finally {
      busy.current = false;
    }
  };

  const responder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => !solvedRef.current,
      onPanResponderGrant: () => {
        measure(bananaRef).then((b) => {
          bananaStart.current = b;
        });
        pan.extractOffset();
      },
      onPanResponderMove: (_e, g) => pan.setValue({ x: g.dx, y: g.dy }),
      onPanResponderRelease: (_e, g) => {
        pan.flattenOffset();
        dropRef.current(g.dx, g.dy, g.moveX, g.moveY);
      },
      onPanResponderTerminate: () => {
        pan.flattenOffset();
        springBack();
      },
    })
  ).current;

  // Hint: frontend -> backend (saves to DB) -> JSON -> popup. Text only.
  const handleHint = async () => {
    if (hintBusy || solvedRef.current) return;
    setHintBusy(true);
    try {
      const r = await requestLevel43Hint(userId);
      setHintText(r.hint || DEFAULT_HINT);
      setHintOpen(true);
    } catch (e: any) {
      notify('Hint unavailable', e?.message || 'Please try again.');
    } finally {
      setHintBusy(false);
    }
  };

  const handleSkip = async () => {
    if (busy.current || solvedRef.current) return;
    if (bal < SKIP_COST) {
      notify('Not enough hints', `Need ${SKIP_COST} hints. You have ${bal}.`);
      return;
    }
    busy.current = true;
    try {
      const r: any = await api.skip(43, playerId as any);
      setHints?.(typeof r?.hints === 'number' ? r.hints : bal - SKIP_COST);
      onComplete?.({ ...r, skipped: true, attempts: 1 });
    } catch (e: any) {
      notify('Error', e?.status === 402 ? 'Not enough hints' : 'Network error');
    } finally {
      busy.current = false;
    }
  };

  if (loading) {
    return (
      <View style={[s.root, s.center]}>
        <Garden />
        <ActivityIndicator size="large" color="#fff" />
      </View>
    );
  }

  if (!config) {
    return (
      <View style={[s.root, s.center]}>
        <Garden />
        <View style={s.errBox}>
          <Text style={s.errTitle}>Cannot load Level 43</Text>
          <Text style={s.errMsg}>{loadError || 'Check the backend is running.'}</Text>
          <Pressable style={s.errBtn} onPress={() => setReloadKey((k) => k + 1)}>
            <Text style={s.errBtnTxt}>RETRY</Text>
          </Pressable>
          <Pressable style={[s.errBtn, { backgroundColor: '#8EC9F2' }]} onPress={() => onExit?.()}>
            <Text style={s.errBtnTxt}>BACK</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  const L = config.layout;
  const words = config.question.split(' ');
  const isTarget = (w: string) => /^monkey/i.test(w.replace(/[^a-z]/gi, ''));
  const treeCx = L.banana.x + L.banana.w / 2;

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
            <Text style={s.levelTxt}>LEVEL 43</Text>
            <Text style={s.arrow}>›</Text>
          </View>
        </View>

        <View style={s.bulbPill}>
          <Text style={s.bulbTxt}>{bal}</Text>
          <Text style={{ fontSize: 20 }}>💡</Text>
        </View>
      </View>

      {/* question: every word is its own box, so we can find the word "monkey" on screen */}
      <View style={s.questionBar} pointerEvents="none">
        <View style={s.wordsRow}>
          {words.map((w, i) =>
            isTarget(w) ? (
              <View key={i} ref={wordRef} collapsable={false} style={s.wordBox}>
                <Text style={[s.questionTxt, solved && s.wordDone]}>{w}</Text>
              </View>
            ) : (
              <View key={i} style={s.wordBox}>
                <Text style={s.questionTxt}>{w}</Text>
              </View>
            )
          )}
        </View>
      </View>

      {/* main card */}
      <View style={s.card}>
        <Animated.View style={{ transform: [{ translateX: shake }] }}>
          <View style={{ width: L.area.w, height: L.area.h }}>
            {/* banana tree top: leaves + stalk the bunch hangs from */}
            <View pointerEvents="none" style={{ position: 'absolute', left: 0, top: 0, zIndex: 5 }}>
              <BananaTreeTop w={L.area.w} cx={treeCx} />
            </View>

            {/* barbed wire in the middle */}
            <View pointerEvents="none" style={{ position: 'absolute', left: 0, top: L.wire.y }}>
              <BarbedWire w={L.area.w} h={L.wire.h} />
            </View>

            {/* drawn monkey at the bottom (this is the WRONG place) */}
            <View
              ref={monkeyRef}
              collapsable={false}
              pointerEvents="none"
              style={{ position: 'absolute', left: L.monkey.x, top: L.monkey.y, width: L.monkey.w, height: L.monkey.h }}
            >
              <Monkey w={L.monkey.w} h={L.monkey.h} happy={solved} />
            </View>

            {/* draggable bunch of bananas, hanging from the tree */}
            <Animated.View
              ref={bananaRef}
              collapsable={false}
              {...responder.panHandlers}
              style={{
                position: 'absolute',
                left: L.banana.x,
                top: L.banana.y + 14,
                width: L.banana.w,
                height: L.banana.h,
                zIndex: 20,
                elevation: 20,
                transform: pan.getTranslateTransform(),
              }}
            >
              <Banana w={L.banana.w} h={L.banana.h} />
            </Animated.View>
          </View>
        </Animated.View>

        <Text style={s.note}>{note}</Text>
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
            <Text style={s.solvedTitle}>Yummy! 🍌</Text>
            <Text style={s.solvedSub}>You found the real "monkey"!</Text>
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

  errBox: { width: '80%', backgroundColor: '#FAF0DF', borderRadius: 22, padding: 22, alignItems: 'center', borderWidth: 5, borderColor: ORANGE },
  errTitle: { fontSize: 22, fontWeight: '900', color: NAVY },
  errMsg: { fontSize: 14, color: NAVY, marginVertical: 10, textAlign: 'center' },
  errBtn: { marginTop: 8, backgroundColor: BROWN, borderRadius: 18, paddingHorizontal: 28, paddingVertical: 10 },
  errBtnTxt: { fontWeight: '900', color: '#fff', fontSize: 16 },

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
  questionBar: { marginHorizontal: 20, marginTop: 14, backgroundColor: '#E3DDD6', borderRadius: 26, borderWidth: 2, borderColor: '#EFEAE4', paddingVertical: 10, paddingHorizontal: 14, alignItems: 'center', zIndex: 1 },
  wordsRow: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center' },
  wordBox: { paddingHorizontal: 3, paddingVertical: 1 },
  questionTxt: { fontSize: 19, fontStyle: 'italic', fontFamily: SERIF, color: NAVY, textAlign: 'center' },
  wordDone: { color: '#2e8b2e' },

  // card (zIndex so the bananas can be dragged up over the question text)
  card: { flex: 1, marginHorizontal: 16, marginTop: 10, backgroundColor: CREAM, borderRadius: 24, borderWidth: 4, borderColor: BROWN, paddingTop: 6, paddingBottom: 8, alignItems: 'center', justifyContent: 'space-between', zIndex: 5, elevation: 4 },
  note: { height: 22, fontWeight: '900', fontSize: 16, color: '#c0392b' },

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
  solvedSub: { fontSize: 17, fontWeight: '700', color: NAVY, marginVertical: 10, textAlign: 'center' },
  nextBtn: { backgroundColor: '#8DB63C', borderRadius: 20, paddingHorizontal: 26, paddingVertical: 12, borderWidth: 4, borderColor: BROWN },
  nextTxt: { fontWeight: '900', color: NAVY, fontSize: 16 },
});