
import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator, Animated, PanResponder, Pressable, StyleSheet, Text, useWindowDimensions, View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  fetchLevel50Info, Level50Info, Move, reportLevel50Progress, requestLevel50Clue, requestLevel50Skip,
  submitLevel50Answer,
} from './Btlevel50api';
import {
  Bulb, COLORS, HintCounter, HintsModal, LevelSign, Plank, QuestionPill, RoomBackground, WallSwitch,
  WoodCircle, WoodPanel,
} from './Btlevel50art';

const TWO_ON_HINT = 'Try dragging the bulb when two bulbs are on.';

type Props = {
  playerId: string;
  hints: number;
  setHints: (n: number) => void;
  onExit: () => void;
  onComplete: (info?: { skipped?: boolean; reward?: number }) => void;
};

export default function BTLevel50Screen({ playerId, hints, setHints, onExit, onComplete }: Props) {
  const { width: W, height: H } = useWindowDimensions();
  const u = Math.max(0.7, Math.min(1, H / 820));
  const ringD = Math.round(Math.min(104, (W * 0.78 - 20) / 3));
  const bulbSize = Math.round(ringD * 0.46);
  const panelH = Math.round(112 * Math.max(u, 0.85));

  const [info, setInfo] = useState<Level50Info | null>(null);
  const [bulbs, setBulbs] = useState<boolean[]>([false, false, false]);
  const [sw, setSw] = useState<boolean[]>([false, false, false, false]);
  const [status, setStatus] = useState<'' | 'ok' | 'bad'>('');
  const [msg, setMsg] = useState('');
  const [loadErr, setLoadErr] = useState('');
  const [attempt, setAttempt] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [hintList, setHintList] = useState<string[]>([]);
  const [showHints, setShowHints] = useState(false);
  const [nudge, setNudge] = useState(false); // bulb 3 pulses after the backend hint

  const movesR = useRef<Move[]>([]);
  const busyR = useRef(false);
  const doneR = useRef(false);
  const seqR = useRef(0);
  const dropR = useRef<(moveX: number) => void>(() => {});
  const msgTimer = useRef<any>(null);
  const pan = useRef(new Animated.ValueXY()).current;
  const pulse = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    setLoadErr('');
    fetchLevel50Info(playerId)
      .then((d) => {
        if (!d || !d.ok || !Array.isArray(d.switches)) throw new Error(d?.error || 'Bad level data');
        setInfo(d);
      })
      .catch((e: any) => setLoadErr(e?.name === 'AbortError' ? 'Server timeout' : e?.message || 'Server connect aagala'));
  }, [playerId, attempt]);

  useEffect(() => {
    if (!nudge) {
      pulse.setValue(1);
      return;
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1.12, duration: 500, useNativeDriver: false }),
        Animated.timing(pulse, { toValue: 1, duration: 500, useNativeDriver: false }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [nudge, pulse]);

  const flash = (m: string, ms = 1800) => {
    setMsg(m);
    if (msgTimer.current) clearTimeout(msgTimer.current);
    msgTimer.current = setTimeout(() => setMsg(''), ms);
  };

  const resetBulbPos = () =>
    Animated.spring(pan, { toValue: { x: 0, y: 0 }, friction: 6, useNativeDriver: false }).start();

  // ---- switch pressed ----
  const toggle = (i: number) => {
    if (!info || doneR.current) return;
    const on = !sw[i];
    const nextSw = [...sw];
    nextSw[i] = on;
    setSw(nextSw);
    const nb = info.switches[i][on ? 'on' : 'off'].map((v) => v === 1);
    setBulbs(nb);
    movesR.current = [...movesR.current, { s: i, on }];
    setStatus('');
    setMsg('');
    setNudge(false);

    // two (or more) bulbs ON -> ask the backend (it saves progress in the DB and sends the hint as JSON)
    const lit = nb.filter(Boolean).length;
    console.log('level50 bulbs lit:', lit, nb);
    if (lit === 2) {
      const seq = ++seqR.current;
      const showFallback = (why: any) => {
        if (seq !== seqR.current || doneR.current) return;
        console.warn('level50 progress failed:', why);
        setNudge(true);
        setHintList([TWO_ON_HINT]);
        setShowHints(true);
      };
      try {
        reportLevel50Progress(playerId, movesR.current)
          .then((r) => {
            if (seq !== seqR.current || doneR.current) return;
            if (r && r.ok && r.stage === 'two_on' && r.hint) {
              setNudge(true);
              setHintList([r.hint]); // only this hint is shown for the two-bulbs step
              setShowHints(true);
            } else {
              showFallback('unexpected response ' + JSON.stringify(r));
            }
          })
          .catch((e: any) => showFallback(e?.message));
      } catch (e: any) {
        showFallback(e?.message); // e.g. api file not updated
      }
    } else {
      seqR.current++;
    }
  };

  // ---- bulb 3 released ----
  dropR.current = async (moveX: number) => {
    setDragging(false);
    if (!info || doneR.current || busyR.current) return resetBulbPos();
    if (moveX < W - 60) return resetBulbPos();

    busyR.current = true;
    try {
      const r = await submitLevel50Answer(playerId, movesR.current, true);
      if (r.correct) {
        doneR.current = true;
        setNudge(false);
        setStatus('ok');
        setMsg('✅ Correct!');
        setHints(hints + (r.reward || 0));
        setTimeout(() => onComplete({ reward: r.reward }), 1300);
      } else {
        setStatus('bad');
        setMsg('❌ Wrong! Try again');
        resetBulbPos();
        setTimeout(() => {
          setStatus('');
          setMsg('');
        }, 1400);
      }
    } catch {
      flash('Network error');
      resetBulbPos();
    } finally {
      busyR.current = false;
    }
  };

  // only bulb 3 can be dragged
  const pr = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => !doneR.current,
      onMoveShouldSetPanResponder: () => !doneR.current,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: () => {
        pan.setValue({ x: 0, y: 0 });
        setDragging(true);
      },
      onPanResponderMove: Animated.event([null, { dx: pan.x, dy: pan.y }], { useNativeDriver: false }),
      onPanResponderRelease: (_e, g) => dropR.current(g.moveX),
      onPanResponderTerminate: () => {
        setDragging(false);
        resetBulbPos();
      },
    })
  ).current;

  // search button: always shows the one hint (from the backend, fallback to the same text)
  const onClue = async () => {
    if (!info || doneR.current) return;
    let text = TWO_ON_HINT;
    try {
      const r = await requestLevel50Clue(playerId);
      if (r && r.ok && r.text) text = r.text;
    } catch {
      /* backend unreachable: keep the fallback text */
    }
    setHintList([text]);
    setShowHints(true);
  };

  const onSkip = async () => {
    if (!info || doneR.current) return;
    if (hints < info.skipCost) return flash('Hints madhiri illa');
    try {
      const r = await requestLevel50Skip(playerId, hints);
      if (r.ok) {
        doneR.current = true;
        setHints(hints - (r.cost || 0));
        onComplete({ skipped: true });
      }
    } catch {
      flash('Network error');
    }
  };

  if (!info) {
    return (
      <View style={[st.root, st.center]}>
        <RoomBackground width={W} height={H} />
        {!loadErr ? (
          <ActivityIndicator size="large" color={COLORS.navy} />
        ) : (
          <View style={{ alignItems: 'center', paddingHorizontal: 24 }}>
            <Text style={[st.msg, { minHeight: undefined, fontSize: 18 }]}>{loadErr}</Text>
            <Pressable style={st.retry} onPress={() => setAttempt((a) => a + 1)}>
              <Text style={st.retryText}>Retry</Text>
            </Pressable>
            <Pressable style={{ marginTop: 16 }} onPress={onExit}>
              <Text style={st.msg}>Home</Text>
            </Pressable>
          </View>
        )}
      </View>
    );
  }

  return (
    <View style={st.root}>
      <RoomBackground width={W} height={H} />

      {/* top bar */}
      <View style={st.topBar}>
        <View style={st.topLeft}>
          <Pressable style={st.roundBtn} onPress={onExit}>
            <Ionicons name="home" size={20} color="#222" />
          </Pressable>
          <Pressable style={st.roundBtn}>
            <Ionicons name="settings-sharp" size={20} color="#222" />
          </Pressable>
        </View>
        <LevelSign level={50} />
        <HintCounter value={hints} />
      </View>

      <View style={{ marginTop: 16 }}>
        <QuestionPill text={info.question} />
      </View>

      {/* bulbs in wooden rings: only bulb 3 can be dragged (above everything while moving) */}
      <View style={[st.bulbRow, { width: ringD * 3 + 24 }]}>
        <WoodCircle d={ringD}>
          <Bulb on={bulbs[0]} size={bulbSize} />
        </WoodCircle>
        <WoodCircle d={ringD}>
          <Bulb on={bulbs[1]} size={bulbSize} />
        </WoodCircle>
        <View style={{ zIndex: 99, elevation: 20 }}>
          <WoodCircle d={ringD}>
            <Animated.View
              {...pr.panHandlers}
              style={[
                st.drag,
                {
                  zIndex: 99, elevation: 20,
                  transform: [...pan.getTranslateTransform(), { scale: pulse }],
                },
                // @ts-ignore (web only) show the grab cursor
                { cursor: dragging ? 'grabbing' : 'grab' },
              ]}
            >
              {/* svg must not steal the touch, otherwise the drag never starts */}
              <View pointerEvents="none">
                <Bulb on={bulbs[2]} size={bulbSize} />
              </View>
            </Animated.View>
          </WoodCircle>
        </View>
      </View>

      {/* 4 switches */}
      <View style={st.switchWrap}>
        <Plank>
          {sw.map((on, i) => (
            <View key={i} style={st.switchCell}>
              <WallSwitch on={on} onPress={() => toggle(i)} size={Math.round(62 * u)} />
            </View>
          ))}
        </Plank>
      </View>

      <Text style={[st.msg, status === 'ok' && st.msgOk, status === 'bad' && st.msgBad]}>{msg}</Text>

      {/* bottom wooden panel: search (hints) + skip */}
      <View style={st.panelWrap}>
        <WoodPanel height={panelH}>
          <View style={st.panelItem}>
            <Pressable style={[st.circle, { backgroundColor: COLORS.green, borderColor: COLORS.greenRing }]} onPress={onClue}>
              <Ionicons name="search" size={32} color="#1D2B15" />
            </Pressable>
            <View style={st.cost}>
              <Ionicons name="bulb" size={13} color={COLORS.yellow} />
              <Text style={st.costText}>FREE</Text>
            </View>
          </View>
          <View style={st.panelItem}>
            <Pressable style={[st.circle, { backgroundColor: COLORS.red, borderColor: '#fff' }]} onPress={onSkip}>
              <Ionicons name="play-forward" size={30} color="#fff" />
            </Pressable>
            <View style={st.cost}>
              <Ionicons name="bulb" size={13} color={COLORS.yellow} />
              <Text style={st.costText}>{info.skipCost}</Text>
            </View>
          </View>
        </WoodPanel>
      </View>

      <HintsModal visible={showHints} hints={hintList} onClose={() => setShowHints(false)} />
    </View>
  );
}

const st = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#9ED8F7', overflow: 'visible' },
  center: { alignItems: 'center', justifyContent: 'center' },
  topBar: {
    flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between',
    paddingTop: 10, paddingHorizontal: 8,
  },
  topLeft: { flexDirection: 'row', width: 96, marginTop: 20 },
  roundBtn: {
    width: 40, height: 40, borderRadius: 20, backgroundColor: COLORS.yellow,
    borderWidth: 2, borderColor: '#B98A1E', alignItems: 'center', justifyContent: 'center', marginRight: 6,
  },
  bulbRow: {
    flexDirection: 'row', justifyContent: 'space-between', alignSelf: 'center',
    marginTop: 30, zIndex: 20, overflow: 'visible',
  },
  drag: { alignItems: 'center', justifyContent: 'center' },
  switchWrap: { marginTop: 36, zIndex: 5 },
  switchCell: { marginHorizontal: 5 },
  msg: {
    textAlign: 'center', marginTop: 14, minHeight: 40, fontWeight: '800', fontSize: 16, color: COLORS.navy,
    paddingHorizontal: 12,
  },
  msgOk: { color: '#1E8E1E', fontSize: 22, fontWeight: '900' },
  msgBad: { color: '#D83A3A', fontSize: 22, fontWeight: '900' },
  panelWrap: { position: 'absolute', left: 0, right: 0, bottom: 10, alignItems: 'center' },
  panelItem: { alignItems: 'center' },
  circle: {
    width: 62, height: 62, borderRadius: 31, borderWidth: 5, alignItems: 'center', justifyContent: 'center', elevation: 4,
  },
  cost: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#7A4A1E', borderRadius: 12,
    paddingHorizontal: 10, paddingVertical: 2, marginTop: -8,
  },
  costText: { color: '#fff', fontWeight: '800', marginLeft: 3, fontSize: 14 },
  retry: { marginTop: 14, backgroundColor: COLORS.green, borderRadius: 24, paddingHorizontal: 28, paddingVertical: 10 },
  retryText: { color: '#1D2B15', fontWeight: '900', fontSize: 20 },
});