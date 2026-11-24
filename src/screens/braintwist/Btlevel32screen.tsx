
import React, {useEffect, useRef, useState} from 'react';
import {View, Text, TouchableOpacity, Pressable, Animated, PanResponder, StyleSheet, useWindowDimensions} from 'react-native';
import {F, INK, Stage, Coin} from './BTShared';
import {Icon} from './Art';
import {Bird} from './Btlevel32art';
import * as api from './Btlevel32api';
import * as mainApi from './api';

const SKY = '#5cc0f5', NAVY = '#10245e', CREAM = '#faf0e2';
const SKIP_COST = 50;
const LETTERS: api.Letter[] = ['A', 'B', 'C', 'D'];

// the one and only hint for this level
const HINT_TEXT = "The correct shadow must match the bird's exact outline.";

const measure = (ref: any) =>
  new Promise<any>(res => {
    if (!ref) return res(null);
    ref.measureInWindow((x: number, y: number, w: number, h: number) => res({x, y, w, h}));
  });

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

const Book = ({ c, h, w = 14 }: any) => (
  <View style={{ width: w, height: h, backgroundColor: c, marginRight: 2, borderTopLeftRadius: 2, borderTopRightRadius: 2 }} />
);

const Meadow = () => (
  <View style={StyleSheet.absoluteFill} pointerEvents="none">
    <View style={{ flex: 1, backgroundColor: '#5cc0f5' }} />
    {/* top bushes */}
    <View style={{ position: 'absolute', top: -160, left: -90, width: 270, height: 230, borderRadius: 135, backgroundColor: '#5bbb43' }} />
    <View style={{ position: 'absolute', top: -140, left: 20, width: 160, height: 170, borderRadius: 85, backgroundColor: '#66c64a' }} />
    <View style={{ position: 'absolute', top: -160, right: -90, width: 300, height: 230, borderRadius: 150, backgroundColor: '#66c64a' }} />
    <View style={{ position: 'absolute', top: -130, right: 40, width: 150, height: 150, borderRadius: 75, backgroundColor: '#5bbb43' }} />
    {/* clouds */}
    <Cloud style={{ top: 94, right: 14 }} />
    <Cloud style={{ top: 452, left: -14, width: 74 }} />
    {/* hills (big circles, only the top arc shows) */}
    <View style={{ position: 'absolute', bottom: -500, left: -100, width: 800, height: 800, borderRadius: 400, backgroundColor: '#8bd653' }} />
    <View style={{ position: 'absolute', bottom: -985, left: -400, width: 1200, height: 1200, borderRadius: 600, backgroundColor: '#6fcf3a' }} />
    {/* fence */}
    <View style={{ position: 'absolute', left: 0, right: 0, bottom: 180, height: 74 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-around' }}>
        {Array.from({ length: 9 }).map((_, i) => (
          <View key={i} style={{ width: 30, height: 74, backgroundColor: '#efbc73', borderTopLeftRadius: 15, borderTopRightRadius: 15, borderWidth: 2, borderColor: '#d9a050' }} />
        ))}
      </View>
      <View style={{ position: 'absolute', top: 24, left: 0, right: 0, height: 10, backgroundColor: '#f4c27a', borderTopWidth: 2, borderBottomWidth: 2, borderColor: '#d9a050' }} />
      <View style={{ position: 'absolute', top: 50, left: 0, right: 0, height: 10, backgroundColor: '#f4c27a', borderTopWidth: 2, borderBottomWidth: 2, borderColor: '#d9a050' }} />
    </View>
    {/* bookshelf with potted plant (right, in front of hills and fence) */}
    <View style={{ position: 'absolute', right: 6, top: 262, width: 54, height: 56, alignItems: 'center' }}>
      <View style={{ position: 'absolute', top: 0, left: 4, width: 18, height: 40, borderRadius: 10, backgroundColor: '#58b132', transform: [{ rotate: '-14deg' }] }} />
      <View style={{ position: 'absolute', top: -14, left: 18, width: 20, height: 52, borderRadius: 10, backgroundColor: '#6fc842' }} />
      <View style={{ position: 'absolute', top: 2, right: 2, width: 18, height: 40, borderRadius: 10, backgroundColor: '#81d24c', transform: [{ rotate: '14deg' }] }} />
      <View style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 26, borderRadius: 4, backgroundColor: '#e58a3e' }} />
    </View>
    <View style={{ position: 'absolute', right: 0, top: 314, width: 68, height: 290, backgroundColor: '#d58a33', borderLeftWidth: 4, borderColor: '#e8a24a' }}>
      <View style={{ position: 'absolute', top: 0, left: -4, right: 0, height: 14, backgroundColor: '#f2b862' }} />
      <View style={{ position: 'absolute', top: 87, left: -4, right: 0, height: 12, backgroundColor: '#f2b862' }} />
      <View style={{ position: 'absolute', top: 173, left: -4, right: 0, height: 12, backgroundColor: '#f2b862' }} />
      <View style={{ position: 'absolute', top: 260, left: -4, right: 0, height: 14, backgroundColor: '#f2b862' }} />
      <View style={{ position: 'absolute', top: 34, left: 6, flexDirection: 'row', alignItems: 'flex-end' }}>
        <Book c="#2aa3a3" h={52} /><Book c="#f06fa8" h={58} /><Book c="#8a5cf0" h={50} />
      </View>
      <View style={{ position: 'absolute', top: 120, left: 6, flexDirection: 'row', alignItems: 'flex-end' }}>
        <Book c="#e84a4a" h={50} /><Book c="#3a7bd5" h={44} w={12} /><Book c="#4fae35" h={56} w={18} />
      </View>
      <View style={{ position: 'absolute', top: 206, left: 6, flexDirection: 'row', alignItems: 'flex-end' }}>
        <Book c="#ffd23f" h={46} /><Book c="#3a7bd5" h={58} w={18} /><Book c="#f08a3a" h={40} />
      </View>
    </View>

    <Sprout style={{ bottom: 168, left: 8 }} />
    {/* flowers & grass */}
    <Flower style={{ bottom: 190, right: 14 }} />
    <Flower style={{ bottom: 14, left: 100 }} />
    <Flower style={{ bottom: 6, right: 100 }} />
    <Blade style={{ bottom: 120, right: 22 }} />
    <Blade style={{ bottom: 120, right: 34, height: 16 }} />
    <Blade style={{ bottom: 6, left: 12 }} />
    <Blade style={{ bottom: 6, left: 24, height: 16 }} />
    <Blade style={{ bottom: 4, right: 40 }} />
  </View>
);

export default function BTLevel32Screen({playerId, hints, setHints, onExit, onComplete}: any) {
  const {width: W, height: H} = useWindowDimensions();
  const wide = W >= 700;
  const gap = 12, pad = 14;
  const rowW = Math.min(W, 980);
  const cols = wide ? 4 : 2;
  const optW = Math.min(230, (rowW - pad * 2 - gap * (cols - 1)) / cols);

  const topH = 80, bannerH = 60, matH = 132, woodPad = 30;
  const R = Math.max(250, H - topH - bannerH - matH - 70);
  const cardH = wide ? R * 0.6 : R * 0.42;
  const optAreaH = R - cardH;
  const optH = Math.max(86, Math.min(200, wide ? optAreaH - woodPad : (optAreaH - woodPad - gap) / 2));
  const mainBird = Math.max(150, Math.min(wide ? 340 : 300, W - 90, (cardH - 20) / 0.867));
  const optBird = Math.min(optW * 0.84, (optH - 12) / 0.867);

  const [lv, setLv] = useState<api.L32Start | null>(null);
  const [pick, setPick] = useState<api.Letter | null>(null);
  const [ok, setOk] = useState<boolean | null>(null);
  const [hintOpen, setHintOpen] = useState(false);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);

  const shake = useRef(new Animated.Value(0)).current;
  const pan = useRef(new Animated.ValueXY()).current;
  const sc = useRef(new Animated.Value(1)).current;
  const optRefs = useRef<any[]>([]);
  const birdRef = useRef<any>(null);
  const startRect = useRef<any>(null);
  const latest = useRef<any>({});
  const bal = Number(hints) || 0;

  const flash = (m: string) => { setNote(m); setTimeout(() => setNote(''), 1600); };
  const doShake = () =>
    Animated.sequence([10, -10, 6, -6, 0].map(v =>
      Animated.timing(shake, {toValue: v, duration: 55, useNativeDriver: true}))).start();
  const back = () =>
    Animated.parallel([
      Animated.spring(pan, {toValue: {x: 0, y: 0}, useNativeDriver: false}),
      Animated.spring(sc, {toValue: 1, useNativeDriver: false}),
    ]).start();

  const load = () => {
    api.start(playerId).then(setLv).catch(() => flash('Cannot load level 32'));
  };
  useEffect(load, []);

  // the bird was dropped on option "l"
  const choose = async (l: api.Letter) => {
    if (!lv || busy || ok) { back(); return; }
    setBusy(true);
    setPick(l);
    try {
      const r = await api.answer(lv.sessionId, playerId, l);
      if (r.correct) {
        setOk(true);
        setTimeout(() => onComplete({...r, skipped: false}), 1000);
      } else {
        setOk(false);
        doShake();
        flash('Not quite. Try again!');
        setTimeout(() => { setPick(null); setOk(null); back(); }, 800);
      }
    } catch {
      setPick(null);
      flash('Network error');
      back();
    } finally {
      setBusy(false);
    }
  };
  latest.current = {lv, busy, ok, hintOpen, choose};

  const drop = async (px: number, py: number) => {
    const L = latest.current;
    let hit = -1, rect: any = null;
    for (let i = 0; i < 4; i++) {
      const r = await measure(optRefs.current[i]);
      if (r && px >= r.x - 8 && px <= r.x + r.w + 8 && py >= r.y - 8 && py <= r.y + r.h + 8) { hit = i; rect = r; break; }
    }
    if (hit < 0) { back(); return; }
    const s0 = startRect.current;
    if (s0 && rect) {
      Animated.timing(pan, {
        toValue: {x: rect.x + rect.w / 2 - (s0.x + s0.w / 2), y: rect.y + rect.h / 2 - (s0.y + s0.h / 2)},
        duration: 150, useNativeDriver: false,
      }).start();
    }
    L.choose(LETTERS[hit]);
  };

  const pr = useRef(PanResponder.create({
    onStartShouldSetPanResponder: () => !!latest.current.lv && !latest.current.busy && !latest.current.ok && !latest.current.hintOpen,
    onPanResponderTerminationRequest: () => false,
    onPanResponderGrant: async () => {
      Animated.spring(sc, {toValue: 0.7, useNativeDriver: false}).start();
      startRect.current = await measure(birdRef.current);
    },
    onPanResponderMove: Animated.event([null, {dx: pan.x, dy: pan.y}], {useNativeDriver: false}),
    onPanResponderRelease: (_, g) => drop(g.moveX, g.moveY),
    onPanResponderTerminate: () => back(),
  })).current;

  /* ---- hint / video / skip ---- */
  // the backend takes the hint cost; the popup always shows HINT_TEXT
  const hint = async () => {
    if (busy || ok || !lv) return;
    setBusy(true);
    try {
      const r = await api.hint(lv.sessionId, playerId, []);
      if (typeof r.hints === 'number') setHints && setHints(r.hints);
      setHintOpen(true);
    } catch (e: any) {
      flash(e?.status === 402 ? 'Not enough hints' : e?.message || 'Network error');
    } finally { setBusy(false); }
  };
  const video = async () => {
    if (busy) return;
    setBusy(true);
    try {
      const r = await (mainApi as any).reward(playerId, 'video');
      setHints && setHints(r.hints);
    } catch {} finally { setBusy(false); }
  };
  const skip = async () => {
    if (busy || ok || !lv) return;
    if (bal < SKIP_COST) { flash('Need ' + SKIP_COST + ' hints. You have ' + bal + '.'); return; }
    setBusy(true);
    try {
      const r = await api.skip(lv.sessionId, playerId);
      setHints && setHints(r.hints);
      setOk(true);
      setTimeout(() => onComplete({success: true, skipped: true, attempts: 1}), 700);
    } catch (e: any) {
      flash(e?.status === 402 ? 'Not enough hints' : e?.message || 'Network error');
    } finally { setBusy(false); }
  };

  return (
    <Stage bg={SKY}>
      <View style={{flex: 1}}>
        <Meadow />

        {/* top part: sits above the shelf so the dragged bird is never hidden */}
        <View style={{alignItems: 'center', paddingTop: 30, paddingHorizontal: pad, zIndex: 10, elevation: 10}}>
          <View style={s.top}>
            <View style={{flexDirection: 'row', gap: 8}}>
              <TouchableOpacity onPress={onExit} style={s.round}><Icon n="home" s={20} /></TouchableOpacity>
              <View style={s.round}><Icon n="gear" s={20} /></View>
            </View>
            <View style={s.sign}>
              <View style={[s.chain, {left: 26}]} />
              <View style={[s.chain, {right: 26}]} />
              <Text style={s.chev}>‹</Text>
              <Text style={s.signt}>LEVEL 32</Text>
              <Text style={s.chev}>›</Text>
            </View>
            <View style={s.pill}><Text style={s.pt}>{hints}</Text><Icon n="bulb" s={22} /></View>
          </View>

          <View style={s.q}><Text style={s.qt}>{lv?.question || 'Loading...'}</Text></View>

          <View style={[s.card, {width: Math.min(mainBird + 80, rowW - pad * 2), height: cardH}]}>
            {lv && (
              <Animated.View ref={birdRef} {...pr.panHandlers}
                style={{zIndex: 20, elevation: 20, transform: [...pan.getTranslateTransform(), {scale: sc}]}}>
                <Bird w={mainBird} v={lv.target} />
              </Animated.View>
            )}
          </View>
        </View>

        <View style={{flex: 1}} />

        {/* shelf with the shadows + mat with the buttons */}
        <View style={s.wood}>
          <Animated.View style={[s.grid, {width: rowW - pad * 2, gap, transform: [{translateX: shake}]}]}>
            {lv?.options.map((v, i) => {
              const l = LETTERS[i];
              const mine = pick === l;
              const border = mine ? (ok === true ? '#3aa655' : ok === false ? '#d9534f' : '#f0a030') : '#eaa24f';
              return (
                <View key={l} ref={(r: any) => { optRefs.current[i] = r; }} collapsable={false}
                  style={[s.opt, {width: optW, height: optH, borderColor: border}]}>
                  <View style={s.badge}><Text style={s.bt}>{l}</Text></View>
                  <Bird w={optBird} v={v} shadow />
                </View>
              );
            })}
          </Animated.View>

          <View style={s.mat}>
            <View style={[s.bolt, {top: 6, left: 8}]} />
            <View style={[s.bolt, {top: 6, right: 8}]} />
            <View style={[s.bolt, {bottom: 6, left: 8}]} />
            <View style={[s.bolt, {bottom: 6, right: 8}]} />
            <View style={s.acol}>
              <Pressable onPress={hint} style={[s.btn, {backgroundColor: '#a4e02a', borderColor: '#fbf3e3'}]}><Icon n="search" s={32} /></Pressable>
              <View style={s.lblRow}><Icon n="bulb" s={14} /><Text style={s.lbl}>FREE</Text></View>
            </View>
            <View style={s.acol}>
              <Pressable onPress={video} style={[s.btn, {backgroundColor: '#fbf3e3', borderColor: '#fbf3e3'}]}><Icon n="film" s={38} /></Pressable>
              <View style={s.lblRow}><Coin s={12} /><Text style={s.lbl}>+75</Text></View>
            </View>
            <View style={s.acol}>
              <Pressable onPress={skip} style={[s.btn, {backgroundColor: '#ee4558', borderColor: '#fbf3e3'}]}><Icon n="play" s={34} /></Pressable>
              <View style={s.lblRow}><Icon n="bulb" s={14} /><Text style={s.lbl}>{SKIP_COST}</Text></View>
            </View>
          </View>
          {!!note && <Text style={s.note}>{note}</Text>}
          {!lv && !!note && (
            <TouchableOpacity onPress={load}><Text style={s.retry}>Tap to retry</Text></TouchableOpacity>
          )}
        </View>

        {/* HINTS popup */}
        {hintOpen && (
          <View style={s.overlay}>
            <Pressable style={StyleSheet.absoluteFill} onPress={() => setHintOpen(false)} />
            <View style={s.clueCard}>
              <TouchableOpacity style={s.closeBtn} activeOpacity={0.85} onPress={() => setHintOpen(false)}>
                <Text style={s.closeT}>✕</Text>
              </TouchableOpacity>
              <Text style={s.clueTitle}>HINTS</Text>
              <View style={s.clueRow}>
                <View style={s.clueNum}><Text style={s.clueNumT}>1</Text></View>
                <View style={{flex: 1}}>
                  <Text style={s.clueHead}>Hint 1</Text>
                  <Text style={s.clueBody}>{HINT_TEXT}</Text>
                </View>
              </View>
            </View>
          </View>
        )}
      </View>
    </Stage>
  );
}

const s = StyleSheet.create({
  top: {flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', width: '100%', maxWidth: 980},
  round: {width: 46, height: 46, borderRadius: 23, backgroundColor: '#fbc02d', borderWidth: 3, borderColor: '#c98a10', alignItems: 'center', justifyContent: 'center'},
  sign: {flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#bd6b29', borderWidth: 3, borderColor: '#a85a1f', borderRadius: 8, paddingHorizontal: 14, paddingVertical: 4},
  chain: {position: 'absolute', top: -16, width: 3, height: 18, borderRadius: 2, backgroundColor: '#8a8a8a'},
  chev: {fontFamily: F, fontSize: 24, fontWeight: 'bold', color: '#ffc83d'},
  signt: {fontFamily: F, fontSize: 24, fontWeight: 'bold', color: '#fff'},
  pill: {flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#faf0e2', borderRadius: 18, height: 34, paddingHorizontal: 12, borderWidth: 2, borderColor: '#e6e6e6'},
  pt: {fontFamily: F, fontSize: 18, fontWeight: 'bold', color: INK},

  // question (smaller text)
  q: {backgroundColor: CREAM, borderRadius: 28, paddingHorizontal: 22, paddingVertical: 8, marginTop: 14, borderWidth: 2, borderColor: '#f0d9b0'},
  qt: {fontFamily: F, fontSize: 17, fontWeight: 'bold', color: NAVY, textAlign: 'center'},

  card: {marginTop: 12, backgroundColor: CREAM, borderRadius: 26, borderWidth: 6, borderColor: '#e8912e', alignItems: 'center', justifyContent: 'center'},
  wood: {backgroundColor: 'transparent', paddingTop: 30, paddingBottom: 14, alignItems: 'center', zIndex: 1},
  grid: {flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center'},
  opt: {backgroundColor: CREAM, borderRadius: 22, borderWidth: 4, alignItems: 'center', justifyContent: 'center'},
  badge: {position: 'absolute', top: -16, left: -6, width: 38, height: 38, borderRadius: 19, backgroundColor: '#fbc02d', borderWidth: 3, borderColor: '#b8742f', alignItems: 'center', justifyContent: 'center'},
  bt: {fontFamily: F, fontWeight: 'bold', fontSize: 20, color: NAVY},
  mat: {alignSelf: 'stretch', marginHorizontal: 16, flexDirection: 'row', justifyContent: 'space-around', alignItems: 'flex-start', marginTop: 16, paddingVertical: 12, borderRadius: 34, borderWidth: 6, borderColor: '#c97b2e', backgroundColor: '#eaa24f'},
  bolt: {position: 'absolute', width: 10, height: 10, borderRadius: 5, backgroundColor: '#8a4b14'},
  acol: {alignItems: 'center'},
  btn: {width: 62, height: 62, borderRadius: 31, borderWidth: 5, alignItems: 'center', justifyContent: 'center', elevation: 6},
  lblRow: {flexDirection: 'row', alignItems: 'center', gap: 4, height: 24, marginTop: 6, paddingHorizontal: 12, borderRadius: 12, backgroundColor: '#6b4423'},
  lbl: {fontFamily: F, fontSize: 15, fontWeight: 'bold', color: '#fff'},
  note: {marginTop: 8, fontFamily: F, fontSize: 17, fontWeight: 'bold', color: '#c0392b'},
  retry: {marginTop: 6, fontFamily: F, fontSize: 18, fontWeight: 'bold', color: '#1d4fb3', textDecorationLine: 'underline'},

  // HINTS popup
  overlay: {...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.45)', alignItems: 'center', justifyContent: 'center', zIndex: 100, elevation: 50},
  clueCard: {width: '86%', maxWidth: 360, backgroundColor: '#f9efdf', borderColor: '#e8912e', borderWidth: 6, borderRadius: 28, paddingHorizontal: 18, paddingTop: 18, paddingBottom: 10},
  clueTitle: {fontFamily: F, fontSize: 28, fontWeight: '900', color: NAVY, textAlign: 'center', marginBottom: 14},
  closeBtn: {position: 'absolute', top: -4, right: -4, width: 38, height: 38, borderRadius: 19, backgroundColor: '#ffe27a', borderWidth: 3, borderColor: '#e8912e', alignItems: 'center', justifyContent: 'center', zIndex: 2},
  closeT: {fontSize: 18, fontWeight: '900', color: '#ee4558'},
  clueRow: {flexDirection: 'row', alignItems: 'center', gap: 14, borderRadius: 22, borderWidth: 2.5, paddingVertical: 14, paddingHorizontal: 14, marginBottom: 12, backgroundColor: '#fff', borderColor: '#3ec45a'},
  clueNum: {width: 52, height: 52, borderRadius: 26, backgroundColor: '#c0702b', alignItems: 'center', justifyContent: 'center'},
  clueNumT: {fontFamily: F, fontSize: 28, fontWeight: '900', color: '#fff'},
  clueHead: {fontFamily: F, fontSize: 20, fontWeight: '900', color: '#c0702b'},
  clueBody: {fontFamily: F, fontSize: 16, fontStyle: 'italic', color: NAVY, marginTop: 2},
});