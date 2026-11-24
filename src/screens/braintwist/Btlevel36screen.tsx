

import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  PanResponder,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {
  bt36Answer,
  bt36Hint,
  bt36Reward,
  bt36Skip,
  bt36Start,
} from './Btlevel36api';
import {
  BTBulbIcon,
  BTGiftIcon,
  BTIconButtonGlyph,
  BTMagnifierIcon,
  BTVideoIcon,
} from './Btlevel36art';

const SKIP_COST = 50; // keep in sync with the backend costs
const REWARD = 75;
const CORRECT_ANSWER = '36';
const HIT_MARGIN = 34; // how forgiving the drop area is (px)
const NAVY = '#10245e';

type Digit = 3 | 6;
type Rect = { x: number; y: number; w: number; h: number };

type Props = {
  playerId: any;
  hints?: any;
  setHints?: (n: number) => void;
  onExit?: () => void;
  onComplete?: (r: any) => void;
};

const hit = (z: Rect, mx: number, my: number) =>
  mx >= z.x - HIT_MARGIN &&
  mx <= z.x + z.w + HIT_MARGIN &&
  my >= z.y - HIT_MARGIN &&
  my <= z.y + z.h + HIT_MARGIN;

const springBack = (pan: Animated.ValueXY) => {
  Animated.spring(pan, {
    toValue: { x: 0, y: 0 },
    useNativeDriver: false,
    friction: 6,
  }).start();
};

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



// the one and only hint for this level
const HINT_TEXT = 'Look at the level number at the top of the screen.';

export default function BTLevel36Screen({
  playerId,
  hints,
  setHints,
  onExit,
  onComplete,
}: Props) {
  const [bulbs, setBulbs] = useState<number | null>(null);
  const [note, setNote] = useState('');
  const [hintOpen, setHintOpen] = useState(false);
  const [placed3, setPlaced3] = useState(false); // the 3 now sits on X
  const [placed6, setPlaced6] = useState(false); // the 6 now sits on Y
  const [done, setDone] = useState(false);
  const [dragging, setDragging] = useState<0 | 3 | 6>(0);

  const busy = useRef(false);
  const finished = useRef(false);
  const pan3 = useRef(new Animated.ValueXY()).current;
  const pan6 = useRef(new Animated.ValueXY()).current;
  const zoneXRef = useRef<View>(null);
  const zoneYRef = useRef<View>(null);
  const zoneXRect = useRef<Rect>({ x: 0, y: 0, w: 0, h: 0 });
  const zoneYRect = useRef<Rect>({ x: 0, y: 0, w: 0, h: 0 });
  const dropHandler = useRef<(d: Digit, x: number, y: number) => void>(
    () => {}
  );

  const bal = Number(hints ?? bulbs ?? 0);

  const flash = (m: string) => {
    setNote(m);
    setTimeout(() => setNote(''), 1800);
  };

  const syncBalance = (n: number) => {
    setBulbs(n);
    if (setHints) setHints(n);
  };

  useEffect(() => {
    bt36Start(playerId)
      .then((res) => syncBalance(res.hints))
      .catch((e: any) => flash(e.message));
  }, [playerId]);

  const measureZones = () => {
    zoneXRef.current?.measureInWindow((x, y, w, h) => {
      zoneXRect.current = { x, y, w, h };
    });
    zoneYRef.current?.measureInWindow((x, y, w, h) => {
      zoneYRect.current = { x, y, w, h };
    });
  };

  const win = (attempts: number, skipped: boolean) => {
    if (finished.current) return;
    finished.current = true;
    setPlaced3(true);
    setPlaced6(true);
    setDone(true);
    setTimeout(() => {
      if (onComplete) {
        onComplete({ correct: true, attempts: Math.max(1, attempts), skipped });
      }
    }, 1400);
  };

  // both digits are placed (3 on X, 6 on Y) -> ask the server (accept locally if server is down)
  const submitPlaced = async () => {
    if (busy.current || finished.current) return;
    busy.current = true;
    try {
      const res = await bt36Answer(playerId, CORRECT_ANSWER);
      if (res && typeof res.hints === 'number') syncBalance(res.hints);
      if (res?.correct) {
        win(res.attempts ?? 1, false);
      } else {
        setPlaced3(false);
        setPlaced6(false);
        flash('Not quite. Try again!');
      }
    } catch (e: any) {
      win(1, false);
    } finally {
      busy.current = false;
    }
  };

  useEffect(() => {
    if (placed3 && placed6 && !finished.current) submitPlaced();
  }, [placed3, placed6]);

  // refreshed every render so it never uses stale state
  dropHandler.current = (d: Digit, mx: number, my: number) => {
    setDragging(0);
    const pan = d === 3 ? pan3 : pan6;
    const own = d === 3 ? zoneXRect.current : zoneYRect.current;
    const other = d === 3 ? zoneYRect.current : zoneXRect.current;
    if (!finished.current && hit(own, mx, my)) {
      pan.setValue({ x: 0, y: 0 });
      if (d === 3) setPlaced3(true);
      else setPlaced6(true);
    } else {
      if (!finished.current && hit(other, mx, my)) {
        flash('Try the other letter');
      }
      springBack(pan);
    }
  };

  const makeResponder = (d: Digit, pan: Animated.ValueXY) =>
    PanResponder.create({
      onStartShouldSetPanResponder: () => !finished.current,
      onPanResponderGrant: () => {
        measureZones();
        setDragging(d);
        pan.setOffset({ x: 0, y: 0 });
        pan.setValue({ x: 0, y: 0 });
      },
      onPanResponderMove: Animated.event([null, { dx: pan.x, dy: pan.y }], {
        useNativeDriver: false,
      }),
      onPanResponderRelease: (_e, g) => dropHandler.current(d, g.moveX, g.moveY),
      onPanResponderTerminate: () => {
        setDragging(0);
        springBack(pan);
      },
    });

  const resp3 = useRef(makeResponder(3, pan3)).current;
  const resp6 = useRef(makeResponder(6, pan6)).current;

  const onHint = async () => {
    if (busy.current || done) return;
    busy.current = true;
    try {
      const res = await bt36Hint(playerId);
      syncBalance(res.hints);
      setHintOpen(true); // the popup always shows HINT_TEXT
    } catch (e: any) {
      flash(e.message || 'Could not load hint');
    } finally {
      busy.current = false;
    }
  };

  const onGift = async () => {
    if (busy.current || done) return;
    busy.current = true;
    try {
      // TODO: show your rewarded-ad SDK here and call the API only after it finishes
      const res = await bt36Reward(playerId);
      syncBalance(res.hints);
      flash('+' + REWARD + ' hints!');
    } catch (e: any) {
      flash(e.message);
    } finally {
      busy.current = false;
    }
  };

  const onSkip = async () => {
    if (busy.current || done) return;
    if (bal < SKIP_COST) {
      flash('Need ' + SKIP_COST + ' hints. You have ' + bal + '.');
      return;
    }
    busy.current = true;
    try {
      const res = await bt36Skip(playerId);
      syncBalance(res.hints);
      win(res.attempts, true);
    } catch (e: any) {
      flash(e.status === 402 ? 'Not enough hints' : e.message);
    } finally {
      busy.current = false;
    }
  };

  // one draggable digit in the top sign
  const renderDigit = (
    d: Digit,
    pan: Animated.ValueXY,
    resp: ReturnType<typeof PanResponder.create>,
    isPlaced: boolean
  ) => (
    <View style={[s.digitSlot, { zIndex: dragging === d ? 99 : 1 }]}>
      <Animated.View
        {...resp.panHandlers}
        hitSlop={{ top: 12, bottom: 12, left: 6, right: 6 }}
        style={[
          s.digit,
          {
            opacity: isPlaced ? 0 : 1,
            transform: pan.getTranslateTransform(),
            zIndex: dragging === d ? 99 : 1,
            elevation: dragging === d ? 20 : 0,
          },
        ]}
      >
        <Text style={s.signText}>{d}</Text>
      </Animated.View>
    </View>
  );

  return (
    <View style={s.root}>
      <Meadow />

      {/* top bar (raised so the dragged digits can fly over everything) */}
      <View style={s.topBar}>
        <View style={s.roundBtnRow}>
          <Pressable style={s.roundBtn} onPress={onExit}>
            <BTIconButtonGlyph glyph={'⌂'} />
          </Pressable>
          <Pressable style={s.roundBtn}>
            <BTIconButtonGlyph glyph={'⚙'} />
          </Pressable>
        </View>

        <View style={s.signWrap}>
          <View style={[s.string, { left: 24 }]} />
          <View style={[s.string, { right: 24 }]} />
          <View style={s.sign}>
            <Text style={s.arrow}>{'<'}</Text>

            <View style={s.levelRow}>
              <Text style={s.signText}>{'LEVEL '}</Text>

              {/* the draggable 3 and 6 */}
              {renderDigit(3, pan3, resp3, placed3)}
              {renderDigit(6, pan6, resp6, placed6)}
            </View>

            <Text style={s.arrow}>{'>'}</Text>
          </View>
        </View>

        <View style={s.bulbPill}>
          <Text style={s.bulbText}>{bal}</Text>
          <View style={s.bulbIcon}>
            <BTBulbIcon size={26} />
          </View>
        </View>
      </View>

      {/* notebook card */}
      <View style={s.card}>
        <View style={s.rings}>
          {Array.from({ length: 12 }).map((_, i) => (
            <View key={i} style={s.ring} />
          ))}
        </View>

        <View style={s.questionPill}>
          <Text style={s.questionText}>Make this equation correct.</Text>
        </View>

        <View style={s.lines}>
          {Array.from({ length: 6 }).map((_, i) => (
            <View key={i} style={s.line} />
          ))}
        </View>

        <View style={s.equationRow}>
          {/* X: the 3 drops here */}
          <View
            ref={zoneXRef}
            onLayout={measureZones}
            style={[s.zone, dragging !== 0 && s.zoneActive]}
          >
            <Text style={[s.eq, placed3 && s.eqPlaced]}>
              {placed3 ? '3' : 'X'}
            </Text>
          </View>

          <Text style={s.eq}>{' + '}</Text>

          {/* Y: the 6 drops here */}
          <View
            ref={zoneYRef}
            onLayout={measureZones}
            style={[s.zone, dragging !== 0 && s.zoneActive]}
          >
            <Text style={[s.eq, placed6 && s.eqPlaced]}>
              {placed6 ? '6' : 'Y'}
            </Text>
          </View>

          <Text style={s.eq}>{' = 9'}</Text>
        </View>

        <Text style={s.messageText}>{note}</Text>

        {done ? (
          <View style={s.solvedOverlay}>
            <Text style={s.solvedTitle}>Correct!</Text>
            <Text style={s.solvedSub}>3 + 6 = 9</Text>
          </View>
        ) : null}
      </View>

      {/* hint / gift / skip */}
      <View style={s.bar}>
        <View style={[s.bolt, { top: 6, left: 8 }]} />
        <View style={[s.bolt, { top: 6, right: 8 }]} />
        <View style={[s.bolt, { bottom: 6, left: 8 }]} />
        <View style={[s.bolt, { bottom: 6, right: 8 }]} />
        <View style={s.acol}>
          <Pressable style={[s.btn, s.hintBtn]} onPress={onHint}>
            <BTMagnifierIcon />
          </Pressable>
          <View style={s.costPill}>
            <BTBulbIcon size={14} />
            <Text style={s.costText}>FREE</Text>
          </View>
        </View>

        <View style={s.acol}>
          <Pressable style={[s.btn, s.giftBtn]} onPress={onGift}>
            <BTGiftIcon />
          </Pressable>
          <View style={s.costPill}>
            <View style={s.coinDot} />
            <Text style={s.costText}>{'+' + REWARD}</Text>
          </View>
        </View>

        <View style={s.acol}>
          <Pressable style={[s.btn, s.videoBtn]} onPress={onSkip}>
            <BTVideoIcon />
          </Pressable>
          <View style={s.costPill}>
            <BTBulbIcon size={14} />
            <Text style={s.costText}>{SKIP_COST}</Text>
          </View>
        </View>
      </View>

      {hintOpen && (
        <View style={s.overlay}>
          <View style={s.clueCard}>
            <Pressable style={s.closeBtn} onPress={() => setHintOpen(false)}>
              <Text style={s.closeT}>✕</Text>
            </Pressable>
            <Text style={s.clueTitle}>HINTS</Text>
            <View style={s.clueRow}>
              <View style={s.clueNum}>
                <Text style={s.clueNumT}>1</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={s.clueHead}>Hint 1</Text>
                <Text style={s.clueBody}>{HINT_TEXT}</Text>
              </View>
            </View>
          </View>
        </View>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#5cc0f5',
    paddingTop: 28,
    paddingHorizontal: 12,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    zIndex: 50,
    elevation: 10,
  },
  roundBtnRow: { flexDirection: 'row', gap: 6 },
  roundBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#fbc02d',
    borderWidth: 2,
    borderColor: '#c98a10',
    alignItems: 'center',
    justifyContent: 'center',
  },
  signWrap: { alignItems: 'center', paddingTop: 16 },
  string: {
    position: 'absolute',
    top: -8,
    width: 3,
    height: 26,
    backgroundColor: '#8a8a8a',
    borderRadius: 2,
  },
  sign: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#bd6b29',
    borderWidth: 3,
    borderColor: '#a85a1f',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 6,
    overflow: 'visible',
  },
  levelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    overflow: 'visible',
  },
  signText: { color: '#fff', fontSize: 22, fontWeight: '900' },
  arrow: { color: '#ffc83d', fontSize: 22, fontWeight: '900' },
  digitSlot: { width: 15, height: 30, overflow: 'visible' },
  digit: {
    width: 15,
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'visible',
  },
  bulbPill: {
    backgroundColor: '#faf0e2',
    borderRadius: 20,
    height: 38,
    minWidth: 80,
    paddingLeft: 16,
    paddingRight: 28,
    justifyContent: 'center',
    marginTop: 8,
  },
  bulbText: { fontSize: 22, fontWeight: '900', color: NAVY },
  bulbIcon: { position: 'absolute', right: -4, top: 4 },

  card: {
    marginTop: 40,
    alignSelf: 'center',
    width: '92%',
    maxWidth: 420,
    minHeight: 330,
    backgroundColor: '#faf0e2',
    borderRadius: 26,
    borderWidth: 6,
    borderColor: '#e8912e',
    paddingTop: 22,
    paddingBottom: 18,
    paddingHorizontal: 14,
    alignItems: 'center',
    overflow: 'hidden',
  },
  rings: {
    position: 'absolute',
    top: 6,
    left: 10,
    right: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  ring: {
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: '#cd8b3f',
  },
  questionPill: {
    marginTop: 16,
    backgroundColor: '#fbe5b6',
    borderWidth: 2,
    borderColor: '#f4a730',
    borderStyle: 'dashed',
    borderRadius: 24,
    paddingHorizontal: 18,
    paddingVertical: 9,
  },
  questionText: { fontSize: 18, fontWeight: '900', color: NAVY },
  lines: {
    position: 'absolute',
    top: 90,
    left: 14,
    right: 14,
  },
  line: {
    height: 1.5,
    backgroundColor: '#d8e6ee',
    marginBottom: 38,
  },
  equationRow: {
    marginTop: 54,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  eq: { fontSize: 50, fontWeight: '900', color: NAVY, letterSpacing: 1 },
  eqPlaced: { color: '#2fae5b' },
  zone: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 2,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  zoneActive: {
    borderColor: '#f4a730',
    borderStyle: 'dashed',
    backgroundColor: 'rgba(244,167,48,0.12)',
  },
  hintText: {
    marginTop: 26,
    minHeight: 18,
    fontSize: 14,
    fontWeight: '700',
    color: '#5b4a2a',
    textAlign: 'center',
  },
  messageText: {
    minHeight: 20,
    fontSize: 15,
    fontWeight: '800',
    color: '#c0392b',
    textAlign: 'center',
  },
  solvedOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(251,246,233,0.96)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  solvedTitle: { fontSize: 36, fontWeight: '900', color: '#2fae5b' },
  solvedSub: { marginTop: 6, fontSize: 28, fontWeight: '900', color: NAVY },

  bar: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: 14,
    height: 112,
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'flex-start',
    paddingTop: 8,
    backgroundColor: '#eaa24f',
    borderWidth: 6,
    borderColor: '#c97b2e',
    borderRadius: 34,
  },
  bolt: {
    position: 'absolute',
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#8a4b14',
  },
  acol: { alignItems: 'center' },
  btn: {
    width: 66,
    height: 66,
    borderRadius: 33,
    borderWidth: 5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  hintBtn: { backgroundColor: '#a4e02a', borderColor: '#fbf3e3' },
  giftBtn: { backgroundColor: '#ffc83d', borderColor: '#fbf3e3' },
  videoBtn: { backgroundColor: '#ee4558', borderColor: '#fbf3e3' },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.45)',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 100,
    elevation: 50,
  },
  clueCard: { width: '86%', maxWidth: 360, backgroundColor: '#f9efdf', borderColor: '#e8912e', borderWidth: 6, borderRadius: 28, paddingHorizontal: 18, paddingTop: 18, paddingBottom: 10 },
  clueTitle: { fontSize: 28, fontWeight: '900', color: NAVY, textAlign: 'center', marginBottom: 14 },
  closeBtn: { position: 'absolute', top: -4, right: -4, width: 38, height: 38, borderRadius: 19, backgroundColor: '#ffe27a', borderWidth: 3, borderColor: '#e8912e', alignItems: 'center', justifyContent: 'center', zIndex: 2 },
  closeT: { fontSize: 18, fontWeight: '900', color: '#ee4558' },
  clueRow: { flexDirection: 'row', alignItems: 'center', gap: 14, borderRadius: 22, borderWidth: 2.5, paddingVertical: 14, paddingHorizontal: 14, marginBottom: 12, backgroundColor: '#fff', borderColor: '#3ec45a' },
  clueNum: { width: 52, height: 52, borderRadius: 26, backgroundColor: '#c0702b', alignItems: 'center', justifyContent: 'center' },
  clueNumT: { fontSize: 28, fontWeight: '900', color: '#fff' },
  clueHead: { fontSize: 20, fontWeight: '900', color: '#c0702b' },
  clueBody: { fontSize: 16, fontStyle: 'italic', color: NAVY, marginTop: 2 },
  costPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    height: 26,
    marginTop: 6,
    paddingHorizontal: 12,
    borderRadius: 13,
    backgroundColor: '#6b4423',
  },
  costText: { color: '#fff', fontSize: 15, fontWeight: '900' },
  coinDot: {
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: '#ffc83d',
  },
});
