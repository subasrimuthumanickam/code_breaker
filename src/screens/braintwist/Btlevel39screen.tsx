
import React, { useCallback, useEffect, useState } from 'react';
import {
  Alert, SafeAreaView, StyleSheet, Text, TouchableOpacity, View, ActivityIndicator, Modal,
} from 'react-native';
import {
  getLevel39, submitLevel39, searchLevel39, clueLevel39, skipLevel39, Level39Data,
} from './Btlevel39api';
import {
  HomeIcon, GearIcon, BulbIcon, SearchIcon, SkipIcon, CheckIcon, CrossIcon, COLORS,
} from './Btlevel39art';
import { F } from './BTShared';

// Same props as the other BTLevelXXScreen files (see BTGameScreen entry)
interface Props {
  playerId: string | number;
  hints?: number;
  setHints?: (n: number) => void;
  onExit?: () => void;
  onComplete?: (r: any) => void;
}

const KEYS = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];

const NAVY = '#10245e', CREAM = '#fbf1dc', SKY = '#55aef0';
const WOOD = '#a8601f', WOOD_L = '#e09a45', WOOD_D = '#8a4a14';
const HINTS = ['Count the word alphabet.'];

/* =============== BACKGROUND SCENERY (Level 1 look) =============== */
const Cloud = ({ style, w = 90 }: any) => (
  <View pointerEvents="none" style={[{ position: 'absolute', width: w, height: w * 0.45 }, style]}>
    <View style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: w * 0.28, borderRadius: w, backgroundColor: '#fff' }} />
    <View style={{ position: 'absolute', bottom: w * 0.12, left: w * 0.16, width: w * 0.4, height: w * 0.4, borderRadius: w, backgroundColor: '#fff' }} />
    <View style={{ position: 'absolute', bottom: w * 0.12, left: w * 0.46, width: w * 0.32, height: w * 0.32, borderRadius: w, backgroundColor: '#fff' }} />
  </View>
);

const Picket = () => (
  <View style={{ alignItems: 'center' }}>
    <View style={styles.picketTip} />
    <View style={styles.picketBody}>
      <View style={styles.picketDot} />
    </View>
  </View>
);

const Fence = () => (
  <View pointerEvents="none" style={styles.fence}>
    <View style={[styles.rail, { top: 30 }]} />
    <View style={[styles.rail, { top: 54 }]} />
    <View style={styles.pickets}>
      {Array.from({ length: 11 }).map((_, i) => <Picket key={i} />)}
    </View>
  </View>
);

const Shelf = () => (
  <View pointerEvents="none" style={styles.shelfWrap}>
    {/* plant on top */}
    <View style={styles.plant}>
      <View style={[styles.leaf, { height: 46, left: 10, transform: [{ rotate: '-18deg' }], backgroundColor: '#3f9e3a' }]} />
      <View style={[styles.leaf, { height: 54, left: 24, backgroundColor: '#58b84a' }]} />
      <View style={[styles.leaf, { height: 44, left: 38, transform: [{ rotate: '20deg' }], backgroundColor: '#3f9e3a' }]} />
      <View style={styles.pot} />
    </View>
    <View style={styles.shelf}>
      <View style={styles.shelfRow}>
        {['#2fa59b', '#e8508a', '#8a55d6'].map((c, i) => <View key={i} style={[styles.book, { backgroundColor: c, height: 52 + (i === 1 ? 6 : 0) }]} />)}
      </View>
      <View style={styles.shelfBoard} />
      <View style={styles.shelfRow}>
        {['#e0463c', '#2a7fd1', '#47b34a'].map((c, i) => <View key={i} style={[styles.book, { backgroundColor: c, height: 54 - i * 6 }]} />)}
      </View>
      <View style={styles.shelfBoard} />
      <View style={styles.shelfRow}>
        {['#f2c230', '#2a7fd1', '#e8a23c'].map((c, i) => <View key={i} style={[styles.book, { backgroundColor: c, height: 56 - (i === 1 ? 0 : 8) }]} />)}
      </View>
    </View>
  </View>
);

const Bush = () => (
  <View pointerEvents="none" style={styles.bush}>
    <View style={[styles.bushLeaf, { left: 4, height: 70, transform: [{ rotate: '-14deg' }], backgroundColor: '#3f9e3a' }]} />
    <View style={[styles.bushLeaf, { left: 26, height: 82, transform: [{ rotate: '10deg' }], backgroundColor: '#58b84a' }]} />
    <View style={styles.bushFace}>
      <View style={styles.eye} /><View style={[styles.eye, { marginLeft: 16 }]} />
      <View style={[styles.cheek, { left: 8 }]} /><View style={[styles.cheek, { right: 8 }]} />
    </View>
  </View>
);

const Flower = ({ style }: any) => (
  <View pointerEvents="none" style={[{ position: 'absolute', width: 26, height: 26 }, style]}>
    {[0, 1, 2, 3, 4].map((i) => (
      <View key={i} style={{
        position: 'absolute', left: 8, top: 8, width: 10, height: 10, borderRadius: 5, backgroundColor: '#fff',
        transform: [{ rotate: i * 72 + 'deg' }, { translateY: -8 }],
      }} />
    ))}
    <View style={{ position: 'absolute', left: 8, top: 8, width: 10, height: 10, borderRadius: 5, backgroundColor: '#ffd64a' }} />
  </View>
);

const Backdrop = () => (
  <>
    {/* top foliage */}
    <View pointerEvents="none" style={[styles.foliage, { top: -48, left: -50, width: 200, height: 90, backgroundColor: '#3f9a3a' }]} />
    <View pointerEvents="none" style={[styles.foliage, { top: -56, left: 30, width: 150, height: 80, backgroundColor: '#5cb544' }]} />
    <View pointerEvents="none" style={[styles.foliage, { top: -60, right: -60, width: 260, height: 100, backgroundColor: '#3f9a3a' }]} />
    <View pointerEvents="none" style={[styles.foliage, { top: -40, right: 10, width: 120, height: 70, backgroundColor: '#5cb544' }]} />

    <Cloud w={86} style={{ right: 22, top: 112 }} />
    <Cloud w={70} style={{ left: 10, top: '58%' }} />
    <Cloud w={60} style={{ right: 70, top: '52%' }} />

    {/* ground */}
    <View pointerEvents="none" style={styles.hill} />
    <View pointerEvents="none" style={styles.grassFront} />
    <Shelf />
    <Fence />
    <Bush />
    <View pointerEvents="none" style={[styles.rock, { left: -30, width: 120, height: 50 }]} />
    <View pointerEvents="none" style={[styles.rock, { right: -30, width: 130, height: 46, backgroundColor: '#aab2b7' }]} />
    <Flower style={{ left: 70, bottom: 4 }} />
    <Flower style={{ right: 80, bottom: 2 }} />
  </>
);

/* =============== BOTTOM PANEL BUTTON =============== */
const Action = ({ onPress, disabled, children, pill }: any) => (
  <View style={styles.action}>
    <TouchableOpacity onPress={onPress} disabled={disabled} activeOpacity={0.8}>
      {children}
    </TouchableOpacity>
    {pill ? <View style={styles.pill}>{pill}</View> : <View style={{ height: 36 }} />}
  </View>
);

export default function Btlevel39screen({ playerId, setHints, onExit, onComplete }: Props) {
  const userId = String(playerId);
  const [data, setData] = useState<Level39Data | null>(null);
  const [coins, setCoins] = useState(0);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<'ok' | 'bad' | null>(null);
  const [note, setNote] = useState('');
  const [hintOpen, setHintOpen] = useState(false);

  const flash = (m: string) => {
    setNote(m);
    setTimeout(() => setNote(''), 2200);
  };

  const load = useCallback(async () => {
    setLoading(true);
    const res = await getLevel39(userId);
    if (res.success && res.data) {
      setData(res.data);
      setCoins(res.data.coins);
    } else {
      Alert.alert('Error', res.message || 'Could not load level');
    }
    setLoading(false);
  }, [userId]);

  useEffect(() => { load(); }, [load]);

  // keep the global hint (bulb) balance in sync with this level's balance
  useEffect(() => { if (data) setHints?.(coins); }, [coins]);

  const press = (k: string) => {
    if (result === 'ok') return;
    if (input.length < 3) setInput(input + k);
  };

  const submit = async () => {
    if (!input || busy || result === 'ok') return;
    setBusy(true);
    const res = await submitLevel39(userId, input);
    setBusy(false);
    if (!res.success || !res.data) return flash(res.message || 'Network error');
    setCoins(res.data.coins);
    if (res.data.correct) {
      setResult('ok');
      flash('Correct! 🎉');
      setTimeout(() => onComplete?.({ attempts: 1, skipped: false }), 1300);
    } else {
      setResult('bad');
      flash('Not quite. Try again!');
      setTimeout(() => { setResult(null); setInput(''); }, 800);
    }
  };

  // SEARCH (free) -> backend call first, then open the HINTS popup
  const search = async () => {
    if (busy) return;
    setBusy(true);
    const res = await searchLevel39(userId);
    setBusy(false);
    if (res.data) setCoins(res.data.coins);
    if (res.success) setHintOpen(true);
    else flash(res.message || 'Try again');
  };

  const clue = async () => {
    if (busy) return;
    // play your clue video/ad here, then credit the reward:
    setBusy(true);
    const res = await clueLevel39(userId);
    setBusy(false);
    if (res.success && res.data) {
      setCoins(res.data.coins);
      flash(`+${res.data.added} hints`);
    } else flash(res.message || 'Try again');
  };

  const skip = async () => {
    if (busy) return;
    setBusy(true);
    const res = await skipLevel39(userId);
    setBusy(false);
    if (res.data) setCoins(res.data.coins);
    if (res.success && res.data) onComplete?.({ attempts: 1, skipped: true });
    else flash(res.message || 'Not enough hints');
  };

  if (loading || !data) {
    return (
      <View style={styles.center}>
        <Backdrop />
        <ActivityIndicator size="large" color={WOOD} />
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <Backdrop />
      <SafeAreaView style={styles.safe}>
        {/* header */}
        <View style={styles.header}>
          <View style={styles.row}>
            <TouchableOpacity style={styles.yellowBtn} onPress={onExit}><HomeIcon size={20} /></TouchableOpacity>
            <TouchableOpacity style={styles.yellowBtn}><GearIcon size={20} /></TouchableOpacity>
          </View>

          {/* hanging wooden sign */}
          <View style={styles.signWrap} pointerEvents="box-none">
            <View style={styles.chains}><View style={styles.chain} /><View style={styles.chain} /></View>
            <View style={styles.levelSign}>
              <View style={styles.signGrain} />
              <Text style={styles.arrowS}>{'<'}</Text>
              <Text style={styles.levelText}>LEVEL {data.level}</Text>
              <Text style={styles.arrowS}>{'>'}</Text>
            </View>
          </View>

          <View style={styles.coinPill}>
            <Text style={styles.coinText}>{coins}</Text>
            <View style={styles.coinBulb}><BulbIcon size={30} /></View>
          </View>
        </View>

        {/* question */}
        <View style={styles.questionPill}>
          <Text style={styles.qArrow}>{'<'}</Text>
          <Text style={styles.questionText}>{data.question}</Text>
          <Text style={styles.qArrow}>{'>'}</Text>
        </View>

        {/* notebook paper */}
        <View style={styles.paper}>
          <View style={styles.holes}>
            {Array.from({ length: 8 }, (_, i) => <View key={i} style={styles.hole} />)}
          </View>
          {[0, 1, 2, 3, 4, 5].map((i) => <View key={i} style={[styles.line, { top: 52 + i * 40 }]} />)}

          <View style={styles.row}>
            <TouchableOpacity style={[styles.roundBtn, { backgroundColor: '#ff2b2b' }]} onPress={() => { if (result !== 'ok') setInput(''); }}>
              <CrossIcon />
            </TouchableOpacity>
            <View style={[styles.answerBox, result === 'ok' && styles.answerOk, result === 'bad' && styles.answerBad]}>
              <Text style={styles.answerText}>{input}</Text>
              {result && (
                <View pointerEvents="none" style={styles.resultIcon}>
                  {result === 'ok' ? <CheckIcon size={44} color="#1fb33a" /> : <CrossIcon size={40} color="#e0302f" />}
                </View>
              )}
            </View>
            <TouchableOpacity style={[styles.roundBtn, { backgroundColor: '#8ae234' }]} onPress={submit} disabled={busy}>
              <CheckIcon />
            </TouchableOpacity>
          </View>

          <View style={styles.keypad}>
            {KEYS.map((k) => (
              <TouchableOpacity key={k} style={styles.key} onPress={() => press(k)}>
                <Text style={styles.keyText}>{k}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {!!note && <Text style={styles.note}>{note}</Text>}

        <View style={{ flex: 1 }} />

        {/* wooden plank panel */}
        <View style={styles.panel}>
          <View style={[styles.screw, { top: 8, left: 10 }]} />
          <View style={[styles.screw, { top: 8, right: 10 }]} />
          <View style={[styles.screw, { bottom: 8, left: 10 }]} />
          <View style={[styles.screw, { bottom: 8, right: 10 }]} />
          <View style={[styles.grain, { top: 22, left: 40, width: 90 }]} />
          <View style={[styles.grain, { top: 64, right: 30, width: 110 }]} />
          <View style={[styles.grain, { bottom: 24, left: 70, width: 120 }]} />

          <View style={styles.actions}>
            <Action onPress={search} disabled={busy}>
              <View style={[styles.circle, { backgroundColor: '#9bdc2f', borderColor: '#d7f08a' }]}>
                <SearchIcon />
              </View>
            </Action>

            <Action
              onPress={clue}
              disabled={busy}
              pill={<><View style={styles.coinDot} /><Text style={styles.pillText}>{'+' + data.costs.clue}</Text></>}
            >
              <View style={[styles.circle, { backgroundColor: '#f6e9d0', borderColor: '#efd9b3' }]}>
                <View style={styles.videoBox}><Text style={styles.videoPlay}>▶</Text></View>
              </View>
            </Action>

            <Action
              onPress={skip}
              disabled={busy}
              pill={<><BulbIcon size={16} /><Text style={styles.pillText}>{String(data.costs.skip)}</Text></>}
            >
              <View style={[styles.circle, { backgroundColor: '#ef4452', borderColor: '#f6e9d0' }]}>
                <SkipIcon />
              </View>
            </Action>
          </View>
        </View>
      </SafeAreaView>

      {/* HINTS POPUP */}
      <Modal visible={hintOpen} transparent animationType="fade" onRequestClose={() => setHintOpen(false)}>
        <View style={styles.overlay}>
          <View style={styles.modal}>
            <View style={styles.mHead}>
              <Text style={styles.mTitle}>HINTS</Text>
              <TouchableOpacity style={styles.mClose} onPress={() => setHintOpen(false)} activeOpacity={0.8}>
                <Text style={styles.mX}>✕</Text>
              </TouchableOpacity>
            </View>
            {HINTS.map((h, i) => (
              <View key={i} style={styles.hCard}>
                <View style={styles.hNum}><Text style={styles.hNumT}>{i + 1}</Text></View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.hTitle}>{'Hint ' + (i + 1)}</Text>
                  <Text style={styles.hText}>{h}</Text>
                </View>
              </View>
            ))}
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: SKY, overflow: 'hidden' },
  safe: { flex: 1, paddingHorizontal: 12, paddingBottom: 14, paddingTop: 8 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: SKY, overflow: 'hidden' },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 },

  /* ---- scenery ---- */
  foliage: { position: 'absolute', borderRadius: 200 },
  hill: { position: 'absolute', bottom: 0, left: '-25%', width: '150%', height: '40%', borderTopLeftRadius: 320, borderTopRightRadius: 320, backgroundColor: '#78cb45' },
  grassFront: { position: 'absolute', left: 0, right: 0, bottom: 0, height: '24%', backgroundColor: '#5fb534' },

  fence: { position: 'absolute', left: 0, right: 0, bottom: '23%', height: 84 },
  rail: { position: 'absolute', left: 0, right: 0, height: 8, backgroundColor: '#e3a04e', borderTopWidth: 1, borderBottomWidth: 1, borderColor: '#c9812f' },
  pickets: { flexDirection: 'row', justifyContent: 'space-around', alignItems: 'flex-end', height: 84 },
  picketTip: { width: 0, height: 0, borderLeftWidth: 12, borderRightWidth: 12, borderBottomWidth: 14, borderLeftColor: 'transparent', borderRightColor: 'transparent', borderBottomColor: '#f2b866' },
  picketBody: { width: 24, height: 60, backgroundColor: '#f2b866', borderLeftWidth: 1.5, borderRightWidth: 1.5, borderColor: '#d98b3d', alignItems: 'center', paddingTop: 8 },
  picketDot: { width: 5, height: 5, borderRadius: 3, backgroundColor: '#b86f22' },

  shelfWrap: { position: 'absolute', right: 0, bottom: '23%', width: 82, alignItems: 'center' },
  plant: { width: 70, height: 100, alignItems: 'center', justifyContent: 'flex-end' },
  leaf: { position: 'absolute', bottom: 22, width: 22, borderRadius: 14 },
  pot: { width: 48, height: 26, backgroundColor: '#e8892f', borderTopLeftRadius: 4, borderTopRightRadius: 4, borderBottomLeftRadius: 8, borderBottomRightRadius: 8 },
  shelf: { width: 82, backgroundColor: '#e8923a', borderWidth: 3, borderColor: '#d98b3d', borderRightWidth: 0, paddingVertical: 4, paddingHorizontal: 4 },
  shelfRow: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'center', gap: 3, height: 60 },
  book: { width: 16, borderRadius: 2 },
  shelfBoard: { height: 7, backgroundColor: '#f4b25e', marginVertical: 2 },

  bush: { position: 'absolute', left: 0, bottom: '21%', width: 90, height: 120 },
  bushLeaf: { position: 'absolute', bottom: 30, width: 30, borderRadius: 18 },
  bushFace: { position: 'absolute', left: 4, bottom: 0, width: 62, height: 40, borderRadius: 14, backgroundColor: '#fdeee8', flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  eye: { width: 5, height: 5, borderRadius: 3, backgroundColor: '#3a2a2a' },
  cheek: { position: 'absolute', bottom: 8, width: 10, height: 6, borderRadius: 4, backgroundColor: '#f6a9b5' },
  rock: { position: 'absolute', bottom: -18, borderRadius: 60, backgroundColor: '#9aa3a8' },

  /* ---- header ---- */
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 28, height: 44, zIndex: 5 },
  yellowBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: '#ffbf2f', borderWidth: 2, borderColor: '#e08d12', alignItems: 'center', justifyContent: 'center' },
  signWrap: { position: 'absolute', left: 0, right: 0, top: -28, alignItems: 'center' },
  chains: { flexDirection: 'row', gap: 96, height: 28 },
  chain: { width: 3, height: 28, backgroundColor: '#6f6f6f', borderRadius: 2 },
  levelSign: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: WOOD, borderWidth: 3, borderColor: '#7a4012', paddingHorizontal: 14, paddingVertical: 5, borderRadius: 8, elevation: 6, transform: [{ rotate: '-1deg' }], overflow: 'hidden' },
  signGrain: { position: 'absolute', left: 0, right: 0, top: '50%', height: 2, backgroundColor: 'rgba(0,0,0,0.12)' },
  levelText: { fontFamily: F, color: '#fff', fontSize: 22, fontWeight: '900', textShadowColor: '#5a2e0a', textShadowOffset: { width: 0, height: 2 }, textShadowRadius: 0 },
  arrowS: { fontFamily: F, color: '#ffc94d', fontSize: 18, fontWeight: '900' },
  coinPill: { backgroundColor: '#fffdf5', borderRadius: 18, height: 32, minWidth: 64, paddingLeft: 14, paddingRight: 20, justifyContent: 'center', marginRight: 12, borderWidth: 2, borderStyle: 'dashed', borderColor: '#e2dcc8' },
  coinText: { fontFamily: F, fontSize: 20, fontWeight: '900', color: COLORS.navy },
  coinBulb: { position: 'absolute', right: -14, top: -8 },

  /* ---- question ---- */
  questionPill: { flexDirection: 'row', alignItems: 'center', backgroundColor: CREAM, borderRadius: 28, borderWidth: 2, borderColor: '#f3e3bd', paddingVertical: 10, paddingHorizontal: 14, marginTop: 22, marginHorizontal: 10, elevation: 3 },
  qArrow: { fontFamily: F, color: '#f0a030', fontSize: 24, fontWeight: '900', paddingHorizontal: 4 },
  questionText: { flex: 1, textAlign: 'center', fontFamily: 'serif', fontSize: 16, fontStyle: 'italic', fontWeight: '600', color: NAVY },

  /* ---- notebook paper ---- */
  paper: { backgroundColor: '#fffdf8', borderRadius: 14, borderWidth: 3, borderColor: '#e3a04e', marginTop: 14, paddingTop: 34, paddingBottom: 18, alignItems: 'center', elevation: 5, overflow: 'hidden' },
  holes: { position: 'absolute', top: 6, left: 0, right: 0, flexDirection: 'row', justifyContent: 'space-around' },
  hole: { width: 16, height: 16, borderRadius: 8, backgroundColor: '#bfe0f5' },
  line: { position: 'absolute', left: 0, right: 0, height: 2, backgroundColor: '#e3f0ee' },
  roundBtn: { width: 50, height: 50, borderRadius: 25, borderWidth: 2, borderColor: COLORS.navy, alignItems: 'center', justifyContent: 'center' },
  answerBox: { width: 160, height: 50, borderRadius: 25, borderWidth: 2.5, borderColor: COLORS.navy, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' },
  answerOk: { borderColor: '#1fb33a', backgroundColor: '#eaffec' },
  answerBad: { borderColor: '#e0302f', backgroundColor: '#ffeceb' },
  answerText: { fontFamily: F, fontSize: 28, fontWeight: '900', color: COLORS.navy },
  resultIcon: { position: 'absolute', right: 10, top: 2, bottom: 2, justifyContent: 'center' },
  keypad: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', width: 320, marginTop: 14, gap: 8 },
  key: { width: 56, height: 56, borderRadius: 28, backgroundColor: '#eceff3', borderWidth: 2, borderColor: COLORS.navy, alignItems: 'center', justifyContent: 'center' },
  keyText: { fontFamily: F, fontSize: 26, fontWeight: '900', color: COLORS.navy },
  note: { textAlign: 'center', marginTop: 10, fontFamily: F, fontSize: 17, fontWeight: '800', color: COLORS.navy, backgroundColor: 'rgba(255,255,255,0.88)', alignSelf: 'center', paddingHorizontal: 14, paddingVertical: 4, borderRadius: 14, overflow: 'hidden' },

  /* ---- wooden plank panel ---- */
  panel: { marginBottom: 16, paddingVertical: 14, paddingHorizontal: 10, backgroundColor: WOOD_L, borderWidth: 5, borderColor: WOOD_D, borderRadius: 32, elevation: 6, overflow: 'hidden' },
  screw: { position: 'absolute', width: 9, height: 9, borderRadius: 5, backgroundColor: '#7a3f12' },
  grain: { position: 'absolute', height: 2, borderRadius: 1, backgroundColor: 'rgba(138,74,20,0.35)' },
  actions: { flexDirection: 'row', justifyContent: 'space-around', alignItems: 'flex-start' },
  action: { alignItems: 'center' },
  circle: { width: 64, height: 64, borderRadius: 32, borderWidth: 4, alignItems: 'center', justifyContent: 'center' },
  pill: { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: 'rgba(90,40,10,0.85)', borderRadius: 16, paddingHorizontal: 12, paddingVertical: 4, marginTop: 8, height: 28 },
  pillText: { fontFamily: F, color: '#fff', fontWeight: '900', fontSize: 15 },
  coinDot: { width: 12, height: 12, borderRadius: 6, backgroundColor: '#ffc83d' },
  videoBox: { width: 30, height: 26, borderRadius: 4, backgroundColor: '#8a55d6', borderWidth: 2, borderColor: '#3a2a5a', alignItems: 'center', justifyContent: 'center' },
  videoPlay: { color: '#fff', fontSize: 11 },

  /* ---- hints popup ---- */
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.55)', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 18 },
  modal: { width: '100%', backgroundColor: '#faf1e4', borderRadius: 28, borderWidth: 5, borderColor: '#f09a2a', paddingHorizontal: 20, paddingTop: 16, paddingBottom: 22 },
  mHead: { alignItems: 'center', justifyContent: 'center', marginBottom: 12, minHeight: 44 },
  mTitle: { fontFamily: F, fontSize: 28, fontWeight: '900', color: NAVY, textAlign: 'center' },
  mClose: { position: 'absolute', right: -6, top: -4, width: 38, height: 38, borderRadius: 19, backgroundColor: '#ffd64a', borderWidth: 3, borderColor: '#3a2a1a', alignItems: 'center', justifyContent: 'center' },
  mX: { fontSize: 20, fontWeight: '900', color: '#e5383b', lineHeight: 24 },
  hCard: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: '#fffaf2', borderRadius: 20, borderWidth: 2, borderColor: '#3ec95a', paddingVertical: 12, paddingHorizontal: 14, marginBottom: 8 },
  hNum: { width: 52, height: 52, borderRadius: 26, backgroundColor: '#c06a22', alignItems: 'center', justifyContent: 'center' },
  hNumT: { fontFamily: F, fontSize: 28, fontWeight: '900', color: '#fff' },
  hTitle: { fontFamily: F, fontSize: 19, fontWeight: 'bold', color: '#c06a22' },
  hText: { fontFamily: 'serif', fontSize: 16, fontStyle: 'italic', fontWeight: '600', color: NAVY, marginTop: 2 },
});