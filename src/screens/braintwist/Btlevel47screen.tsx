
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  LayoutChangeEvent,
  Modal,
  Platform,
  Pressable,
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Garden } from './Btlevel2screen';
import { checkLevel47, fetchLevel47, requestLevel47Hint, Level47Data } from './Btlevel47api';

type Status = 'idle' | 'checking' | 'correct' | 'wrong';

interface Props {
  playerId?: number | string;
  hints?: number | string;
  setHints?: (n: number) => void;
  onExit?: () => void;
  onSettings?: () => void;
  onWatchAd?: () => void;
  onComplete?: (r: { attempts: number; skipped: boolean }) => void;
}

const SERIF = Platform.select({ ios: 'Georgia', android: 'serif', default: 'Georgia, serif' });
const SKIP_COST = 50;
const DEFAULT_HINT = "Don't follow the number line—start at the bottom and move upward.";

const Btlevel47screen: React.FC<Props> = ({
  playerId, hints, setHints, onExit, onSettings, onWatchAd, onComplete,
}) => {
  const userId = String(playerId ?? 'guest');
  const bal = Number(hints) || 0;

  const wrongCount = useRef(0);
  const finished = useRef(false);
  const complete = (skipped: boolean) => {
    if (finished.current) return;
    finished.current = true;
    onComplete &&
      onComplete({ attempts: Math.max(1, wrongCount.current + (skipped ? 0 : 1)), skipped });
  };

  const [level, setLevel] = useState<Level47Data | null>(null);
  const [picked, setPicked] = useState<string[]>([]);
  const [status, setStatus] = useState<Status>('idle');
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [listH, setListH] = useState(0);
  const [hintOpen, setHintOpen] = useState(false);
  const [hintText, setHintText] = useState(DEFAULT_HINT);
  const [hintBusy, setHintBusy] = useState(false);

  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const mounted = useRef(true);
  const later = (fn: () => void, ms: number) => {
    timers.current.push(setTimeout(fn, ms));
  };
  const clearTimers = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  };

  useEffect(() => {
    mounted.current = true;
    setError(null);
    fetchLevel47()
      .then(setLevel)
      .catch((e) => setError(e.message || 'Cannot connect to the server'));
    return () => {
      mounted.current = false;
      clearTimers();
    };
  }, [reloadKey]);

  // called after every click: server tells if the sequence so far is right
  const verify = useCallback(async (ids: string[]) => {
    setStatus('checking');
    try {
      const res = await checkLevel47(ids);
      if (!mounted.current) return;
      if (res.correct) {
        setStatus('correct');
        later(() => complete(false), 1600);
      } else if (!res.valid) {
        wrongCount.current += 1;
        setStatus('wrong');
        later(() => {
          setPicked([]);
          setStatus('idle');
        }, 1000);
      } else {
        setStatus('idle');
      }
    } catch (e: any) {
      if (!mounted.current) return;
      setError(e.message || 'Cannot connect to the server');
      setPicked((p) => p.slice(0, -1));
      setStatus('idle');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handlePick = (id: string) => {
    if (!level || status !== 'idle' || picked.includes(id)) return;
    setError(null);
    const next = [...picked, id];
    setPicked(next);
    verify(next);
  };

  const undo = () => {
    if (status !== 'idle' || picked.length === 0) return;
    setPicked((p) => p.slice(0, -1));
  };

  const reset = () => {
    clearTimers();
    setPicked([]);
    setStatus('idle');
    setError(null);
  };

  // Hint: frontend -> backend (saves to DB) -> JSON -> popup. Text only.
  const onHint = async () => {
    if (hintBusy || status === 'correct') return;
    setHintBusy(true);
    try {
      const r = await requestLevel47Hint(userId);
      setHintText(r.hint || DEFAULT_HINT);
      setHintOpen(true);
    } catch (e: any) {
      Alert.alert('Hint unavailable', e?.message || 'Please try again.');
    } finally {
      setHintBusy(false);
    }
  };

  const onSkip = () => {
    if (status === 'correct') return;
    if (bal < SKIP_COST) {
      Alert.alert('Skip', `Need ${SKIP_COST} hints. You have ${bal}.`);
      return;
    }
    setHints?.(bal - SKIP_COST);
    complete(true);
  };

  const onListLayout = (e: LayoutChangeEvent) => {
    const h = e.nativeEvent.layout.height;
    if (h > 0) setListH(h);
  };

  if (!level) {
    return (
      <View style={[s.root, s.center]}>
        <Garden />
        {error ? (
          <View style={s.errBox}>
            <Text style={s.errTitle}>Cannot load Level 47</Text>
            <Text style={s.errMsg}>{error}</Text>
            <Pressable style={s.errBtn} onPress={() => setReloadKey((k) => k + 1)}>
              <Text style={s.errBtnTxt}>RETRY</Text>
            </Pressable>
            <Pressable style={[s.errBtn, { backgroundColor: '#8EC9F2' }]} onPress={onExit}>
              <Text style={s.errBtnTxt}>BACK</Text>
            </Pressable>
          </View>
        ) : (
          <ActivityIndicator size="large" color="#fff" />
        )}
      </View>
    );
  }

  const solved = status === 'correct';
  const wrong = status === 'wrong';
  const locked = status !== 'idle';
  const n = level.items.length;
  const rowH = listH > 0 ? Math.max(30, Math.min(listH / n, 64)) : 44;
  const numFont = Math.max(18, Math.min(34, rowH * 0.55));
  const showError = status === 'idle' && !!error;

  return (
    <SafeAreaView style={s.root}>
      <StatusBar barStyle="light-content" />

      {/* Level 1 background */}
      <Garden />

      {/* top bar */}
      <View style={s.topRow}>
        <View style={{ flexDirection: 'row', gap: 6 }}>
          <Pressable style={s.round} onPress={onExit}><Text style={s.roundTxt}>🏠</Text></Pressable>
          <Pressable style={s.round} onPress={onSettings}><Text style={s.roundTxt}>⚙️</Text></Pressable>
        </View>

        <View style={s.signWrap}>
          <View style={s.chains}>
            <View style={s.chain} /><View style={s.chain} />
          </View>
          <View style={s.sign}>
            <Text style={s.arrow}>‹</Text>
            <Text style={s.levelTxt}>LEVEL {level.id}</Text>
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
        <Text style={s.questionTxt}>{level.question}</Text>
      </View>

      {/* main card: number list */}
      <View style={s.card}>
        <View style={s.listArea} onLayout={onListLayout}>
          <View style={s.topLine} />
          {level.items.map((it) => {
            const order = picked.indexOf(it.id);
            const isPicked = order >= 0;
            const bg = isPicked && wrong ? 'rgba(244,67,54,0.18)' : 'transparent';
            const color = isPicked && wrong ? '#C62828' : NAVY;
            return (
              <Pressable
                key={it.id}
                disabled={locked || isPicked}
                onPress={() => handlePick(it.id)}
                style={[s.row, { height: rowH, backgroundColor: bg }]}
              >
                {isPicked && (
                  <View
                    style={[
                      s.badge,
                      {
                        width: rowH * 0.62,
                        height: rowH * 0.62,
                        borderRadius: rowH * 0.31,
                        backgroundColor: wrong ? '#E57373' : '#FFB300',
                      },
                    ]}
                  >
                    <Text style={[s.badgeText, { fontSize: rowH * 0.34 }]}>{order + 1}</Text>
                  </View>
                )}
                <Text style={[s.num, { fontSize: numFont, color }]}>{it.value}</Text>
              </Pressable>
            );
          })}
        </View>

        <View style={s.infoRow}>
          <Pressable onPress={undo} style={s.miniBtn}>
            <Text style={s.miniBtnText}>Undo</Text>
          </Pressable>
          <Text
            style={[s.counter, (wrong || showError) && { color: '#D32F2F' }, solved && { color: '#2E9B3E' }]}
            numberOfLines={1}
          >
            {showError
              ? error
              : wrong
              ? 'Wrong! Try again'
              : `Clicked ${picked.length}/${n}${solved ? '  ✔' : ''}`}
          </Text>
          <Pressable onPress={reset} style={s.miniBtn}>
            <Text style={s.miniBtnText}>Reset</Text>
          </Pressable>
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
          <View style={s.chip}><Text style={s.chipTxt}>💡 {SKIP_COST}</Text></View>
        </View>
      </View>

      {/* HINTS modal (same look as Level 1) */}
      <Modal visible={hintOpen} transparent animationType="fade" onRequestClose={() => setHintOpen(false)}>
        <Pressable style={s.modalBg} onPress={() => setHintOpen(false)}>
          <Pressable style={s.modalBox} onPress={() => {}}>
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
          </Pressable>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
};

export default Btlevel47screen;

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
  questionBar: { marginHorizontal: 20, marginTop: 14, backgroundColor: '#E3DDD6', borderRadius: 26, borderWidth: 2, borderColor: '#EFEAE4', paddingVertical: 12, paddingHorizontal: 16, alignItems: 'center' },
  questionTxt: { fontSize: 19, fontStyle: 'italic', fontFamily: SERIF, color: NAVY, textAlign: 'center' },

  // card
  card: { flex: 1, marginHorizontal: 16, marginTop: 10, backgroundColor: CREAM, borderRadius: 24, borderWidth: 4, borderColor: BROWN, paddingTop: 8, paddingBottom: 10, paddingHorizontal: 12 },
  listArea: { flex: 1, justifyContent: 'center' },
  topLine: { height: 1.5, backgroundColor: '#D9C9B0', width: '100%' },
  row: { width: '100%', alignItems: 'center', justifyContent: 'center', borderBottomWidth: 1.5, borderBottomColor: '#D9C9B0' },
  num: { fontWeight: '500', textAlign: 'center' },
  badge: { position: 'absolute', left: '12%', alignItems: 'center', justifyContent: 'center' },
  badgeText: { color: '#fff', fontWeight: '900' },
  infoRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingTop: 6 },
  counter: { flex: 1, textAlign: 'center', fontSize: 16, color: NAVY, fontWeight: '800', marginHorizontal: 6 },
  miniBtn: { backgroundColor: '#fff', paddingHorizontal: 14, paddingVertical: 6, borderRadius: 18, borderWidth: 3, borderColor: BROWN },
  miniBtnText: { fontSize: 14, fontWeight: '800', color: NAVY },

  // wooden panel
  mat: { marginHorizontal: 12, marginTop: 10, marginBottom: 12, backgroundColor: WOOD, borderRadius: 30, borderWidth: 5, borderColor: WOOD_DARK, paddingVertical: 14, flexDirection: 'row', justifyContent: 'space-evenly' },
  screw: { position: 'absolute', width: 8, height: 8, borderRadius: 4, backgroundColor: WOOD_DARK },
  matItem: { alignItems: 'center' },
  circle: { width: 62, height: 62, borderRadius: 31, borderWidth: 4, alignItems: 'center', justifyContent: 'center', elevation: 4 },
  videoBox: { width: 28, height: 22, borderRadius: 3, borderWidth: 2, borderColor: '#3A2A6B', backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' },
  chip: { marginTop: 8, backgroundColor: '#7A4A22', borderRadius: 14, paddingHorizontal: 16, paddingVertical: 3 },
  chipTxt: { color: '#F6E6C6', fontWeight: '900', fontSize: 15 },

  // hint modal
  modalBg: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 36 },
  modalBox: { alignSelf: 'stretch', backgroundColor: '#FAF0DF', borderRadius: 28, borderWidth: 6, borderColor: ORANGE, paddingTop: 20, paddingBottom: 22, paddingHorizontal: 20 },
  modalTitle: { textAlign: 'center', fontSize: 28, fontWeight: '900', color: NAVY, marginBottom: 16 },
  closeBtn: { position: 'absolute', top: 12, right: 14, width: 38, height: 38, borderRadius: 19, backgroundColor: '#FFD93B', borderWidth: 2, borderColor: '#222', alignItems: 'center', justifyContent: 'center' },
  closeTxt: { color: '#E8404F', fontSize: 20, fontWeight: '900' },
  hintCard: { flexDirection: 'row', alignItems: 'center', gap: 14, backgroundColor: '#fff', borderRadius: 22, borderWidth: 3, borderColor: '#3FC95A', paddingVertical: 16, paddingHorizontal: 14 },
  hintNum: { width: 50, height: 50, borderRadius: 25, backgroundColor: '#C0672A', alignItems: 'center', justifyContent: 'center' },
  hintNumTxt: { color: '#fff', fontSize: 28, fontWeight: '900' },
  hintHead: { fontSize: 19, fontWeight: '900', color: '#C0672A', marginBottom: 2 },
  hintBody: { fontSize: 16, fontStyle: 'italic', fontFamily: SERIF, color: NAVY, lineHeight: 21 },
});