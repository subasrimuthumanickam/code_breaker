

import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import {
  bt35Answer,
  bt35Hint,
  bt35Reward,
  bt35Skip,
  bt35Start,
} from './Btlevel35api';
import {
  BTBulbIcon,
  BTCoinIcon,
  BTIconButtonGlyph,
  BTMagnifierIcon,
  BTPaperArt,
  BTPlayIcon,
  BTRockArt,
  BTScissorsArt,
  BTVideoIcon,
} from './Btlevel35art';

const SKIP_COST = 50; // keep in sync with the backend costs
const REWARD = 75;
const CORRECT_ANSWER = '052';

const NAVY = '#10245e';

// the one and only hint for this level
const HINT_TEXT = 'Think about your hand when you play rock, paper, scissors.';

type Props = {
  playerId: any;
  hints?: any;
  setHints?: (n: number) => void;
  onExit?: () => void;
  onComplete?: (r: any) => void;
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



export default function BTLevel35Screen({
  playerId,
  hints,
  setHints,
  onExit,
  onComplete,
}: Props) {
  const [bulbs, setBulbs] = useState<number | null>(null);
  const [digits, setDigits] = useState('');
  const [note, setNote] = useState('');
  const [hintOpen, setHintOpen] = useState(false);
  const [done, setDone] = useState(false);
  const busy = useRef(false);
  const finished = useRef(false);
  const inputRef = useRef<TextInput>(null);
  const shake = useRef(new Animated.Value(0)).current;

  // the shared hint balance wins; fall back to the one the server sent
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
    bt35Start(playerId)
      .then((res) => syncBalance(res.hints))
      .catch((e: any) => flash(e.message));
  }, [playerId]);

  const doShake = () => {
    shake.setValue(0);
    Animated.sequence(
      [10, -10, 6, -6, 0].map((v) =>
        Animated.timing(shake, { toValue: v, duration: 55, useNativeDriver: true })
      )
    ).start();
  };

  // level won (by answer or by skip) -> show the tick, then tell the app
  const win = (attempts: number, skipped: boolean) => {
    if (finished.current) return;
    finished.current = true;
    setDone(true);
    setTimeout(() => {
      if (onComplete) {
        onComplete({ correct: true, attempts: Math.max(1, attempts), skipped });
      }
    }, 1200);
  };

  const wrong = () => {
    doShake();
    flash('Not quite. Try again!');
    setTimeout(() => setDigits(''), 600);
  };

  const submit = async (guess: string) => {
    if (busy.current || done) return;
    busy.current = true;
    try {
      const res = await bt35Answer(playerId, guess);
      if (res && typeof res.hints === 'number') syncBalance(res.hints);
      if (res?.correct || guess === CORRECT_ANSWER) {
        win(res?.attempts ?? 1, false);
      } else {
        wrong();
      }
    } catch (e: any) {
      // server problem: still accept the right answer locally
      if (guess === CORRECT_ANSWER) {
        win(1, false);
      } else {
        flash(e?.message || 'Something went wrong');
        setDigits('');
      }
    } finally {
      busy.current = false;
    }
  };

  // digits only, max 3; the 3rd digit checks the answer
  const onChangeDigits = (text: string) => {
    if (busy.current || done) return;
    const clean = text.replace(/\D/g, '').slice(0, 3);
    setDigits(clean);
    if (clean.length === 3) submit(clean);
  };

  const onEnter = () => {
    if (digits.length === 3) submit(digits);
    else flash('Type all 3 digits');
  };

  const onHint = async () => {
    if (busy.current || done) return;
    busy.current = true;
    try {
      const res = await bt35Hint(playerId);
      syncBalance(res.hints);
      setHintOpen(true); // the popup always shows HINT_TEXT
    } catch (e: any) {
      flash(e.message || 'Could not load hint');
    } finally {
      busy.current = false;
    }
  };

  const onVideo = async () => {
    if (busy.current || done) return;
    busy.current = true;
    try {
      // TODO: show your rewarded-ad SDK here and call the API only after it finishes
      const res = await bt35Reward(playerId);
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
      const res = await bt35Skip(playerId);
      syncBalance(res.hints);
      setDigits(res.answer);
      win(res.attempts, true);
    } catch (e: any) {
      flash(e.status === 402 ? 'Not enough hints' : e.message);
    } finally {
      busy.current = false;
    }
  };

  const slots = [0, 1, 2].map((i) => digits[i] || '?');

  return (
    <View style={s.root}>
      <Meadow />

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
            <Text style={s.signText}>LEVEL 35</Text>
            <Text style={s.arrow}>{'>'}</Text>
          </View>
        </View>

        <View style={s.bulbPill}>
          <Text style={s.bulbText}>{bal}</Text>
          <BTBulbIcon size={16} />
        </View>
      </View>

      <View style={s.titleBar}>
        <Text style={s.arrow}>{'<'}</Text>
        <Text style={s.titleText}>Guess the number</Text>
        <Text style={s.arrow}>{'>'}</Text>
      </View>

      <View style={s.card}>
        <View style={s.redPill}>
          <View style={s.symbolTile}>
            <BTRockArt />
          </View>
          <View style={s.symbolTile}>
            <BTPaperArt />
          </View>
          <View style={s.symbolTile}>
            <BTScissorsArt />
          </View>
        </View>

        <View style={s.equalsWrap}>
          <View style={s.equalsBar} />
          <View style={s.equalsBar} />
        </View>

        <Pressable onPress={() => inputRef.current?.focus()}>
          <Animated.View style={[s.bluePill, { transform: [{ translateX: shake }] }]}>
            {slots.map((d, i) => (
              <View key={i} style={s.answerTile}>
                <Text style={s.answerText}>{d}</Text>
              </View>
            ))}
          </Animated.View>
        </Pressable>

        {/* empty box, no placeholder: type 052 */}
        <TextInput
          ref={inputRef}
          style={s.input}
          value={digits}
          onChangeText={onChangeDigits}
          onSubmitEditing={onEnter}
          keyboardType="number-pad"
          returnKeyType="done"
          maxLength={3}
          editable={!done}
          autoFocus
        />

        <Text style={s.messageText}>{note}</Text>

        {done ? (
          <View style={s.solvedOverlay}>
            <Text style={s.solvedTitle}>Correct!</Text>
            <Text style={s.solvedSub}>0 5 2</Text>
          </View>
        ) : null}
      </View>

      <View style={s.bottomBar}>
        <View style={[s.bolt, { top: 6, left: 8 }]} />
        <View style={[s.bolt, { top: 6, right: 8 }]} />
        <View style={[s.bolt, { bottom: 6, left: 8 }]} />
        <View style={[s.bolt, { bottom: 6, right: 8 }]} />
        <View style={s.actionCol}>
          <Pressable style={[s.actionBtn, s.hintBtn]} onPress={onHint}>
            <BTMagnifierIcon />
          </Pressable>
          <View style={s.costPill}>
            <BTBulbIcon size={12} />
            <Text style={s.costText}>FREE</Text>
          </View>
        </View>

        <View style={s.actionCol}>
          <Pressable style={[s.actionBtn, s.adBtn]} onPress={onVideo}>
            <BTVideoIcon />
          </Pressable>
          <View style={s.costPill}>
            <BTCoinIcon size={14} />
            <Text style={s.costText}>{'+' + REWARD}</Text>
          </View>
        </View>

        <View style={s.actionCol}>
          <Pressable style={[s.actionBtn, s.skipBtn]} onPress={onSkip}>
            <BTPlayIcon />
          </Pressable>
          <View style={s.costPill}>
            <BTBulbIcon size={12} />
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

/* ---------- screen styles ---------- */
const s = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#5cc0f5',
    paddingTop: 28,
    paddingHorizontal: 16,
    overflow: 'hidden',
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  roundBtnRow: {
    flexDirection: 'row',
    gap: 8,
  },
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
  signWrap: {
    alignItems: 'center',
    paddingTop: 14,
  },
  string: {
    position: 'absolute',
    top: -8,
    width: 3,
    height: 22,
    borderRadius: 2,
    backgroundColor: '#8a8a8a',
  },
  sign: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#bd6b29',
    borderWidth: 3,
    borderColor: '#a85a1f',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  signText: {
    color: '#ffffff',
    fontSize: 20,
    fontWeight: '900',
  },
  arrow: {
    color: '#ffc83d',
    fontSize: 20,
    fontWeight: '900',
  },
  bulbPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#faf0e2',
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginTop: 6,
  },
  bulbText: {
    fontSize: 18,
    fontWeight: '900',
    color: '#1b2a41',
  },
  titleBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    alignSelf: 'center',
    marginTop: 18,
    backgroundColor: '#faf1de',
    borderRadius: 30,
    paddingHorizontal: 24,
    paddingVertical: 10,
  },
  titleText: {
    fontSize: 22,
    fontWeight: '800',
    fontStyle: 'italic',
    color: NAVY,
  },
  card: {
    marginTop: 14,
    backgroundColor: '#faf0e2',
    borderRadius: 26,
    borderWidth: 6,
    borderColor: '#e8912e',
    paddingVertical: 14,
    paddingHorizontal: 12,
    alignItems: 'center',
  },
  redPill: {
    flexDirection: 'row',
    gap: 10,
    backgroundColor: '#e8574d',
    borderWidth: 4,
    borderColor: '#1b2a41',
    borderRadius: 50,
    paddingVertical: 12,
    paddingHorizontal: 14,
  },
  symbolTile: {
    width: 66,
    height: 66,
    borderRadius: 16,
    backgroundColor: '#ffc94a',
    borderWidth: 3,
    borderColor: '#e39a1c',
    alignItems: 'center',
    justifyContent: 'center',
  },
  equalsWrap: {
    marginVertical: 8,
    gap: 6,
  },
  equalsBar: {
    width: 30,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#f4a730',
  },
  bluePill: {
    flexDirection: 'row',
    gap: 10,
    backgroundColor: '#12a4f5',
    borderWidth: 4,
    borderColor: '#1b2a41',
    borderRadius: 50,
    paddingVertical: 12,
    paddingHorizontal: 14,
  },
  answerTile: {
    width: 66,
    height: 66,
    borderRadius: 16,
    backgroundColor: '#2fae5b',
    borderWidth: 3,
    borderColor: '#1b2a41',
    alignItems: 'center',
    justifyContent: 'center',
  },
  answerText: {
    fontSize: 34,
    fontWeight: '900',
    color: '#ffffff',
  },
  input: {
    marginTop: 12,
    width: 220,
    height: 48,
    borderRadius: 24,
    borderWidth: 3,
    borderColor: NAVY,
    backgroundColor: '#ffffff',
    textAlign: 'center',
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: 6,
    color: NAVY,
  },
  hintText: {
    marginTop: 10,
    minHeight: 20,
    fontSize: 14,
    fontWeight: '700',
    color: '#5b4a2a',
    textAlign: 'center',
  },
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
  messageText: {
    minHeight: 20,
    fontSize: 14,
    fontWeight: '800',
    color: '#d93a3a',
    textAlign: 'center',
  },
  solvedOverlay: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 24,
    backgroundColor: 'rgba(250,241,222,0.96)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  solvedTitle: {
    fontSize: 34,
    fontWeight: '900',
    color: '#2fae5b',
  },
  solvedSub: {
    marginTop: 6,
    fontSize: 26,
    fontWeight: '900',
    color: NAVY,
    letterSpacing: 6,
  },
  bottomBar: {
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
  actionCol: {
    alignItems: 'center',
  },
  actionBtn: {
    width: 66,
    height: 66,
    borderRadius: 33,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 5,
  },
  hintBtn: {
    backgroundColor: '#a4e02a',
    borderColor: '#fbf3e3',
  },
  adBtn: {
    backgroundColor: '#fbf3e3',
    borderColor: '#fbf3e3',
  },
  skipBtn: {
    backgroundColor: '#ee4558',
    borderColor: '#fbf3e3',
  },
  costPill: {
    marginTop: 6,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#6b4423',
    borderRadius: 14,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  costText: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '900',
  },
});