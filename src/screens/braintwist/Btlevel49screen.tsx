
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator, Alert, Animated, Modal, Platform, Pressable, SafeAreaView,
  StatusBar, StyleSheet, Text, useWindowDimensions, View,
} from 'react-native';
import { Garden } from './Btlevel2screen';
import {
  fetchLevel49Info, Level49Info, requestLevel49Hint, requestLevel49Skip, submitLevel49Answer,
} from './Btlevel49api';
import { TPicture } from './Btlevel49art';

type Props = {
  playerId: string;
  hints: number;
  setHints: (n: number) => void;
  onExit: () => void;
  onWatchAd?: () => void;
  onComplete: (info?: { skipped?: boolean; reward?: number }) => void;
};

const KEY_ROWS = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'];
const QUESTION_TEXT = 'Find the word in this picture!';
const DEFAULT_HINT = "The answer is hidden among the multiple T's.";
const SERIF = Platform.select({ ios: 'Georgia', android: 'serif', default: 'serif' });

export default function BTLevel49Screen({ playerId, hints, setHints, onExit, onWatchAd, onComplete }: Props) {
  const { width: W, height: H } = useWindowDimensions();
  const bal = Number(hints) || 0;
  const u = Math.max(0.5, Math.min(0.9, H / 900));
  const keyW = Math.max(24, Math.floor((W - 32 - 8 - 16) / 10) - 4);
  const keyH = H < 700 ? 34 : 42;
  const boxW = Math.max(40, Math.min(54, Math.floor((W - 32 - 8 - 16 - 40) / 5)));

  const [info, setInfo] = useState<Level49Info | null>(null);
  const [letters, setLetters] = useState<string[]>([]);
  const [status, setStatus] = useState<'' | 'ok' | 'bad'>('');
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const [loadErr, setLoadErr] = useState('');
  const [attempt, setAttempt] = useState(0);
  const [hintOpen, setHintOpen] = useState(false);
  const [hintText, setHintText] = useState(DEFAULT_HINT);
  const [hintBusy, setHintBusy] = useState(false);
  const shake = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    setLoadErr('');
    fetchLevel49Info(playerId)
      .then((d) => {
        if (!d || !d.ok || !d.length || !Array.isArray(d.rows)) throw new Error(d?.error || 'Bad level data');
        setInfo(d);
        setLetters(Array(d.length).fill(''));
      })
      .catch((e: any) => setLoadErr(e?.name === 'AbortError' ? 'Server timeout' : e?.message || 'Cannot connect to the server'));
  }, [playerId, attempt]);

  const doShake = () =>
    Animated.sequence([
      Animated.timing(shake, { toValue: 10, duration: 60, useNativeDriver: true }),
      Animated.timing(shake, { toValue: -10, duration: 60, useNativeDriver: true }),
      Animated.timing(shake, { toValue: 6, duration: 60, useNativeDriver: true }),
      Animated.timing(shake, { toValue: 0, duration: 60, useNativeDriver: true }),
    ]).start();

  const flash = (m: string) => {
    setMsg(m);
    setTimeout(() => setMsg(''), 1400);
  };

  const check = useCallback(
    async (arr: string[]) => {
      setBusy(true);
      try {
        const r = await submitLevel49Answer(playerId, arr.join(''));
        if (r.correct) {
          setStatus('ok');
          setMsg('✅ Correct!');
          setHints(bal + (r.reward || 0));
          setTimeout(() => onComplete({ reward: r.reward }), 1200);
        } else {
          setStatus('bad');
          setMsg('❌ Wrong! Try again');
          doShake();
          setTimeout(() => {
            setLetters((prev) => prev.map(() => ''));
            setStatus('');
            setMsg('');
          }, 1100);
        }
      } catch {
        setLetters((prev) => prev.map(() => ''));
        flash('Network error');
      } finally {
        setBusy(false);
      }
    },
    [playerId, bal, onComplete, setHints]
  );

  const onKey = (k: string) => {
    if (!info || busy || status === 'ok') return;
    const idx = letters.findIndex((c) => !c);
    if (idx === -1) return;
    const next = [...letters];
    next[idx] = k;
    setLetters(next);
    if (next.every(Boolean)) check(next);
  };

  const onBack = () => {
    if (busy || status === 'ok') return;
    for (let i = letters.length - 1; i >= 0; i--) {
      if (letters[i]) {
        const next = [...letters];
        next[i] = '';
        setLetters(next);
        return;
      }
    }
  };

  // Hint: frontend -> backend (saves to DB) -> JSON -> popup. Text only, never fills the boxes.
  const onHint = async () => {
    if (hintBusy || status === 'ok') return;
    setHintBusy(true);
    try {
      const r = await requestLevel49Hint(playerId);
      setHintText(r.hint || DEFAULT_HINT);
      setHintOpen(true);
    } catch (e: any) {
      Alert.alert('Hint unavailable', e?.message || 'Please try again.');
    } finally {
      setHintBusy(false);
    }
  };

  const onSkip = async () => {
    if (!info || busy || status === 'ok') return;
    if (bal < info.skipCost) {
      Alert.alert('Skip', `Need ${info.skipCost} hints. You have ${bal}.`);
      return;
    }
    try {
      const r = await requestLevel49Skip(playerId, bal);
      if (r.ok) {
        setHints(bal - (r.cost || 0));
        onComplete({ skipped: true });
      }
    } catch {
      flash('Network error');
    }
  };

  if (!info) {
    return (
      <View style={[s.root, s.center]}>
        <Garden />
        {!loadErr ? (
          <ActivityIndicator size="large" color="#fff" />
        ) : (
          <View style={s.errBox}>
            <Text style={s.errTitle}>Cannot load Level 49</Text>
            <Text style={s.errMsg}>{loadErr}</Text>
            <Pressable style={s.errBtn} onPress={() => setAttempt((a) => a + 1)}>
              <Text style={s.errBtnTxt}>RETRY</Text>
            </Pressable>
            <Pressable style={[s.errBtn, { backgroundColor: '#8EC9F2' }]} onPress={onExit}>
              <Text style={s.errBtnTxt}>BACK</Text>
            </Pressable>
          </View>
        )}
      </View>
    );
  }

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
            <Text style={s.levelTxt}>LEVEL 49</Text>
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
        <Text style={s.questionTxt}>{QUESTION_TEXT}</Text>
      </View>

      {/* main card: picture + answer boxes + keyboard */}
      <View style={s.card}>
        <TPicture rows={info.rows} u={u} />

        <View>
          <Animated.View style={[s.boxes, { transform: [{ translateX: shake }] }]}>
            {letters.map((c, i) => (
              <View
                key={i}
                style={[
                  s.box,
                  { width: boxW, height: Math.round(boxW * 1.05), borderRadius: boxW / 2 },
                  status === 'ok' && s.boxOk,
                  status === 'bad' && s.boxBad,
                ]}
              >
                <Text style={s.boxText}>{c}</Text>
              </View>
            ))}
          </Animated.View>
          <Text style={[s.msg, status === 'ok' && { color: '#1E8E1E' }, status === 'bad' && { color: '#D83A3A' }]}>
            {msg || ' '}
          </Text>
        </View>

        <View style={s.kb}>
          {KEY_ROWS.map((row, r) => (
            <View key={r} style={s.kbRow}>
              {row.split('').map((k) => (
                <Pressable
                  key={k}
                  onPress={() => onKey(k)}
                  style={({ pressed }) => [s.key, { width: keyW, height: keyH }, pressed && { transform: [{ scale: 0.92 }] }]}
                >
                  <Text style={s.keyTxt}>{k}</Text>
                </Pressable>
              ))}
              {r === 2 && (
                <Pressable style={[s.key, s.keyDel, { width: keyW * 1.5, height: keyH }]} onPress={onBack}>
                  <Text style={s.keyTxt}>⌫</Text>
                </Pressable>
              )}
            </View>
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
          <View style={s.chip}><Text style={s.chipTxt}>💡 {info.skipCost}</Text></View>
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
  questionBar: { marginHorizontal: 20, marginTop: 14, backgroundColor: '#E3DDD6', borderRadius: 26, borderWidth: 2, borderColor: '#EFEAE4', paddingVertical: 12, paddingHorizontal: 16, alignItems: 'center' },
  questionTxt: { fontSize: 19, fontStyle: 'italic', fontFamily: SERIF, color: NAVY, textAlign: 'center' },

  // card
  card: { flex: 1, marginHorizontal: 16, marginTop: 10, backgroundColor: CREAM, borderRadius: 24, borderWidth: 4, borderColor: BROWN, paddingTop: 10, paddingBottom: 8, paddingHorizontal: 4, justifyContent: 'space-between' },
  boxes: { flexDirection: 'row', justifyContent: 'center', gap: 8 },
  box: { borderWidth: 4, borderColor: BROWN, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' },
  boxOk: { backgroundColor: '#B9F29A' },
  boxBad: { backgroundColor: '#FF9C9C' },
  boxText: { fontSize: 26, fontWeight: '900', color: NAVY },
  msg: { textAlign: 'center', height: 22, marginTop: 2, fontWeight: '800', fontSize: 15, color: NAVY },

  kb: { alignSelf: 'stretch', gap: 5 },
  kbRow: { flexDirection: 'row', justifyContent: 'center', gap: 4 },
  key: { borderRadius: 20, backgroundColor: '#fff', borderWidth: 3, borderColor: BROWN, alignItems: 'center', justifyContent: 'center' },
  keyDel: { backgroundColor: '#FFC9A8' },
  keyTxt: { fontSize: 17, fontWeight: '900', color: NAVY },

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