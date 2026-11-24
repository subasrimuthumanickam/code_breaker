
import React, { useEffect, useRef, useState } from 'react';
import {
  View, Text, TouchableOpacity, Pressable, Animated, Easing, PanResponder, StyleSheet, Platform,
} from 'react-native';
import { Icon } from './Art';
import { F, Stage, Coin } from './BTShared';
import {
  Garden, Chain, DoubleArrow, Stove, Fire, Drop, Pipe, Valve,
  STOVE_W, VALVE_W, VALVE_H,
} from './Btlevel14art';
import { startLevel14, sendAction14, hint14, skip14, reward14, Action } from './Btlevel14api';
import { play } from './BTSound';

const FONT: any = F;
const SERIF: any = Platform.select({ web: '"Playfair Display",Georgia,"Times New Roman",serif', ios: 'Georgia-Italic', default: 'serif' });

/* garden palette (same as Level 1) */
const NAVY = '#13235b';
const SKY = '#5cc0f5';
const CREAM = '#faf0e2';
const CREAM_BORDER = '#ead2a4';
const WOOD = '#eba24e';
const WOOD_D = '#c2782c';
const WOOD_DD = '#8f5a1f';
const LIME = '#a4e02a';
const LIME_RING = '#f4f1dc';
const RED = '#f0434d';
const ARROW = '#ffb629';
const BADGE = '#6b4423';
const GREEN_OK = '#3ec45a';
const YEL_BTN = '#fbc02d';
const YEL_BTN_D = '#d98e1c';

const SCENE_H = 310;       // height of the scrolling world
const STOVE_TOP = 70;      // stove top inside the world
const WORLD_RATIO = 1.8;   // world is 1.8 x the screen width -> drag to the right to see the valve
const DROP_W = 46;
const FIRE_W = 100;
const FIRE_H = FIRE_W * 1.2;

type Props = { playerId: number; hints: number; setHints: (n: number) => void; onExit: () => void; onComplete: (r: any) => void };

function DraggableWaterDrop({
  x,
  y,
  fireBounds,
  onTap,
}: {
  x: number;
  y: number;
  fireBounds: { x: number; y: number; width: number; height: number };
  onTap: () => void;
}) {
  const offset = useRef(new Animated.ValueXY()).current;
  const dragState = useRef({ x, y, fireBounds, onTap });
  dragState.current = { x, y, fireBounds, onTap };

  const pan = useRef(PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onPanResponderGrant: () => {
      offset.setValue({ x: 0, y: 0 });
    },
    onPanResponderMove: (_, gesture) => {
      offset.setValue({ x: gesture.dx, y: gesture.dy });
    },
    onPanResponderRelease: (_, gesture) => {
      const current = dragState.current;
      const centerX = current.x + DROP_W / 2 + gesture.dx;
      const centerY = current.y + (DROP_W * 1.333) / 2 + gesture.dy;
      const hitFire =
        centerX >= current.fireBounds.x &&
        centerX <= current.fireBounds.x + current.fireBounds.width &&
        centerY >= current.fireBounds.y &&
        centerY <= current.fireBounds.y + current.fireBounds.height;
      const moved = Math.abs(gesture.dx) > 6 || Math.abs(gesture.dy) > 6;

      Animated.spring(offset, { toValue: { x: 0, y: 0 }, useNativeDriver: true }).start();
      if (hitFire || !moved) current.onTap();
    },
    onPanResponderTerminate: () => {
      Animated.spring(offset, { toValue: { x: 0, y: 0 }, useNativeDriver: true }).start();
    },
  })).current;

  return (
    <Animated.View
      {...pan.panHandlers}
      accessible
      accessibilityRole="button"
      accessibilityLabel="Drag water to the fire"
      onAccessibilityTap={onTap}
      style={{ position: 'absolute', left: x, top: y, transform: offset.getTranslateTransform() }}
    >
      <Drop w={DROP_W} />
    </Animated.View>
  );
}

export default function BTLevel19Screen({ playerId, hints, setHints, onExit, onComplete }: Props) {
  const [vw, setVw] = useState(360);                 // real width of the screen (works on web + phone)
  const [sid, setSid] = useState<number | null>(null);
  const [lit, setLit] = useState(true);              // fire on / off
  const [note, setNote] = useState('');
  const [done, setDone] = useState(false);
  const [clues, setClues] = useState<string[]>([]);
  const [showClues, setShowClues] = useState(false);

  const cam = useRef(new Animated.Value(0)).current;       // horizontal camera (0 .. -(world - screen))
  const rot = useRef(new Animated.Value(0)).current;       // valve rotation
  const sway = useRef(new Animated.Value(0)).current;
  const qIn = useRef(new Animated.Value(0)).current;
  const shake = useRef(new Animated.Value(0)).current;

  const busy = useRef(false), sidR = useRef<number | null>(null), doneR = useRef(false), startedR = useRef(false);
  const camR = useRef(0), camStart = useRef(0), minCamR = useRef(0);
  sidR.current = sid; doneR.current = done;

  const WORLD_W = Math.round(vw * WORLD_RATIO);
  minCamR.current = -(WORLD_W - vw);
  const stoveX = Math.round((vw - STOVE_W) / 2);
  const pipeY = STOVE_TOP + 135;
  const pipeLeft = stoveX + 236;
  const valveCx = WORLD_W - 70;

  const flash = (m: string) => { setNote(m); setTimeout(() => setNote(''), 2000); };
  const doShake = () => Animated.sequence([10, -10, 6, -6, 0].map((v) => Animated.timing(shake, { toValue: v, duration: 55, useNativeDriver: true }))).start();

  /* ---- drag the world left / right (mouse + touch) ---- */
  useEffect(() => {
    const id = cam.addListener(({ value }) => { camR.current = value; });
    return () => cam.removeListener(id);
  }, []);

  const pr = useRef(PanResponder.create({
    onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dx) > 8 && Math.abs(g.dx) > Math.abs(g.dy),
    onPanResponderGrant: () => { camStart.current = camR.current; },
    onPanResponderMove: (_, g) => {
      const next = Math.max(minCamR.current, Math.min(0, camStart.current + g.dx));
      cam.setValue(next);
    },
  })).current;

  /* ---- backend ---- */
  const begin = async () => {
    try {
      const r = await startLevel14(playerId);
      if (r.success) {
        sidR.current = r.sessionId; setSid(r.sessionId);
        setLit(true); rot.setValue(0); setClues([]);
        return r.sessionId;
      }
      flash(r.message || 'Cannot start level');
    } catch (e) { flash('Cannot reach server'); }
    return null;
  };

  useEffect(() => {
    if (!startedR.current) { startedR.current = true; begin(); }
    const a = Animated.loop(Animated.sequence([
      Animated.timing(sway, { toValue: 1, duration: 1800, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      Animated.timing(sway, { toValue: 0, duration: 1800, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
    ]));
    a.start();
    Animated.spring(qIn, { toValue: 1, friction: 6, tension: 70, useNativeDriver: true }).start();
    return () => a.stop();
  }, []);

  const finish = (r: any) => { play('correct'); setDone(true); flash(r.message || 'Done!'); setTimeout(() => onComplete(r), 1600); };

  const act = async (a: Action) => {
    if (!sidR.current) return null;
    try {
      const r = await sendAction14(sidR.current, playerId, a);
      if (r.status === 409 && !doneR.current) { await begin(); flash('Game restarted. Try again!'); return null; }
      if (!r.success) { flash(r.message || 'Error'); return null; }
      return r;
    } catch (e) { flash('Network error'); return null; }
  };

  /* ---- tap a water drop: it does nothing ---- */
  const tapDrop = async () => {
    if (busy.current || doneR.current) return; busy.current = true;
    try {
      const r = await act('water'); if (!r) return;
      play('wrong'); doShake();
      flash(r.message || 'The water has no use.');
    } finally { busy.current = false; }
  };

  /* ---- tap the valve: gas off -> fire out -> level done ---- */
  const tapValve = async () => {
    if (busy.current || doneR.current) return; busy.current = true;
    play('tap');
    try {
      const r = await act('valve_off'); if (!r) return;
      Animated.timing(rot, { toValue: 1, duration: 700, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
      if (r.completed) { setLit(false); finish(r); }
    } finally { busy.current = false; }
  };

  /* ---- hint (free): popup shows the hints sent by the backend ---- */
  const hint = async () => {
    play('clue');
    if (clues.length) { setShowClues(true); return; }
    if (!sid) return;
    try {
      const r = await hint14(sid, playerId);
      if (r.success) {
        if (typeof r.hints === 'number') setHints(r.hints);
        setClues(Array.isArray(r.texts) && r.texts.length ? r.texts : [r.text || 'No hint available.']);
        setShowClues(true);
      } else flash(r.message || 'Error');
    } catch (e) { flash('Network error'); }
  };
  const reward = async () => { play('btn'); try { const r = await reward14(playerId); if (r.success) setHints(r.hints); } catch (e) { } };
  const skip = async () => {
    if (!sid) return;
    play('btn');
    try {
      const r = await skip14(sid, playerId);
      if (r.status === 402) { play('wrong'); flash('Not enough hints'); return; }
      if (r.success) { setHints(r.hints); onComplete(r); }
    } catch (e) { flash('Network error'); }
  };

  const swayR = sway.interpolate({ inputRange: [0, 1], outputRange: ['-1.5deg', '1.5deg'] });
  const qY = qIn.interpolate({ inputRange: [0, 1], outputRange: [-16, 0] });

  /* ---------- header ---------- */
  const header = (
    <View style={bd.topBar}>
      <View style={bd.leftBtns}>
        <TouchableOpacity style={bd.woodBtn} activeOpacity={0.85} onPress={() => { play('btn'); onExit(); }}>
          <Icon n="home" s={20} />
        </TouchableOpacity>
        <TouchableOpacity style={bd.woodBtn} activeOpacity={0.85}>
          <Icon n="gear" s={21} />
        </TouchableOpacity>
      </View>

      <Animated.View style={[bd.signWrap, { transform: [{ rotate: swayR }] }]}>
        <Chain h={30} style={{ left: 24, top: -6 }} />
        <Chain h={30} style={{ right: 24, top: -6 }} />
        <View style={bd.sign}>
          <Text style={bd.signArrow}>{'<'}</Text>
          <Text style={bd.signT}>LEVEL 19</Text>
          <Text style={bd.signArrow}>{'>'}</Text>
        </View>
      </Animated.View>

      <View style={bd.pillWrap}>
        <View style={bd.pill}>
          <Text style={bd.pillT} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7}>{hints}</Text>
        </View>
        <View style={bd.pillIcon}><Icon n="bulb" s={34} /></View>
      </View>
    </View>
  );

  return (
    <Stage bg={SKY}>
      <View style={bd.root} onLayout={(e) => setVw(e.nativeEvent.layout.width)}>
        <Garden />
        {header}

        {/* question pill (small font) */}
        <Animated.View style={[bd.qWrap, { opacity: qIn, transform: [{ translateY: qY }] }]}>
          <View style={bd.qPill}>
            <Text style={bd.qArrow}>{'<'}</Text>
            <Text style={bd.q}>Stop the fire before it burns down everything!</Text>
            <Text style={bd.qArrow}>{'>'}</Text>
          </View>
        </Animated.View>

        {/* play area: drag left / right to move the world */}
        <View style={{ flex: 1, justifyContent: 'center', paddingBottom: 135 }}>
          <Animated.View style={{ transform: [{ translateX: shake }] }}>
            <View style={{ width: '100%', height: SCENE_H, overflow: 'hidden' }} {...pr.panHandlers}>
              <Animated.View style={{ width: WORLD_W, height: SCENE_H, transform: [{ translateX: cam }] }}>

                <View pointerEvents="none" style={{ position: 'absolute', left: stoveX, top: STOVE_TOP }}><Stove /></View>
                <View pointerEvents="none" style={{ position: 'absolute', left: stoveX + 80, top: STOVE_TOP - 52 }}><Fire lit={lit} w={FIRE_W} /></View>

                {/* gas pipe -> goes off the right side of the screen */}
                <View pointerEvents="none" style={{ position: 'absolute', left: pipeLeft, top: pipeY }}>
                  <Pipe w={WORLD_W - 20 - pipeLeft} />
                </View>

                {/* valve at the far right */}
                <Pressable onPress={tapValve} style={{ position: 'absolute', left: valveCx - VALVE_W / 2, top: pipeY - 104, width: VALVE_W, height: VALVE_H }}>
                  <Valve rot={rot} off={!lit} />
                </Pressable>

                <DraggableWaterDrop
                  x={stoveX - 6}
                  y={14}
                  fireBounds={{ x: stoveX + 80, y: STOVE_TOP - 52, width: FIRE_W, height: FIRE_H }}
                  onTap={tapDrop}
                />
                <DraggableWaterDrop
                  x={stoveX + STOVE_W - 34}
                  y={0}
                  fireBounds={{ x: stoveX + 80, y: STOVE_TOP - 52, width: FIRE_W, height: FIRE_H }}
                  onTap={tapDrop}
                />
                <DraggableWaterDrop
                  x={stoveX + STOVE_W - 30}
                  y={228}
                  fireBounds={{ x: stoveX + 80, y: STOVE_TOP - 52, width: FIRE_W, height: FIRE_H }}
                  onTap={tapDrop}
                />
              </Animated.View>
            </View>
          </Animated.View>
        </View>

        {!!note && <View style={bd.noteWrap} pointerEvents="none"><Text style={bd.note}>{note}</Text></View>}

        {/* bottom wooden panel (same as Level 1) */}
        <View style={bd.panel}>
          <View style={[bd.plank, { top: 14, left: 28, right: 28 }]} />
          <View style={[bd.plank, { top: 56, left: 22, right: 22 }]} />
          <View style={[bd.plank, { bottom: 12, left: 28, right: 28 }]} />
          <View style={[bd.screw, { left: 12, top: 12 }]} />
          <View style={[bd.screw, { right: 12, top: 12 }]} />
          <View style={[bd.screw, { left: 12, bottom: 12 }]} />
          <View style={[bd.screw, { right: 12, bottom: 12 }]} />

          <View style={bd.btnCol}>
            <TouchableOpacity style={[bd.circleBtn, { backgroundColor: LIME, borderColor: LIME_RING }]} activeOpacity={0.85} onPress={hint}>
              <Icon n="search" s={28} />
            </TouchableOpacity>
            <View style={bd.badgeSpace} />
          </View>

          <View style={bd.btnCol}>
            <TouchableOpacity style={[bd.circleBtn, { backgroundColor: '#f7ebd4', borderColor: '#fbf3e3' }]} activeOpacity={0.85} onPress={reward}>
              <Icon n="film" s={32} />
            </TouchableOpacity>
            <View style={bd.badge}><Coin s={12} /><Text style={bd.badgeT}>+75</Text></View>
          </View>

          <View style={bd.btnCol}>
            <TouchableOpacity style={[bd.circleBtn, { backgroundColor: RED, borderColor: '#fbf3e3' }]} activeOpacity={0.85} onPress={skip}>
              <DoubleArrow s={30} />
            </TouchableOpacity>
            <View style={bd.badge}><Icon n="bulb" s={15} /><Text style={bd.badgeT}>50</Text></View>
          </View>
        </View>

        {/* HINTS popup */}
        {showClues && (
          <View style={bd.overlay}>
            <View style={bd.clueCard}>
              <TouchableOpacity style={bd.closeBtn} activeOpacity={0.85} onPress={() => { play('btn'); setShowClues(false); }}>
                <Icon n="cross" s={20} />
              </TouchableOpacity>
              <Text style={bd.clueTitle}>HINTS</Text>

              {clues.map((c, i) => (
                <View key={i} style={[bd.clueRow, bd.clueRowOpen]}>
                  <View style={bd.clueNum}><Text style={bd.clueNumT}>{i + 1}</Text></View>
                  <View style={{ flex: 1 }}>
                    <Text style={bd.clueHead}>{'Hint ' + (i + 1)}</Text>
                    <Text style={bd.clueBody}>{c}</Text>
                  </View>
                </View>
              ))}
            </View>
          </View>
        )}
      </View>
    </Stage>
  );
}

/* =========================================================
   STYLES
========================================================= */

const bd = StyleSheet.create({
  root: { flex: 1, backgroundColor: SKY, overflow: 'hidden' },

  topBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 12, paddingTop: 14 },
  leftBtns: { flexDirection: 'row', gap: 8 },
  woodBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: YEL_BTN, borderWidth: 2.5, borderColor: YEL_BTN_D, alignItems: 'center', justifyContent: 'center', elevation: 3 },
  signWrap: { alignItems: 'center', justifyContent: 'center', paddingTop: 14 },
  sign: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 16, height: 44, borderRadius: 6, backgroundColor: '#bd6b29', borderWidth: 3, borderColor: WOOD_DD, elevation: 3 },
  signT: { fontFamily: FONT, fontSize: 22, fontWeight: '900', color: '#fff', letterSpacing: 0.5 },
  signArrow: { fontFamily: FONT, fontSize: 22, fontWeight: '900', color: '#ffc533' },

  pillWrap: { position: 'relative', minWidth: 88, height: 36, justifyContent: 'center' },
  pill: { height: 28, borderRadius: 14, backgroundColor: CREAM, borderWidth: 1.5, borderStyle: 'dashed', borderColor: '#d8c8a8', justifyContent: 'center', paddingLeft: 14, paddingRight: 26, elevation: 3 },
  pillT: { fontFamily: FONT, fontSize: 18, fontWeight: '900', color: '#1b1b1b' },
  pillIcon: { position: 'absolute', right: -5, top: -3 },

  qWrap: { alignItems: 'center', marginTop: 12, paddingHorizontal: 12 },
  qPill: { flexDirection: 'row', alignItems: 'center', gap: 8, width: '100%', maxWidth: 380, backgroundColor: CREAM, borderRadius: 32, borderWidth: 2.5, borderColor: CREAM_BORDER, paddingVertical: 8, paddingHorizontal: 16, elevation: 3 },
  qArrow: { fontFamily: FONT, fontSize: 24, fontWeight: '900', color: ARROW },
  q: { flex: 1, flexShrink: 1, fontFamily: SERIF, fontSize: 15, fontStyle: 'italic', color: '#17307a', textAlign: 'center' },

  noteWrap: { position: 'absolute', left: 0, right: 0, bottom: 140, alignItems: 'center', zIndex: 20 },
  note: { fontFamily: FONT, fontSize: 17, fontWeight: 'bold', color: '#c0392b', textAlign: 'center', backgroundColor: 'rgba(255,255,255,0.92)', paddingHorizontal: 14, paddingVertical: 4, borderRadius: 12, overflow: 'hidden' },

  panel: {
    position: 'absolute', left: 14, right: 14, bottom: 14, height: 116, borderRadius: 34,
    backgroundColor: WOOD, borderWidth: 5, borderColor: WOOD_D,
    flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-around', paddingTop: 10, elevation: 6,
  },
  plank: { position: 'absolute', height: 2, borderRadius: 2, backgroundColor: '#d58f3a', opacity: 0.7 },
  screw: { position: 'absolute', width: 7, height: 7, borderRadius: 4, backgroundColor: WOOD_DD },
  btnCol: { alignItems: 'center' },
  circleBtn: { width: 60, height: 60, borderRadius: 30, borderWidth: 5, alignItems: 'center', justifyContent: 'center', elevation: 6 },
  badge: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 3, marginTop: 5, minWidth: 62, paddingHorizontal: 10, height: 26, borderRadius: 13, backgroundColor: BADGE },
  badgeSpace: { marginTop: 5, height: 26 },
  badgeT: { fontFamily: FONT, fontSize: 14, fontWeight: '900', color: '#fff' },

  overlay: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(10,25,60,0.5)', alignItems: 'center', justifyContent: 'center', zIndex: 50, elevation: 50 },
  clueCard: { width: '86%', maxWidth: 360, backgroundColor: CREAM, borderColor: WOOD_D, borderWidth: 6, borderRadius: 28, paddingHorizontal: 18, paddingTop: 18, paddingBottom: 10 },
  clueTitle: { fontFamily: FONT, fontSize: 28, fontWeight: '900', color: NAVY, textAlign: 'center', marginBottom: 14 },
  closeBtn: { position: 'absolute', top: -4, right: -4, width: 38, height: 38, borderRadius: 19, backgroundColor: WOOD, borderWidth: 3, borderColor: WOOD_D, alignItems: 'center', justifyContent: 'center', zIndex: 2 },
  clueRow: { flexDirection: 'row', alignItems: 'center', gap: 14, borderRadius: 22, borderWidth: 2.5, paddingVertical: 14, paddingHorizontal: 14, marginBottom: 12 },
  clueRowOpen: { backgroundColor: '#fff', borderColor: GREEN_OK },
  clueNum: { width: 52, height: 52, borderRadius: 26, backgroundColor: '#bd6b29', alignItems: 'center', justifyContent: 'center' },
  clueNumT: { fontFamily: FONT, fontSize: 28, fontWeight: '900', color: '#fff' },
  clueHead: { fontFamily: FONT, fontSize: 20, fontWeight: '900', color: '#bd6b29' },
  clueBody: { fontFamily: SERIF, fontSize: 16, fontStyle: 'italic', color: '#17307a', marginTop: 2 },
});