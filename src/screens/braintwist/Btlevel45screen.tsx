
import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator, Alert, Animated, Easing, Modal, Platform, Pressable,
  SafeAreaView, StatusBar, StyleSheet, Text, View,
} from 'react-native';
import { Garden } from './Btlevel2screen';
import { GlossyOption } from './Btlevel45art';
import {
  fetchLevel45, checkLevel45, getLevel45Hint, Level45Data,
} from './Btlevel45api';

const SERIF = Platform.select({ ios: 'Georgia', android: 'serif', default: 'serif' });
const DEFAULT_HINT = "Don't focus on the color. Focus on the word written inside it.";

// Used only when the server can't be reached (so the game never gets stuck).
const FALLBACK: Level45Data = {
  level: 45,
  hintCost: 0,
  skipCost: 50,
  stages: [
    {
      stage: 1, prompt: 'Pick the red color!',
      options: [
        { label: 'BLUE', color: '#e8112d' },
        { label: 'PURPLE', color: '#f5a500' },
        { label: 'RED', color: '#ffffff' },
      ],
    },
    {
      stage: 2, prompt: 'Pick the yellow!',
      options: [
        { label: 'BLACK', color: '#d400ff' },
        { label: 'YELLOW', color: '#ffa500' },
        { label: 'ORANGE', color: '#ffd700' },
      ],
    },
    {
      stage: 3, prompt: "Pick the 'red'!",
      options: [
        { label: 'RED', color: '#ffa500' },
        { label: 'BLUE', color: '#3ff7ff' },
        { label: 'ORANGE', color: '#ff0a1f' },
      ],
    },
  ],
};
const FALLBACK_ANSWERS = [0, 2, 0];

export default function Btlevel45screen({ playerId, hints, setHints, onExit, onWatchAd, onComplete }: any) {
  const USER_ID = String(playerId ?? 'guest');
  const bal = Number(hints) || 0;

  const tries = useRef(0);
  const [data, setData] = useState<Level45Data>(FALLBACK);
  const [stageIdx, setStageIdx] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [result, setResult] = useState<'ok' | 'bad' | null>(null);
  const [busy, setBusy] = useState(false);
  const [hintOpen, setHintOpen] = useState(false);
  const [hintText, setHintText] = useState(DEFAULT_HINT);
  const [hintBusy, setHintBusy] = useState(false);

  const fade = useRef(new Animated.Value(1)).current;
  const shake = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    fetchLevel45().then(setData).catch(() => setData(FALLBACK)); // works offline too
  }, []);

  const stage = data.stages[Math.min(stageIdx, data.stages.length - 1)];

  const doShake = () => {
    shake.setValue(0);
    Animated.sequence([
      Animated.timing(shake, { toValue: 1, duration: 60, useNativeDriver: true }),
      Animated.timing(shake, { toValue: -1, duration: 90, useNativeDriver: true }),
      Animated.timing(shake, { toValue: 1, duration: 90, useNativeDriver: true }),
      Animated.timing(shake, { toValue: 0, duration: 60, useNativeDriver: true }),
    ]).start();
  };

  const goNextStage = () => {
    Animated.timing(fade, { toValue: 0, duration: 200, easing: Easing.out(Easing.quad), useNativeDriver: true })
      .start(() => {
        setStageIdx((i) => i + 1);
        setPicked(null);
        setResult(null);
        Animated.timing(fade, { toValue: 1, duration: 250, useNativeDriver: true }).start(() => setBusy(false));
      });
  };

  const onPick = async (i: number) => {
    if (busy) return;
    setBusy(true);
    setPicked(i);
    tries.current += 1;

    const isLastStage = stageIdx >= data.stages.length - 1;
    let correct = false;
    let completed = false;
    try {
      const r = await checkLevel45(USER_ID, stage.stage, i);
      correct = r.correct;
      completed = r.completed;
    } catch {
      correct = FALLBACK_ANSWERS[stageIdx] === i; // offline fallback
      completed = correct && isLastStage;
    }

    if (correct) {
      setResult('ok');
      if (completed) {
        setTimeout(() => {
          onComplete?.({ correct: true, attempts: Math.max(1, tries.current), skipped: false });
        }, 900);
      } else {
        setTimeout(goNextStage, 700);
      }
    } else {
      setResult('bad');
      doShake();
      setTimeout(() => {
        setResult(null);
        setPicked(null);
        setBusy(false);
      }, 700);
    }
  };

  // Hint: frontend -> backend (saves to DB) -> JSON -> popup. Text only.
  const onHint = async () => {
    if (hintBusy) return;
    setHintBusy(true);
    try {
      const r = await getLevel45Hint(USER_ID, stage.stage);
      setHintText(r.hint || DEFAULT_HINT);
      setHintOpen(true);
    } catch {
      Alert.alert('Hint unavailable', 'Could not load the hint. Please try again.');
    } finally {
      setHintBusy(false);
    }
  };

  const onSkip = () => {
    if (bal < data.skipCost) {
      Alert.alert('Skip', `Need ${data.skipCost} hints. You have ${bal}.`);
      return;
    }
    setHints?.(bal - data.skipCost);
    onComplete?.({ skipped: true, attempts: Math.max(1, tries.current) });
  };

  const shakeX = shake.interpolate({ inputRange: [-1, 1], outputRange: [-10, 10] });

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

      {/* question */}
      <Animated.View style={[s.questionBar, { opacity: fade }]}>
        <Text style={s.questionTxt}>{stage.prompt}</Text>
      </Animated.View>

      {/* main card: 3 colour buttons */}
      <View style={s.card}>
        <Animated.View style={[s.cardBody, { opacity: fade }]}>
          <Animated.View style={[s.options, { transform: [{ translateX: shakeX }] }]}>
            {stage.options.map((o, i) => (
              <GlossyOption
                key={`${stage.stage}-${i}`}
                label={o.label}
                color={o.color}
                state={picked === i ? result : null}
                disabled={busy}
                onPress={() => onPick(i)}
              />
            ))}
          </Animated.View>
        </Animated.View>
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
  questionBar: { marginHorizontal: 20, marginTop: 14, backgroundColor: '#E3DDD6', borderRadius: 26, borderWidth: 2, borderColor: '#EFEAE4', paddingVertical: 12, paddingHorizontal: 16, alignItems: 'center' },
  questionTxt: { fontSize: 21, fontStyle: 'italic', fontFamily: SERIF, color: NAVY, textAlign: 'center' },

  // card
  card: { flex: 1, marginHorizontal: 16, marginTop: 10, backgroundColor: CREAM, borderRadius: 24, borderWidth: 4, borderColor: BROWN },
  cardBody: { flex: 1, paddingVertical: 8 },
  options: { flex: 1, justifyContent: 'space-evenly', alignItems: 'center', alignSelf: 'stretch' },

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