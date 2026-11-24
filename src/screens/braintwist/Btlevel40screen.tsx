
import React, { useRef, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Animated, Modal } from 'react-native';
import Btlevel40art from './Btlevel40art';
import { submitAnswer, getClue, skipLevel } from './Btlevel40api';
import { Icon } from './Art';
import { F } from './BTShared';

const SKIP_COST = 50;
const NAVY = '#10245e', CREAM = '#fbf1dc', SKY = '#55aef0';
const WOOD = '#a8601f', WOOD_L = '#e09a45', WOOD_D = '#8a4a14';
const DEFAULT_HINT = 'Drag the books to arrange the numbers.';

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
    <View style={styles.picketBody}><View style={styles.picketDot} /></View>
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
    <View pointerEvents="none" style={[styles.foliage, { top: -48, left: -50, width: 200, height: 90, backgroundColor: '#3f9a3a' }]} />
    <View pointerEvents="none" style={[styles.foliage, { top: -56, left: 30, width: 150, height: 80, backgroundColor: '#5cb544' }]} />
    <View pointerEvents="none" style={[styles.foliage, { top: -60, right: -60, width: 260, height: 100, backgroundColor: '#3f9a3a' }]} />
    <View pointerEvents="none" style={[styles.foliage, { top: -40, right: 10, width: 120, height: 70, backgroundColor: '#5cb544' }]} />

    <Cloud w={86} style={{ right: 22, top: 112 }} />
    <Cloud w={70} style={{ left: 10, top: '58%' }} />
    <Cloud w={60} style={{ right: 70, top: '52%' }} />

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
const Action = ({ onPress, children, pill }: any) => (
  <View style={styles.action}>
    <TouchableOpacity onPress={onPress} activeOpacity={0.8}>{children}</TouchableOpacity>
    {pill ? <View style={styles.pill}>{pill}</View> : <View style={{ height: 36 }} />}
  </View>
);

export default function Btlevel40screen({ playerId, hints, setHints, onExit, onComplete }: any) {
  const [note, setNote] = useState('');
  const [done, setDone] = useState(false);
  const [hintOpen, setHintOpen] = useState(false);
  const [hintText, setHintText] = useState(DEFAULT_HINT);
  const attempts = useRef(0);
  const busy = useRef(false);
  const shake = useRef(new Animated.Value(0)).current;
  const bal = Number(hints) || 0;

  const flash = (m: string) => {
    setNote(m);
    setTimeout(() => setNote(''), 1600);
  };
  const doShake = () =>
    Animated.sequence(
      [10, -10, 6, -6, 0].map((v) => Animated.timing(shake, { toValue: v, duration: 55, useNativeDriver: true }))
    ).start();

  // books dropped -> send the arranged number to the backend (backend checks + saves in DB)
  const onArrange = async (digits: string) => {
    if (busy.current || done) return;
    busy.current = true;
    attempts.current += 1;
    try {
      const res = await submitAnswer(String(playerId), digits);
      if (res.correct) {
        setDone(true);
        flash('Correct! 🎉');
        setTimeout(() => onComplete?.({ ...res, attempts: attempts.current, skipped: false }), 1000);
      } else {
        doShake();
        flash('Not quite. Try again!');
      }
    } catch {
      attempts.current -= 1;
      flash('Server connect aagala');
    } finally {
      busy.current = false;
    }
  };

  // HINT -> backend call; popup shows the hint text returned by the backend
  const onClue = async () => {
    if (busy.current || done) return;
    busy.current = true;
    try {
      const res = await getClue(String(playerId));
      if (res.success) {
        if (typeof res.hints === 'number') setHints?.(res.hints);
        setHintText(res.clue || DEFAULT_HINT);
        setHintOpen(true);
      } else {
        flash(res.message || 'Clue failed');
      }
    } catch {
      flash('Server connect aagala');
    } finally {
      busy.current = false;
    }
  };

  const onSkip = async () => {
    if (busy.current || done) return;
    if (bal < SKIP_COST) return flash('Need ' + SKIP_COST + ' hints. You have ' + bal + '.');
    busy.current = true;
    try {
      const res = await skipLevel(String(playerId));
      if (res.success) {
        setDone(true);
        if (typeof res.hints === 'number') setHints?.(res.hints);
        onComplete?.({ ...res, attempts: Math.max(1, attempts.current), skipped: true });
      } else {
        flash(res.message || 'Skip failed');
      }
    } catch {
      flash('Server connect aagala');
    } finally {
      busy.current = false;
    }
  };

  return (
    <View style={styles.container}>
      <Backdrop />

      {/* top bar */}
      <View style={styles.topBar}>
        <View style={{ flexDirection: 'row', gap: 6 }}>
          <TouchableOpacity style={styles.roundBtn} onPress={onExit}><Icon n="home" s={20} /></TouchableOpacity>
          <TouchableOpacity style={styles.roundBtn}><Icon n="gear" s={20} /></TouchableOpacity>
        </View>

        <View style={styles.signWrap} pointerEvents="box-none">
          <View style={styles.chains}><View style={styles.chain} /><View style={styles.chain} /></View>
          <View style={styles.levelSign}>
            <View style={styles.signGrain} />
            <Text style={styles.arrowS}>{'<'}</Text>
            <Text style={styles.levelText}>LEVEL 40</Text>
            <Text style={styles.arrowS}>{'>'}</Text>
          </View>
        </View>

        <View style={styles.hintBox}>
          <Text style={styles.hintTxt}>{hints}</Text>
          <View style={styles.hintBulb}><Icon n="bulb" s={30} /></View>
        </View>
      </View>

      {/* question (small font) */}
      <View style={styles.question}>
        <Text style={styles.qArrow}>{'<'}</Text>
        <Text style={styles.questionTxt}>Find the secret number 2285.</Text>
        <Text style={styles.qArrow}>{'>'}</Text>
      </View>

      {/* notebook paper */}
      <View style={styles.paper}>
        <View style={styles.holes}>
          {Array.from({ length: 9 }).map((_, i) => <View key={i} style={styles.hole} />)}
        </View>
        {Array.from({ length: 9 }).map((_, i) => (
          <View key={i} style={[styles.ruled, { top: 50 + i * 36 }]} />
        ))}

        <Animated.View style={{ flex: 1, justifyContent: 'center', transform: [{ translateX: shake }] }}>
          <Btlevel40art onArrange={onArrange} locked={done} />
        </Animated.View>

        {!!note && <Text style={styles.note}>{note}</Text>}
      </View>

      {/* wooden plank panel: Hint (search) + Skip */}
      <View style={styles.panel}>
        <View style={[styles.screw, { top: 8, left: 10 }]} />
        <View style={[styles.screw, { top: 8, right: 10 }]} />
        <View style={[styles.screw, { bottom: 8, left: 10 }]} />
        <View style={[styles.screw, { bottom: 8, right: 10 }]} />
        <View style={[styles.grain, { top: 22, left: 40, width: 80 }]} />
        <View style={[styles.grain, { bottom: 24, right: 40, width: 100 }]} />

        <View style={styles.actions}>
          <Action onPress={onClue}>
            <View style={[styles.circle, { backgroundColor: '#9bdc2f', borderColor: '#d7f08a' }]}>
              <Text style={styles.actionIcon}>🔍</Text>
            </View>
          </Action>
          <Action
            onPress={onSkip}
            pill={<><Icon n="bulb" s={16} /><Text style={styles.pillText}>{String(SKIP_COST)}</Text></>}
          >
            <View style={[styles.circle, { backgroundColor: '#ef4452', borderColor: '#f6e9d0' }]}>
              <Text style={styles.actionIcon}>⏭</Text>
            </View>
          </Action>
        </View>
      </View>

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
            <View style={styles.hCard}>
              <View style={styles.hNum}><Text style={styles.hNumT}>1</Text></View>
              <View style={{ flex: 1 }}>
                <Text style={styles.hTitle}>Hint 1</Text>
                <Text style={styles.hText}>{hintText}</Text>
              </View>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: SKY, paddingTop: 36, paddingHorizontal: 12, overflow: 'hidden' },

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
  topBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', height: 44, zIndex: 5 },
  roundBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: '#ffbf2f', borderWidth: 2, borderColor: '#e08d12', alignItems: 'center', justifyContent: 'center' },
  signWrap: { position: 'absolute', left: 0, right: 0, top: -28, alignItems: 'center' },
  chains: { flexDirection: 'row', gap: 96, height: 28 },
  chain: { width: 3, height: 28, backgroundColor: '#6f6f6f', borderRadius: 2 },
  levelSign: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: WOOD, borderWidth: 3, borderColor: '#7a4012', paddingHorizontal: 14, paddingVertical: 5, borderRadius: 8, elevation: 6, transform: [{ rotate: '-1deg' }], overflow: 'hidden' },
  signGrain: { position: 'absolute', left: 0, right: 0, top: '50%', height: 2, backgroundColor: 'rgba(0,0,0,0.12)' },
  levelText: { fontFamily: F, color: '#fff', fontSize: 22, fontWeight: '900', textShadowColor: '#5a2e0a', textShadowOffset: { width: 0, height: 2 }, textShadowRadius: 0 },
  arrowS: { fontFamily: F, color: '#ffc94d', fontSize: 18, fontWeight: '900' },
  hintBox: { backgroundColor: '#fffdf5', borderRadius: 18, height: 32, minWidth: 64, paddingLeft: 14, paddingRight: 20, justifyContent: 'center', marginRight: 12, borderWidth: 2, borderStyle: 'dashed', borderColor: '#e2dcc8' },
  hintTxt: { fontFamily: F, fontSize: 20, fontWeight: '900', color: NAVY },
  hintBulb: { position: 'absolute', right: -14, top: -8 },

  /* ---- question ---- */
  question: { flexDirection: 'row', alignItems: 'center', alignSelf: 'stretch', backgroundColor: CREAM, borderRadius: 28, borderWidth: 2, borderColor: '#f3e3bd', paddingVertical: 10, paddingHorizontal: 14, marginTop: 22, marginHorizontal: 10, elevation: 3 },
  qArrow: { fontFamily: F, color: '#f0a030', fontSize: 24, fontWeight: '900', paddingHorizontal: 4 },
  questionTxt: { flex: 1, textAlign: 'center', fontFamily: 'serif', fontSize: 16, fontStyle: 'italic', fontWeight: '600', color: NAVY },

  /* ---- notebook paper ---- */
  paper: { flex: 1, backgroundColor: '#fffdf8', borderRadius: 14, borderWidth: 3, borderColor: '#e3a04e', marginTop: 14, marginBottom: 12, overflow: 'hidden', elevation: 5 },
  holes: { flexDirection: 'row', justifyContent: 'space-around', marginTop: 10 },
  hole: { width: 18, height: 18, borderRadius: 9, backgroundColor: '#bfe0f5' },
  ruled: { position: 'absolute', left: 0, right: 0, height: 2, backgroundColor: '#e3f0ee' },
  note: { textAlign: 'center', color: '#c0392b', fontFamily: F, fontWeight: '800', fontSize: 17, marginBottom: 10 },

  /* ---- wooden plank panel ---- */
  panel: { marginBottom: 16, paddingVertical: 14, paddingHorizontal: 10, backgroundColor: WOOD_L, borderWidth: 5, borderColor: WOOD_D, borderRadius: 32, elevation: 6, overflow: 'hidden' },
  screw: { position: 'absolute', width: 9, height: 9, borderRadius: 5, backgroundColor: '#7a3f12' },
  grain: { position: 'absolute', height: 2, borderRadius: 1, backgroundColor: 'rgba(138,74,20,0.35)' },
  actions: { flexDirection: 'row', justifyContent: 'space-evenly', alignItems: 'flex-start' },
  action: { alignItems: 'center' },
  circle: { width: 64, height: 64, borderRadius: 32, borderWidth: 4, alignItems: 'center', justifyContent: 'center' },
  actionIcon: { fontSize: 28 },
  pill: { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: 'rgba(90,40,10,0.85)', borderRadius: 16, paddingHorizontal: 12, paddingVertical: 4, marginTop: 8, height: 28 },
  pillText: { fontFamily: F, color: '#fff', fontWeight: '900', fontSize: 15 },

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