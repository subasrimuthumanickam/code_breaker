
// // // Btlevel41screen.tsx — Brain Twist Level 41 (Level 40 theme + bg, bottom mat Clue / Skip)
// // import React, { useCallback, useEffect, useRef, useState } from 'react';
// // import {
// //   ActivityIndicator, Alert, Animated, Pressable, SafeAreaView,
// //   StatusBar, StyleSheet, Text, View, useWindowDimensions,
// // } from 'react-native';
// // import Btlevel41art from './Btlevel41art';
// // import {
// //   Level41State, fetchLevel41, skipLevel41, submitLevel41Answer, requestLevel41Clue,
// // } from './Btlevel41api';

// // type Props = {
// //   playerId: number;
// //   hints?: number;
// //   setHints?: (n: number) => void;
// //   onExit?: () => void;
// //   onComplete?: (r: { attempts: number; skipped: boolean }) => void; // App unlocks level 42 + shows congrats
// // };

// // const KEYS = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'];

// // export default function Btlevel41screen({ playerId, onExit, onComplete }: Props) {
// //   const [state, setState] = useState<Level41State | null>(null);
// //   const [slots, setSlots] = useState<string[]>([]);
// //   const [locked, setLocked] = useState<boolean[]>([]);
// //   const [loading, setLoading] = useState(true);
// //   const [reloadKey, setReloadKey] = useState(0);
// //   const [busy, setBusy] = useState(false);
// //   const [wrong, setWrong] = useState(false);
// //   const [done, setDone] = useState<'solved' | 'skipped' | null>(null);
// //   const shake = useRef(new Animated.Value(0)).current;
// //   // adapt picture + key size to the screen height so the last keyboard row is never cut off
// //   const { height: winH } = useWindowDimensions();
// //   const artH = Math.max(90, Math.min(180, winH - 560));
// //   const keyH = winH < 700 ? 32 : 40;
// //   // level finished -> hand over to the app (its own congrats screen), no popup here
// //   const finishedRef = useRef(false);
// //   const finish = (attempts: number, skipped: boolean, delay = 0) => {
// //     if (finishedRef.current) return;
// //     finishedRef.current = true;
// //     setTimeout(() => onComplete?.({ attempts: Math.max(1, attempts), skipped }), delay);
// //   };

// //   // apply server state to the answer boxes
// //   const applyState = useCallback((s: Level41State) => {
// //     setState(s);
// //     setSlots((prev) => {
// //       const next = Array.from({ length: s.answerLength }, (_, i) => (prev[i] && !prev[i].startsWith('#') ? prev[i] : ''));
// //       s.revealed.forEach((r) => (next[r.index] = r.letter));
// //       return next;
// //     });
// //     setLocked(() => {
// //       const l = Array(s.answerLength).fill(false);
// //       s.revealed.forEach((r) => (l[r.index] = true));
// //       return l;
// //     });
// //   }, []);

// //   useEffect(() => {
// //     (async () => {
// //       setLoading(true);
// //       const r = await fetchLevel41(playerId);
// //       if (r.success && r.state) applyState(r.state);
// //       else Alert.alert('Server error', r.message ?? 'Cannot load Level 41');
// //       setLoading(false);
// //     })();
// //   }, [playerId, applyState, reloadKey]);

// //   const doShake = () => {
// //     setWrong(true);
// //     Animated.sequence([
// //       Animated.timing(shake, { toValue: 10, duration: 60, useNativeDriver: true }),
// //       Animated.timing(shake, { toValue: -10, duration: 60, useNativeDriver: true }),
// //       Animated.timing(shake, { toValue: 8, duration: 60, useNativeDriver: true }),
// //       Animated.timing(shake, { toValue: 0, duration: 60, useNativeDriver: true }),
// //     ]).start(() => {
// //       setWrong(false);
// //       setSlots((p) => p.map((c, i) => (locked[i] ? c : '')));
// //     });
// //   };

// //   const submit = async (letters: string[]) => {
// //     setBusy(true);
// //     const r = await submitLevel41Answer(playerId, letters.join(''));
// //     setBusy(false);
// //     if (!r.success || !r.state) return Alert.alert('Error', r.message ?? 'Try again');
// //     if (r.correct) {
// //       applyState(r.state);
// //       setDone('solved');
// //       finish(r.state.attempts, false, 900); // short pause so the green answer is visible
// //     }
// //     else {
// //       setState(r.state);
// //       doShake();
// //     }
// //   };

// //   const onKey = (k: string) => {
// //     if (busy || wrong || done) return;
// //     const idx = slots.findIndex((c, i) => !c && !locked[i]);
// //     if (idx === -1) return;
// //     const next = [...slots];
// //     next[idx] = k;
// //     setSlots(next);
// //     if (next.every((c) => c)) submit(next);
// //   };

// //   const onBackspace = () => {
// //     if (busy || wrong || done) return;
// //     for (let i = slots.length - 1; i >= 0; i--) {
// //       if (slots[i] && !locked[i]) {
// //         const next = [...slots];
// //         next[i] = '';
// //         return setSlots(next);
// //       }
// //     }
// //   };

// //   const onClue = async () => {
// //     if (busy || done || !state) return;
// //     setBusy(true);
// //     const r = await requestLevel41Clue(playerId);
// //     setBusy(false);
// //     if (r.state) {
// //       // keep typed letters in boxes that are not the revealed one
// //       const revealedIdx = r.state.revealed.map((x) => x.index);
// //       setSlots((p) => p.map((c, i) => (revealedIdx.includes(i) ? '' : c)));
// //       applyState(r.state);
// //     }
// //     if (!r.success) {
// //       if (r.error === 'NO_MORE_CLUES') Alert.alert('No more clues', 'Try the last letter yourself!');
// //     }
// //   };

// //   const onSkip = () => {
// //     if (busy || done || !state) return;
// //     Alert.alert('Skip level?', `This costs ${state.skipCost} bulbs.`, [
// //       { text: 'Cancel', style: 'cancel' },
// //       {
// //         text: 'Skip',
// //         onPress: async () => {
// //           setBusy(true);
// //           const r = await skipLevel41(playerId);
// //           setBusy(false);
// //           if (r.state) applyState(r.state);
// //           if (r.success && r.state) { setDone('skipped'); finish(r.state.attempts, true, 400); }
// //           if (!r.success && r.error === 'NOT_ENOUGH_BULBS') {
// //             Alert.alert('Not enough bulbs 💡', `You need ${state.skipCost} bulbs to skip.`);
// //           }
// //         },
// //       },
// //     ]);
// //   };

// //   if (loading) {
// //     return (
// //       <View style={[s.root, s.center]}>
// //         <ActivityIndicator size="large" color="#A9611D" />
// //       </View>
// //     );
// //   }
// //   if (!state) {
// //     return (
// //       <View style={[s.root, s.center]}>
// //         <Text style={s.modalTitle}>Cannot load Level 41</Text>
// //         <Text style={[s.modalSub, { marginTop: 8, textAlign: 'center', paddingHorizontal: 24 }]}>
// //           Check the backend is running and the API URL is correct.
// //         </Text>
// //         <Pressable style={s.nextBtn} onPress={() => setReloadKey((k) => k + 1)}>
// //           <Text style={s.nextTxt}>RETRY</Text>
// //         </Pressable>
// //         <Pressable style={[s.nextBtn, { backgroundColor: '#8EC9F2' }]} onPress={onExit}>
// //           <Text style={s.nextTxt}>BACK</Text>
// //         </Pressable>
// //       </View>
// //     );
// //   }

// //   return (
// //     <SafeAreaView style={s.root}>
// //       <StatusBar barStyle="dark-content" />
// //       {/* background decor like level 40 */}
// //       <View style={s.bgShelf} />
// //       <View style={s.bgPlantA} />
// //       <View style={s.bgPlantB} />

// //       {/* top bar */}
// //       <View style={s.topRow}>
// //         <Pressable style={s.round} onPress={onExit}><Text style={s.roundTxt}>🏠</Text></Pressable>
// //         <View style={s.round}><Text style={s.roundTxt}>⚙️</Text></View>
// //         <View style={s.levelPill}>
// //           <Text style={s.arrow}>‹</Text>
// //           <Text style={s.levelTxt}>LEVEL 41</Text>
// //           <Text style={s.arrow}>›</Text>
// //         </View>
// //         <View style={s.bulbPill}>
// //           <Text style={s.bulbTxt}>{state.bulbs}</Text>
// //           <Text style={{ fontSize: 22 }}>💡</Text>
// //         </View>
// //       </View>

// //       {/* question bar */}
// //       <View style={s.questionBar}>
// //         <Text style={s.questionTxt}>What does the picture say?</Text>
// //       </View>

// //       {/* notebook card */}
// //       <View style={s.card}>
// //         <View style={s.holes}>{Array.from({ length: 9 }).map((_, i) => <View key={i} style={s.hole} />)}</View>
// //         <View style={s.artWrap}><Btlevel41art width={Math.round((artH * 240) / 180)} height={artH} /></View>

// //         <Animated.View style={[s.slotRow, { transform: [{ translateX: shake }] }]}>
// //           {slots.map((c, i) => (
// //             <View key={i} style={[s.slot, locked[i] && s.slotLocked, wrong && s.slotWrong]}>
// //               <Text style={s.slotTxt}>{c}</Text>
// //             </View>
// //           ))}
// //         </Animated.View>

// //         {/* keyboard */}
// //         <View style={s.kb}>
// //           {KEYS.map((row, ri) => (
// //             <View key={ri} style={s.kbRow}>
// //               {row.split('').map((k) => (
// //                 <Pressable key={k} style={({ pressed }) => [s.key, { height: keyH }, pressed && { transform: [{ scale: 0.92 }] }]} onPress={() => onKey(k)}>
// //                   <Text style={s.keyTxt}>{k}</Text>
// //                 </Pressable>
// //               ))}
// //               {ri === 2 && (
// //                 <Pressable style={[s.key, s.keyDel, { height: keyH }]} onPress={onBackspace}>
// //                   <Text style={s.keyTxt}>⌫</Text>
// //                 </Pressable>
// //               )}
// //             </View>
// //           ))}
// //         </View>
// //       </View>

// //       {/* bottom mat : Clue + Skip */}
// //       <View style={s.mat}>
// //         <View style={s.matItem}>
// //           <Text style={s.cost}>💡 FREE</Text>
// //           <Pressable style={[s.circle, { backgroundColor: '#BEE8FA' }]} onPress={onClue}>
// //             <Text style={{ fontSize: 28 }}>🔍</Text>
// //           </Pressable>
// //           <View style={s.label}><Text style={s.labelTxt}>Hint</Text></View>
// //         </View>
// //         <View style={s.matItem}>
// //           <Text style={s.cost}>💡 x{state.skipCost}</Text>
// //           <Pressable style={[s.circle, { backgroundColor: '#FF7FA3' }]} onPress={onSkip}>
// //             <Text style={{ fontSize: 24, color: '#111' }}>⏭</Text>
// //           </Pressable>
// //           <View style={s.label}><Text style={s.labelTxt}>Skip</Text></View>
// //         </View>
// //       </View>
// //     </SafeAreaView>
// //   );
// // }

// // const BROWN = '#A9611D';
// // const CREAM = '#FBEBD3';
// // const s = StyleSheet.create({
// //   root: { flex: 1, backgroundColor: '#BEE1F6' },
// //   center: { alignItems: 'center', justifyContent: 'center' },
// //   bgShelf: { position: 'absolute', left: 0, right: 0, bottom: 0, height: '28%', backgroundColor: '#EFBE7D' },
// //   bgPlantA: { position: 'absolute', left: -20, bottom: 40, width: 70, height: 150, borderRadius: 35, backgroundColor: '#9ADA55' },
// //   bgPlantB: { position: 'absolute', right: -20, bottom: 60, width: 60, height: 120, borderRadius: 30, backgroundColor: '#FFD21F' },

// //   topRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, paddingTop: 12, gap: 8 },
// //   round: { width: 46, height: 46, borderRadius: 23, backgroundColor: '#FFD91F', borderWidth: 2, borderColor: '#222', alignItems: 'center', justifyContent: 'center' },
// //   roundTxt: { fontSize: 22 },
// //   levelPill: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around', backgroundColor: BROWN, borderRadius: 12, borderWidth: 3, borderColor: '#D9893A', paddingVertical: 8 },
// //   levelTxt: { color: '#fff', fontSize: 20, fontWeight: '900' },
// //   arrow: { color: '#FFC62B', fontSize: 26, fontWeight: '900' },
// //   bulbPill: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#fff', borderRadius: 22, paddingHorizontal: 14, height: 44 },
// //   bulbTxt: { fontSize: 22, fontWeight: '900', color: '#111' },

// //   questionBar: { marginHorizontal: 16, marginTop: 12, backgroundColor: CREAM, borderRadius: 26, paddingVertical: 14, alignItems: 'center' },
// //   questionTxt: { fontSize: 20, fontWeight: '800', fontStyle: 'italic', color: '#16295C' },

// //   card: { flex: 1, marginHorizontal: 16, marginTop: 10, backgroundColor: '#fff', borderRadius: 22, paddingBottom: 12, alignItems: 'center', justifyContent: 'space-between' },
// //   holes: { flexDirection: 'row', justifyContent: 'space-between', alignSelf: 'stretch', paddingHorizontal: 14, paddingTop: 12 },
// //   hole: { width: 20, height: 20, borderRadius: 10, backgroundColor: '#8FCBF3' },
// //   artWrap: { marginTop: 4 },
// //   slotRow: { flexDirection: 'row', gap: 8, marginTop: 2 },
// //   slot: { width: 46, height: 50, borderRadius: 10, borderWidth: 3, borderColor: '#222', backgroundColor: '#F6F6F6', alignItems: 'center', justifyContent: 'center' },
// //   slotLocked: { backgroundColor: '#FFE08A' },
// //   slotWrong: { backgroundColor: '#FF9C9C' },
// //   slotTxt: { fontSize: 28, fontWeight: '900', color: '#2A12E8' },

// //   kb: { alignSelf: 'stretch', paddingHorizontal: 8, gap: 6 },
// //   kbRow: { flexDirection: 'row', justifyContent: 'center', gap: 4 },
// //   key: { flex: 1, maxWidth: 38, height: 40, borderRadius: 8, backgroundColor: '#FFF6E6', borderWidth: 2, borderColor: '#222', alignItems: 'center', justifyContent: 'center' },
// //   keyDel: { flex: 1.5, maxWidth: 56, backgroundColor: '#FFB3C6' },
// //   keyTxt: { fontSize: 19, fontWeight: '900', color: '#111' },

// //   mat: { marginHorizontal: 24, marginTop: 10, marginBottom: 14, backgroundColor: CREAM, borderRadius: 34, borderWidth: 4, borderColor: '#8EC9F2', paddingVertical: 6, flexDirection: 'row', justifyContent: 'space-evenly' },
// //   matItem: { alignItems: 'center' },
// //   cost: { fontSize: 15, fontWeight: '900', color: '#16295C', marginBottom: 2 },
// //   circle: { width: 56, height: 56, borderRadius: 28, borderWidth: 3, borderColor: '#fff', alignItems: 'center', justifyContent: 'center', elevation: 4 },
// //   label: { marginTop: 4, backgroundColor: BROWN, borderRadius: 14, paddingHorizontal: 22, paddingVertical: 3 },
// //   labelTxt: { color: '#fff', fontWeight: '900', fontSize: 16 },

// //   modalBg: { flex: 1, backgroundColor: 'rgba(0,0,0,0.55)', alignItems: 'center', justifyContent: 'center' },
// //   modalBox: { width: '80%', backgroundColor: CREAM, borderRadius: 26, borderWidth: 5, borderColor: '#8EC9F2', padding: 22, alignItems: 'center' },
// //   modalTitle: { fontSize: 26, fontWeight: '900', color: '#16295C' },
// //   modalAns: { fontSize: 38, fontWeight: '900', color: '#2A12E8', marginVertical: 8, letterSpacing: 4 },
// //   modalSub: { fontSize: 18, fontWeight: '700', color: '#16295C', marginBottom: 4 },
// //   nextBtn: { marginTop: 12, backgroundColor: BROWN, borderRadius: 16, paddingHorizontal: 28, paddingVertical: 12 },
// //   nextTxt: { color: '#fff', fontSize: 20, fontWeight: '900' },
// // });
// // Btlevel41screen.tsx — Brain Twist Level 41 (Level 1 theme + HINTS modal)
// import React, { useCallback, useEffect, useRef, useState } from 'react';
// import {
//   ActivityIndicator, Alert, Animated, Modal, Platform, Pressable, SafeAreaView,
//   StatusBar, StyleSheet, Text, View, useWindowDimensions,
// } from 'react-native';
// import Btlevel41art from './Btlevel41art';
// import { Garden } from './Btlevel2screen';
// import {
//   Level41State, fetchLevel41, skipLevel41, submitLevel41Answer, requestLevel41Hint,
// } from './Btlevel41api';

// type Props = {
//   playerId: number;
//   hints?: number;
//   setHints?: (n: number) => void;
//   onExit?: () => void;
//   onWatchAd?: () => void; // optional: middle "+75" button
//   onComplete?: (r: { attempts: number; skipped: boolean }) => void;
// };

// const KEYS = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'];
// const SERIF = Platform.select({ ios: 'Georgia', android: 'serif', default: 'serif' });

// export default function Btlevel41screen({ playerId, onExit, onWatchAd, onComplete }: Props) {
//   const [state, setState] = useState<Level41State | null>(null);
//   const [slots, setSlots] = useState<string[]>([]);
//   const [locked, setLocked] = useState<boolean[]>([]);
//   const [loading, setLoading] = useState(true);
//   const [reloadKey, setReloadKey] = useState(0);
//   const [busy, setBusy] = useState(false);
//   const [wrong, setWrong] = useState(false);
//   const [done, setDone] = useState<'solved' | 'skipped' | null>(null);
//   const [hintOpen, setHintOpen] = useState(false);
//   const [hintText, setHintText] = useState('Loading hint...');
//   const shake = useRef(new Animated.Value(0)).current;
//   const { height: winH } = useWindowDimensions();
//   const artH = Math.max(90, Math.min(180, winH - 560));
//   const keyH = winH < 700 ? 32 : 40;
//   const finishedRef = useRef(false);
//   const finish = (attempts: number, skipped: boolean, delay = 0) => {
//     if (finishedRef.current) return;
//     finishedRef.current = true;
//     setTimeout(() => onComplete?.({ attempts: Math.max(1, attempts), skipped }), delay);
//   };

//   const applyState = useCallback((s: Level41State) => {
//     setState(s);
//     setSlots((prev) => {
//       const next = Array.from({ length: s.answerLength }, (_, i) => (prev[i] && !prev[i].startsWith('#') ? prev[i] : ''));
//       s.revealed.forEach((r) => (next[r.index] = r.letter));
//       return next;
//     });
//     setLocked(() => {
//       const l = Array(s.answerLength).fill(false);
//       s.revealed.forEach((r) => (l[r.index] = true));
//       return l;
//     });
//   }, []);

//   useEffect(() => {
//     (async () => {
//       setLoading(true);
//       const r = await fetchLevel41(playerId);
//       if (r.success && r.state) applyState(r.state);
//       else Alert.alert('Server error', r.message ?? 'Cannot load Level 41');
//       setLoading(false);
//     })();
//   }, [playerId, applyState, reloadKey]);

//   const doShake = () => {
//     setWrong(true);
//     Animated.sequence([
//       Animated.timing(shake, { toValue: 10, duration: 60, useNativeDriver: true }),
//       Animated.timing(shake, { toValue: -10, duration: 60, useNativeDriver: true }),
//       Animated.timing(shake, { toValue: 8, duration: 60, useNativeDriver: true }),
//       Animated.timing(shake, { toValue: 0, duration: 60, useNativeDriver: true }),
//     ]).start(() => {
//       setWrong(false);
//       setSlots((p) => p.map((c, i) => (locked[i] ? c : '')));
//     });
//   };

//   const submit = async (letters: string[]) => {
//     setBusy(true);
//     const r = await submitLevel41Answer(playerId, letters.join(''));
//     setBusy(false);
//     if (!r.success || !r.state) return Alert.alert('Error', r.message ?? 'Try again');
//     if (r.correct) {
//       applyState(r.state);
//       setDone('solved');
//       finish(r.state.attempts, false, 900);
//     } else {
//       setState(r.state);
//       doShake();
//     }
//   };

//   const onKey = (k: string) => {
//     if (busy || wrong || done) return;
//     const idx = slots.findIndex((c, i) => !c && !locked[i]);
//     if (idx === -1) return;
//     const next = [...slots];
//     next[idx] = k;
//     setSlots(next);
//     if (next.every((c) => c)) submit(next);
//   };

//   const onBackspace = () => {
//     if (busy || wrong || done) return;
//     for (let i = slots.length - 1; i >= 0; i--) {
//       if (slots[i] && !locked[i]) {
//         const next = [...slots];
//         next[i] = '';
//         return setSlots(next);
//       }
//     }
//   };

//   const onHint = async () => {
//     if (busy) return;
//     setBusy(true);
//     const r = await requestLevel41Hint(playerId);
//     setBusy(false);
//     if (r.success) {
//       if (r.state) setState(r.state);
//       setHintText(r.hint ?? 'Think about what comes from clouds, then join it with the falling letter.');
//       setHintOpen(true);
//     } else {
//       Alert.alert('Hint unavailable', r.message ?? 'Please try again.');
//     }
//   };

//   const onSkip = () => {
//     if (busy || done || !state) return;
//     Alert.alert('Skip level?', `This costs ${state.skipCost} bulbs.`, [
//       { text: 'Cancel', style: 'cancel' },
//       {
//         text: 'Skip',
//         onPress: async () => {
//           setBusy(true);
//           const r = await skipLevel41(playerId);
//           setBusy(false);
//           if (r.state) applyState(r.state);
//           if (r.success && r.state) { setDone('skipped'); finish(r.state.attempts, true, 400); }
//           if (!r.success && r.error === 'NOT_ENOUGH_BULBS') {
//             Alert.alert('Not enough bulbs 💡', `You need ${state.skipCost} bulbs to skip.`);
//           }
//         },
//       },
//     ]);
//   };

//   if (loading) {
//     return (
//       <View style={[s.root, s.center]}>
//         <ActivityIndicator size="large" color={BROWN} />
//       </View>
//     );
//   }
//   if (!state) {
//     return (
//       <View style={[s.root, s.center]}>
//         <Text style={s.fbTitle}>Cannot load Level 41</Text>
//         <Text style={[s.fbSub, { marginTop: 8, textAlign: 'center', paddingHorizontal: 24 }]}>
//           Check the backend is running and the API URL is correct.
//         </Text>
//         <Pressable style={s.nextBtn} onPress={() => setReloadKey((k) => k + 1)}>
//           <Text style={s.nextTxt}>RETRY</Text>
//         </Pressable>
//         <Pressable style={[s.nextBtn, { backgroundColor: '#8EC9F2' }]} onPress={onExit}>
//           <Text style={s.nextTxt}>BACK</Text>
//         </Pressable>
//       </View>
//     );
//   }

//   return (
//     <SafeAreaView style={s.root}>
//       <StatusBar barStyle="light-content" />

//       {/* ---------- Level 1 background ---------- */}
//       <Garden />

//       {/* ---------- top bar ---------- */}
//       <View style={s.topRow}>
//         <View style={{ flexDirection: 'row', gap: 6 }}>
//           <Pressable style={s.round} onPress={onExit}><Text style={s.roundTxt}>🏠</Text></Pressable>
//           <View style={s.round}><Text style={s.roundTxt}>⚙️</Text></View>
//         </View>

//         <View style={s.signWrap}>
//           <View style={s.chains}>
//             <View style={s.chain} /><View style={s.chain} />
//           </View>
//           <View style={s.sign}>
//             <Text style={s.arrow}>‹</Text>
//             <Text style={s.levelTxt}>LEVEL 41</Text>
//             <Text style={s.arrow}>›</Text>
//           </View>
//         </View>

//         <View style={s.bulbPill}>
//           <Text style={s.bulbTxt}>{state.bulbs}</Text>
//           <Text style={{ fontSize: 20 }}>💡</Text>
//         </View>
//       </View>

//       {/* ---------- question ---------- */}
//       <View style={s.questionBar}>
//         <Text style={s.questionTxt}>What does the picture say?</Text>
//       </View>

//       {/* ---------- main card ---------- */}
//       <View style={s.card}>
//         <View style={s.artWrap}><Btlevel41art width={Math.round((artH * 240) / 180)} height={artH} /></View>

//         <Animated.View style={[s.slotRow, { transform: [{ translateX: shake }] }]}>
//           {slots.map((c, i) => (
//             <View key={i} style={[s.slot, locked[i] && s.slotLocked, wrong && s.slotWrong]}>
//               <Text style={s.slotTxt}>{c}</Text>
//             </View>
//           ))}
//         </Animated.View>

//         <View style={s.kb}>
//           {KEYS.map((row, ri) => (
//             <View key={ri} style={s.kbRow}>
//               {row.split('').map((k) => (
//                 <Pressable
//                   key={k}
//                   style={({ pressed }) => [s.key, { height: keyH }, pressed && { transform: [{ scale: 0.92 }] }]}
//                   onPress={() => onKey(k)}
//                 >
//                   <Text style={s.keyTxt}>{k}</Text>
//                 </Pressable>
//               ))}
//               {ri === 2 && (
//                 <Pressable style={[s.key, s.keyDel, { height: keyH }]} onPress={onBackspace}>
//                   <Text style={s.keyTxt}>⌫</Text>
//                 </Pressable>
//               )}
//             </View>
//           ))}
//         </View>
//       </View>

//       {/* ---------- bottom wooden panel ---------- */}
//       <View style={s.mat}>
//         <View style={[s.screw, { top: 9, left: 12 }]} />
//         <View style={[s.screw, { top: 9, right: 12 }]} />
//         <View style={[s.screw, { bottom: 9, left: 12 }]} />
//         <View style={[s.screw, { bottom: 9, right: 12 }]} />

//         {/* Hint */}
//         <View style={s.matItem}>
//           <Pressable style={[s.circle, { backgroundColor: '#8DB63C', borderColor: '#E8DFC9' }]} onPress={onHint}>
//             <Text style={{ fontSize: 28 }}>🔍</Text>
//           </Pressable>
//           <View style={[s.chip, { opacity: 0 }]}><Text style={s.chipTxt}>.</Text></View>
//         </View>

//         {/* Watch video */}
//         <View style={s.matItem}>
//           <Pressable style={[s.circle, { backgroundColor: '#E8DFC9', borderColor: '#E8DFC9' }]} onPress={onWatchAd}>
//             <View style={s.videoBox}><Text style={{ color: '#7B5BD6', fontSize: 14 }}>▶</Text></View>
//           </Pressable>
//           <View style={s.chip}><Text style={s.chipTxt}>🪙 +75</Text></View>
//         </View>

//         {/* Skip */}
//         <View style={s.matItem}>
//           <Pressable style={[s.circle, { backgroundColor: '#C6354F', borderColor: '#E8DFC9' }]} onPress={onSkip}>
//             <Text style={{ fontSize: 26, color: '#3A0A18' }}>⏭</Text>
//           </Pressable>
//           <View style={s.chip}><Text style={s.chipTxt}>💡 {state.skipCost}</Text></View>
//         </View>
//       </View>

//       {/* ---------- HINTS modal ---------- */}
//       <Modal visible={hintOpen} transparent animationType="fade" onRequestClose={() => setHintOpen(false)}>
//         <View style={s.modalBg}>
//           <View style={s.modalBox}>
//             <Text style={s.modalTitle}>HINTS</Text>
//             <Pressable style={s.closeBtn} onPress={() => setHintOpen(false)} hitSlop={10}>
//               <Text style={s.closeTxt}>✕</Text>
//             </Pressable>

//             <View style={s.hintCard}>
//               <View style={s.hintNum}><Text style={s.hintNumTxt}>1</Text></View>
//               <View style={{ flex: 1 }}>
//                 <Text style={s.hintHead}>Hint 1</Text>
//                 <Text style={s.hintBody}>{hintText}</Text>
//               </View>
//             </View>
//           </View>
//         </View>
//       </Modal>
//     </SafeAreaView>
//   );
// }

// const BROWN = '#B5651D';
// const SIGN = '#8A5530';
// const WOOD = '#C97A33';
// const WOOD_DARK = '#6E4120';
// const CREAM = '#F3E6D2';
// const NAVY = '#16295C';
// const ORANGE = '#E8902F';

// const s = StyleSheet.create({
//   root: { flex: 1, backgroundColor: '#4FA3E3' },
//   center: { alignItems: 'center', justifyContent: 'center' },

//   // ---- background ----
//   leafTopL: { position: 'absolute', top: -30, left: -40, width: 220, height: 70, borderRadius: 60, backgroundColor: '#3E9B3A' },
//   leafTopL2: { position: 'absolute', top: 10, left: -20, width: 110, height: 40, borderRadius: 30, backgroundColor: '#4DB048' },
//   leafTopR: { position: 'absolute', top: -35, right: -40, width: 230, height: 80, borderRadius: 60, backgroundColor: '#3E9B3A' },
//   leafTopR2: { position: 'absolute', top: 20, right: -10, width: 120, height: 36, borderRadius: 30, backgroundColor: '#4DB048' },
//   cloudA: { position: 'absolute', top: 130, right: 30, width: 84, height: 28, borderRadius: 14, backgroundColor: '#ffffffcc' },
//   cloudB: { position: 'absolute', top: 300, left: 14, width: 64, height: 22, borderRadius: 11, backgroundColor: '#ffffffaa' },
//   hill: { position: 'absolute', left: -40, right: -40, bottom: 90, height: 170, borderTopLeftRadius: 220, borderTopRightRadius: 220, backgroundColor: '#6CBF45' },
//   fence: { position: 'absolute', left: 0, right: 0, bottom: 150, flexDirection: 'row', justifyContent: 'space-around', paddingHorizontal: 6 },
//   post: { width: 26, height: 70, backgroundColor: '#E8A956', borderTopLeftRadius: 13, borderTopRightRadius: 13, borderWidth: 2, borderColor: '#C98A3A' },
//   shelf: { position: 'absolute', right: 0, bottom: 180, width: 90, backgroundColor: '#D98E3C', borderTopWidth: 6, borderLeftWidth: 4, borderColor: '#EBAA55', paddingTop: 4 },
//   shelfPlant: { alignSelf: 'center', width: 36, height: 36, borderRadius: 18, backgroundColor: '#5FB03A', marginBottom: 2 },
//   shelfRow: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'center', gap: 3, paddingVertical: 4, borderBottomWidth: 4, borderColor: '#EBAA55' },
//   book: { width: 14, borderRadius: 2 },
//   plantL: { position: 'absolute', left: -14, bottom: 120, width: 44, height: 110, borderRadius: 24, backgroundColor: '#4FA83A' },
//   plantL2: { position: 'absolute', left: 18, bottom: 120, width: 34, height: 80, borderRadius: 20, backgroundColor: '#5DBA45' },
//   bunny: { position: 'absolute', left: 0, bottom: 100, width: 60, height: 38, borderTopRightRadius: 18, borderBottomRightRadius: 12, backgroundColor: '#EFE9E6' },
//   cheekL: { position: 'absolute', left: 8, top: 18, width: 10, height: 6, borderRadius: 3, backgroundColor: '#F4A7B5' },
//   cheekR: { position: 'absolute', right: 8, top: 18, width: 10, height: 6, borderRadius: 3, backgroundColor: '#F4A7B5' },

//   // ---- top bar ----
//   topRow: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', paddingHorizontal: 12, paddingTop: 12 },
//   round: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#E5A82E', borderWidth: 3, borderColor: '#8A5A12', alignItems: 'center', justifyContent: 'center' },
//   roundTxt: { fontSize: 18 },
//   signWrap: { alignItems: 'center' },
//   chains: { flexDirection: 'row', gap: 90, height: 14 },
//   chain: { width: 3, height: 14, backgroundColor: '#4A4A4A' },
//   sign: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: SIGN, borderRadius: 8, borderWidth: 3, borderColor: '#6A3F20', paddingHorizontal: 16, paddingVertical: 6 },
//   levelTxt: { color: '#E9D7BD', fontSize: 20, fontWeight: '900', letterSpacing: 1 },
//   arrow: { color: '#E5A82E', fontSize: 22, fontWeight: '900' },
//   bulbPill: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#E3E0DC', borderRadius: 18, borderWidth: 2, borderColor: '#F3F0EC', paddingHorizontal: 12, height: 36, marginTop: 4 },
//   bulbTxt: { fontSize: 20, fontWeight: '900', color: '#111' },

//   // ---- question ----
//   questionBar: { marginHorizontal: 20, marginTop: 14, backgroundColor: '#E3DDD6', borderRadius: 26, borderWidth: 2, borderColor: '#EFEAE4', paddingVertical: 12, alignItems: 'center' },
//   questionTxt: { fontSize: 19, fontStyle: 'italic', fontFamily: SERIF, color: NAVY },

//   // ---- card ----
//   card: { flex: 1, marginHorizontal: 16, marginTop: 10, backgroundColor: CREAM, borderRadius: 24, borderWidth: 4, borderColor: BROWN, paddingTop: 10, paddingBottom: 12, alignItems: 'center', justifyContent: 'space-between' },
//   artWrap: { marginTop: 4 },
//   slotRow: { flexDirection: 'row', gap: 8, marginTop: 2 },
//   slot: { width: 46, height: 50, borderRadius: 25, borderWidth: 4, borderColor: BROWN, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' },
//   slotLocked: { backgroundColor: '#FFE08A' },
//   slotWrong: { backgroundColor: '#FF9C9C' },
//   slotTxt: { fontSize: 26, fontWeight: '900', color: NAVY },

//   kb: { alignSelf: 'stretch', paddingHorizontal: 8, gap: 6 },
//   kbRow: { flexDirection: 'row', justifyContent: 'center', gap: 4 },
//   key: { flex: 1, maxWidth: 38, height: 40, borderRadius: 20, backgroundColor: '#fff', borderWidth: 3, borderColor: BROWN, alignItems: 'center', justifyContent: 'center' },
//   keyDel: { flex: 1.5, maxWidth: 56, backgroundColor: '#FFC9A8' },
//   keyTxt: { fontSize: 18, fontWeight: '900', color: NAVY },

//   // ---- wooden panel ----
//   mat: { marginHorizontal: 12, marginTop: 10, marginBottom: 12, backgroundColor: WOOD, borderRadius: 30, borderWidth: 5, borderColor: WOOD_DARK, paddingVertical: 14, flexDirection: 'row', justifyContent: 'space-evenly' },
//   screw: { position: 'absolute', width: 8, height: 8, borderRadius: 4, backgroundColor: WOOD_DARK },
//   matItem: { alignItems: 'center' },
//   circle: { width: 62, height: 62, borderRadius: 31, borderWidth: 4, alignItems: 'center', justifyContent: 'center', elevation: 4 },
//   videoBox: { width: 28, height: 22, borderRadius: 3, borderWidth: 2, borderColor: '#3A2A6B', backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' },
//   chip: { marginTop: 8, backgroundColor: '#7A4A22', borderRadius: 14, paddingHorizontal: 16, paddingVertical: 3 },
//   chipTxt: { color: '#F6E6C6', fontWeight: '900', fontSize: 15 },

//   // ---- HINTS modal ----
//   modalBg: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 18 },
//   modalBox: { alignSelf: 'stretch', backgroundColor: '#FAF0DF', borderRadius: 28, borderWidth: 6, borderColor: ORANGE, paddingTop: 18, paddingBottom: 20, paddingHorizontal: 18 },
//   modalTitle: { textAlign: 'center', fontSize: 28, fontWeight: '900', color: NAVY, letterSpacing: 1, marginBottom: 14 },
//   closeBtn: { position: 'absolute', top: 12, right: 14, width: 38, height: 38, borderRadius: 19, backgroundColor: '#FFD93B', borderWidth: 2, borderColor: '#222', alignItems: 'center', justifyContent: 'center' },
//   closeTxt: { color: '#E8404F', fontSize: 20, fontWeight: '900' },
//   hintCard: { flexDirection: 'row', alignItems: 'center', gap: 14, backgroundColor: '#fff', borderRadius: 20, borderWidth: 3, borderColor: '#3FC95A', paddingVertical: 14, paddingHorizontal: 14 },
//   hintNum: { width: 50, height: 50, borderRadius: 25, backgroundColor: '#C0672A', alignItems: 'center', justifyContent: 'center' },
//   hintNumTxt: { color: '#fff', fontSize: 28, fontWeight: '900' },
//   hintHead: { fontSize: 19, fontWeight: '900', color: '#C0672A', marginBottom: 2 },
//   hintBody: { fontSize: 16, fontStyle: 'italic', fontFamily: SERIF, color: NAVY, lineHeight: 21 },

//   // ---- fallback ----
//   fbTitle: { fontSize: 26, fontWeight: '900', color: '#fff' },
//   fbSub: { fontSize: 18, fontWeight: '700', color: '#fff', marginBottom: 4 },
//   nextBtn: { marginTop: 12, backgroundColor: BROWN, borderRadius: 16, paddingHorizontal: 28, paddingVertical: 12 },
//   nextTxt: { color: '#fff', fontSize: 20, fontWeight: '900' },
// });
// Btlevel41screen.tsx — Brain Twist Level 41 (Level 1 garden bg, hint = text only)
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator, Alert, Animated, Modal, Platform, Pressable, SafeAreaView,
  StatusBar, StyleSheet, Text, View, useWindowDimensions,
} from 'react-native';
import Btlevel41art from './Btlevel41art';
import { Garden } from './Btlevel2screen';
import {
  Level41State, fetchLevel41, skipLevel41, submitLevel41Answer, requestLevel41Hint,
} from './Btlevel41api';

type Props = {
  playerId: number;
  hints?: number;
  setHints?: (n: number) => void;
  onExit?: () => void;
  onWatchAd?: () => void;
  onComplete?: (r: { attempts: number; skipped: boolean }) => void;
};

const KEYS = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'];
const SERIF = Platform.select({ ios: 'Georgia', android: 'serif', default: 'serif' });
const DEFAULT_HINT = 'Think about what falls from clouds, then join it with the falling letter to get the final answer';

export default function Btlevel41screen({ playerId, onExit, onWatchAd, onComplete }: Props) {
  const [state, setState] = useState<Level41State | null>(null);
  const [slots, setSlots] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [reloadKey, setReloadKey] = useState(0);
  const [busy, setBusy] = useState(false);
  const [wrong, setWrong] = useState(false);
  const [done, setDone] = useState<'solved' | 'skipped' | null>(null);
  const [hintOpen, setHintOpen] = useState(false);
  const [hintText, setHintText] = useState(DEFAULT_HINT);
  const shake = useRef(new Animated.Value(0)).current;
  const { height: winH } = useWindowDimensions();
  const artH = Math.max(90, Math.min(180, winH - 560));
  const keyH = winH < 700 ? 32 : 40;
  const finishedRef = useRef(false);
  const finish = (attempts: number, skipped: boolean, delay = 0) => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    setTimeout(() => onComplete?.({ attempts: Math.max(1, attempts), skipped }), delay);
  };

  // Boxes show ONLY what the player typed.
  // Server letters are used only when the level is solved/skipped (final answer).
  const applyState = useCallback((st: Level41State) => {
    setState(st);
    const finished = st.status !== 'playing';
    setSlots((prev) => {
      const next = Array.from({ length: st.answerLength }, (_, i) => prev[i] ?? '');
      if (finished) {
        if (st.answer) st.answer.toUpperCase().split('').forEach((ch, i) => { if (i < next.length) next[i] = ch; });
        else st.revealed.forEach((r) => { next[r.index] = r.letter; });
      }
      return next;
    });
  }, []);

  useEffect(() => {
    (async () => {
      setLoading(true);
      const r = await fetchLevel41(playerId);
      if (r.success && r.state) {
        applyState(r.state);
        if (r.state.status !== 'playing') setDone(r.state.status);
      } else {
        Alert.alert('Server error', r.message ?? 'Cannot load Level 41');
      }
      setLoading(false);
    })();
  }, [playerId, applyState, reloadKey]);

  const clearSlots = () => setSlots((p) => p.map(() => ''));

  const doShake = () => {
    setWrong(true);
    Animated.sequence([
      Animated.timing(shake, { toValue: 10, duration: 60, useNativeDriver: true }),
      Animated.timing(shake, { toValue: -10, duration: 60, useNativeDriver: true }),
      Animated.timing(shake, { toValue: 8, duration: 60, useNativeDriver: true }),
      Animated.timing(shake, { toValue: 0, duration: 60, useNativeDriver: true }),
    ]).start(() => {
      setWrong(false);
      clearSlots();
    });
  };

  const submit = async (letters: string[]) => {
    setBusy(true);
    const r = await submitLevel41Answer(playerId, letters.join(''));
    setBusy(false);
    if (!r.success || !r.state) {
      clearSlots();
      return Alert.alert('Error', r.message ?? 'Try again');
    }
    if (r.correct) {
      applyState(r.state);
      setDone('solved');
      finish(r.state.attempts, false, 900);
    } else {
      setState(r.state);
      doShake();
    }
  };

  const onKey = (k: string) => {
    if (busy || wrong || done) return;
    const idx = slots.findIndex((c) => !c);
    if (idx === -1) return;
    const next = [...slots];
    next[idx] = k;
    setSlots(next);
    if (next.every((c) => c)) submit(next);
  };

  const onBackspace = () => {
    if (busy || wrong || done) return;
    for (let i = slots.length - 1; i >= 0; i--) {
      if (slots[i]) {
        const next = [...slots];
        next[i] = '';
        return setSlots(next);
      }
    }
  };

  // Hint = text only. Never touches the answer boxes.
  const onHint = async () => {
    if (busy || done) return;
    setBusy(true);
    const r = await requestLevel41Hint(playerId);
    setBusy(false);
    if (r.success) {
      if (r.state) setState(r.state); // bulbs etc. only, NOT the boxes
      setHintText(r.hint ?? DEFAULT_HINT);
      setHintOpen(true);
    } else {
      Alert.alert('Hint unavailable', r.message ?? 'Please try again.');
    }
  };

  const onSkip = () => {
    if (busy || done || !state) return;
    Alert.alert('Skip level?', `This costs ${state.skipCost} bulbs.`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Skip',
        onPress: async () => {
          setBusy(true);
          const r = await skipLevel41(playerId);
          setBusy(false);
          if (r.success && r.state) {
            applyState(r.state);
            setDone('skipped');
            finish(r.state.attempts, true, 400);
          } else if (r.error === 'NOT_ENOUGH_BULBS') {
            if (r.state) setState(r.state);
            Alert.alert('Not enough bulbs 💡', `You need ${state.skipCost} bulbs to skip.`);
          } else {
            Alert.alert('Error', r.message ?? 'Could not skip');
          }
        },
      },
    ]);
  };

  if (loading) {
    return (
      <View style={[s.root, s.center]}>
        <ActivityIndicator size="large" color={BROWN} />
      </View>
    );
  }
  if (!state) {
    return (
      <View style={[s.root, s.center]}>
        <Text style={s.fbTitle}>Cannot load Level 41</Text>
        <Text style={[s.fbSub, { marginTop: 8, textAlign: 'center', paddingHorizontal: 24 }]}>
          Check the backend is running and the API URL is correct.
        </Text>
        <Pressable style={s.nextBtn} onPress={() => setReloadKey((k) => k + 1)}>
          <Text style={s.nextTxt}>RETRY</Text>
        </Pressable>
        <Pressable style={[s.nextBtn, { backgroundColor: '#8EC9F2' }]} onPress={onExit}>
          <Text style={s.nextTxt}>BACK</Text>
        </Pressable>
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
            <Text style={s.levelTxt}>LEVEL 41</Text>
            <Text style={s.arrow}>›</Text>
          </View>
        </View>

        <View style={s.bulbPill}>
          <Text style={s.bulbTxt}>{state.bulbs}</Text>
          <Text style={{ fontSize: 20 }}>💡</Text>
        </View>
      </View>

      {/* question */}
      <View style={s.questionBar}>
        <Text style={s.questionTxt}>What does the picture say?</Text>
      </View>

      {/* main card */}
      <View style={s.card}>
        <View style={s.artWrap}><Btlevel41art width={Math.round((artH * 240) / 180)} height={artH} /></View>

        <Animated.View style={[s.slotRow, { transform: [{ translateX: shake }] }]}>
          {slots.map((c, i) => (
            <View key={i} style={[s.slot, wrong && s.slotWrong]}>
              <Text style={s.slotTxt}>{c}</Text>
            </View>
          ))}
        </Animated.View>

        <View style={s.kb}>
          {KEYS.map((row, ri) => (
            <View key={ri} style={s.kbRow}>
              {row.split('').map((k) => (
                <Pressable
                  key={k}
                  style={({ pressed }) => [s.key, { height: keyH }, pressed && { transform: [{ scale: 0.92 }] }]}
                  onPress={() => onKey(k)}
                >
                  <Text style={s.keyTxt}>{k}</Text>
                </Pressable>
              ))}
              {ri === 2 && (
                <Pressable style={[s.key, s.keyDel, { height: keyH }]} onPress={onBackspace}>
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

        <View style={s.matItem}>
          <Pressable style={[s.circle, { backgroundColor: '#8DB63C', borderColor: '#E8DFC9' }]} onPress={onHint}>
            <Text style={{ fontSize: 28 }}>🔍</Text>
          </Pressable>
          <View style={[s.chip, { opacity: 0 }]}><Text style={s.chipTxt}>.</Text></View>
        </View>

        <View style={s.matItem}>
          <Pressable style={[s.circle, { backgroundColor: '#E8DFC9', borderColor: '#E8DFC9' }]} onPress={onWatchAd}>
            <View style={s.videoBox}><Text style={{ color: '#7B5BD6', fontSize: 14 }}>▶</Text></View>
          </Pressable>
          <View style={s.chip}><Text style={s.chipTxt}>🪙 +75</Text></View>
        </View>

        <View style={s.matItem}>
          <Pressable style={[s.circle, { backgroundColor: '#C6354F', borderColor: '#E8DFC9' }]} onPress={onSkip}>
            <Text style={{ fontSize: 26, color: '#3A0A18' }}>⏭</Text>
          </Pressable>
          <View style={s.chip}><Text style={s.chipTxt}>💡 {state.skipCost}</Text></View>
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
  root: { flex: 1, backgroundColor: '#4FA3E3' },
  center: { alignItems: 'center', justifyContent: 'center' },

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

  questionBar: { marginHorizontal: 20, marginTop: 14, backgroundColor: '#E3DDD6', borderRadius: 26, borderWidth: 2, borderColor: '#EFEAE4', paddingVertical: 12, alignItems: 'center' },
  questionTxt: { fontSize: 19, fontStyle: 'italic', fontFamily: SERIF, color: NAVY },

  card: { flex: 1, marginHorizontal: 16, marginTop: 10, backgroundColor: CREAM, borderRadius: 24, borderWidth: 4, borderColor: BROWN, paddingTop: 10, paddingBottom: 12, alignItems: 'center', justifyContent: 'space-between' },
  artWrap: { marginTop: 4 },
  slotRow: { flexDirection: 'row', gap: 8, marginTop: 2 },
  slot: { width: 46, height: 50, borderRadius: 25, borderWidth: 4, borderColor: BROWN, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' },
  slotWrong: { backgroundColor: '#FF9C9C' },
  slotTxt: { fontSize: 26, fontWeight: '900', color: NAVY },

  kb: { alignSelf: 'stretch', paddingHorizontal: 8, gap: 6 },
  kbRow: { flexDirection: 'row', justifyContent: 'center', gap: 4 },
  key: { flex: 1, maxWidth: 38, height: 40, borderRadius: 20, backgroundColor: '#fff', borderWidth: 3, borderColor: BROWN, alignItems: 'center', justifyContent: 'center' },
  keyDel: { flex: 1.5, maxWidth: 56, backgroundColor: '#FFC9A8' },
  keyTxt: { fontSize: 18, fontWeight: '900', color: NAVY },

  mat: { marginHorizontal: 12, marginTop: 10, marginBottom: 12, backgroundColor: WOOD, borderRadius: 30, borderWidth: 5, borderColor: WOOD_DARK, paddingVertical: 14, flexDirection: 'row', justifyContent: 'space-evenly' },
  screw: { position: 'absolute', width: 8, height: 8, borderRadius: 4, backgroundColor: WOOD_DARK },
  matItem: { alignItems: 'center' },
  circle: { width: 62, height: 62, borderRadius: 31, borderWidth: 4, alignItems: 'center', justifyContent: 'center', elevation: 4 },
  videoBox: { width: 28, height: 22, borderRadius: 3, borderWidth: 2, borderColor: '#3A2A6B', backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' },
  chip: { marginTop: 8, backgroundColor: '#7A4A22', borderRadius: 14, paddingHorizontal: 16, paddingVertical: 3 },
  chipTxt: { color: '#F6E6C6', fontWeight: '900', fontSize: 15 },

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

  fbTitle: { fontSize: 26, fontWeight: '900', color: '#fff' },
  fbSub: { fontSize: 18, fontWeight: '700', color: '#fff', marginBottom: 4 },
  nextBtn: { marginTop: 12, backgroundColor: BROWN, borderRadius: 16, paddingHorizontal: 28, paddingVertical: 12 },
  nextTxt: { color: '#fff', fontSize: 20, fontWeight: '900' },
});