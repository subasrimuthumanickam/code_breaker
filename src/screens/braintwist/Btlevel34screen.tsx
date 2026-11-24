// // // // // src/screens/braintwist/Btlevel34screen.tsx
// // // // import React, { useCallback, useEffect, useState } from 'react';
// // // // import {
// // // //   View, Text, StyleSheet, TouchableOpacity, ActivityIndicator,
// // // //   Alert, SafeAreaView, ScrollView, KeyboardAvoidingView, Platform,
// // // // } from 'react-native';
// // // // import {
// // // //   RoomBackground, LevelSign, HintPill, BottomBar,
// // // //   RiddleCard, FishingScene, AnswerRow,
// // // // } from './Btlevel34art';

// // // // /* ===================== API (inline) ===================== */
// // // // // web na localhost; phone na PC IP (http://192.168.x.x:4000); Android emulator na http://10.0.2.2:4000
// // // // const HOST = 'http://localhost:4000';
// // // // const API_BASE = `${HOST}/api/braintwist/level34`;

// // // // interface Level34Question {
// // // //   text: string;
// // // //   hintCost: number;
// // // //   skipCost: number;
// // // //   videoReward: number;
// // // //   reward: number;
// // // // }

// // // // async function request<T>(path: string, options?: RequestInit): Promise<T> {
// // // //   const res = await fetch(`${API_BASE}${path}`, {
// // // //     headers: { 'Content-Type': 'application/json' },
// // // //     ...options,
// // // //   });
// // // //   return (await res.json()) as T;
// // // // }

// // // // const post = <T,>(path: string, body: object) =>
// // // //   request<T>(path, { method: 'POST', body: JSON.stringify(body) });

// // // // const level34Api = {
// // // //   getLevel: (playerId: number) =>
// // // //     request<{ success: boolean; question: Level34Question; hints: number }>(
// // // //       `/start?playerId=${playerId}`
// // // //     ),
// // // //   submitAnswer: (playerId: number, answer: string) =>
// // // //     post<{ success: boolean; correct: boolean; reward: number; attempts: number; hints: number }>(
// // // //       '/answer',
// // // //       { playerId, answer }
// // // //     ),
// // // //   useHint: (playerId: number) =>
// // // //     post<{ success: boolean; hints: number; hint?: { text?: string }; error?: string }>(
// // // //       '/hint',
// // // //       { playerId }
// // // //     ),
// // // //   skip: (playerId: number) =>
// // // //     post<{ success: boolean; hints: number; attempts?: number; error?: string }>('/skip', {
// // // //       playerId,
// // // //     }),
// // // //   videoReward: (playerId: number) =>
// // // //     post<{ success: boolean; hints: number }>('/reward', { playerId }),
// // // // };

// // // // /* ===================== SCREEN ===================== */
// // // // type Props = {
// // // //   playerId: number;
// // // //   hints?: number;
// // // //   setHints?: (n: number) => void;
// // // //   onExit?: () => void;
// // // //   onComplete?: (r: any) => void;
// // // // };

// // // // export default function Btlevel34screen({
// // // //   playerId,
// // // //   hints: hintsProp,
// // // //   setHints,
// // // //   onExit,
// // // //   onComplete,
// // // // }: Props) {
// // // //   const [loading, setLoading] = useState(true);
// // // //   const [question, setQuestion] = useState<Level34Question | null>(null);
// // // //   const [localHints, setLocalHints] = useState(0);
// // // //   const [answer, setAnswer] = useState('');
// // // //   const [status, setStatus] = useState<'idle' | 'wrong' | 'correct'>('idle');
// // // //   const [note, setNote] = useState('');
// // // //   const [busy, setBusy] = useState(false);
// // // //   const [done, setDone] = useState(false);

// // // //   const hints = typeof hintsProp === 'number' ? hintsProp : localHints;
// // // //   const updateHints = (n: number) => {
// // // //     setLocalHints(n);
// // // //     setHints?.(n);
// // // //   };

// // // //   const load = useCallback(async () => {
// // // //     try {
// // // //       const data = await level34Api.getLevel(playerId);
// // // //       if (data.success) {
// // // //         setQuestion(data.question);
// // // //         updateHints(data.hints);
// // // //       } else {
// // // //         Alert.alert('Error', 'Level load aagala');
// // // //       }
// // // //     } catch {
// // // //       Alert.alert('Network error', 'Server connect aagala');
// // // //     } finally {
// // // //       setLoading(false);
// // // //     }
// // // //     // eslint-disable-next-line react-hooks/exhaustive-deps
// // // //   }, [playerId]);

// // // //   useEffect(() => {
// // // //     load();
// // // //   }, [load]);

// // // //   const onSubmit = async () => {
// // // //     const text = answer.trim();
// // // //     if (busy || done || !text) return;
// // // //     setBusy(true);
// // // //     try {
// // // //       const res = await level34Api.submitAnswer(playerId, text);
// // // //       updateHints(res.hints);
// // // //       if (res.correct) {
// // // //         setDone(true);
// // // //         setStatus('correct');
// // // //         setNote('Correct!');
// // // //         setTimeout(() => {
// // // //           onComplete?.({
// // // //             attempts: Math.max(1, Number(res.attempts) || 1),
// // // //             skipped: false,
// // // //             correct: true,
// // // //           });
// // // //         }, 900);
// // // //       } else {
// // // //         setStatus('wrong');
// // // //         setNote('Not quite. Try again!');
// // // //         setTimeout(() => {
// // // //           setStatus('idle');
// // // //           setNote('');
// // // //         }, 1200);
// // // //       }
// // // //     } catch {
// // // //       Alert.alert('Network error', 'Try again');
// // // //     } finally {
// // // //       setBusy(false);
// // // //     }
// // // //   };

// // // //   const onHint = async () => {
// // // //     if (busy || done || !question) return;
// // // //     setBusy(true);
// // // //     try {
// // // //       const res = await level34Api.useHint(playerId);
// // // //       updateHints(res.hints);
// // // //       if (!res.success) {
// // // //         Alert.alert('Hint', res.error || 'Not enough hints');
// // // //         return;
// // // //       }
// // // //       if (res.hint?.text) Alert.alert('Hint', res.hint.text);
// // // //     } catch {
// // // //       Alert.alert('Network error', 'Try again');
// // // //     } finally {
// // // //       setBusy(false);
// // // //     }
// // // //   };

// // // //   const onVideo = async () => {
// // // //     if (busy || done) return;
// // // //     // TODO: rewarded video ad SDK inga call pannunga, ad mudinjadhum keela API
// // // //     setBusy(true);
// // // //     try {
// // // //       const res = await level34Api.videoReward(playerId);
// // // //       if (res.success) updateHints(res.hints);
// // // //     } catch {
// // // //       Alert.alert('Network error', 'Try again');
// // // //     } finally {
// // // //       setBusy(false);
// // // //     }
// // // //   };

// // // //   const doSkip = async () => {
// // // //     setBusy(true);
// // // //     try {
// // // //       const res = await level34Api.skip(playerId);
// // // //       updateHints(res.hints);
// // // //       if (res.success) {
// // // //         setDone(true);
// // // //         onComplete?.({ attempts: Math.max(1, Number(res.attempts) || 1), skipped: true });
// // // //       } else {
// // // //         Alert.alert('Skip', res.error || 'Not enough hints');
// // // //       }
// // // //     } catch {
// // // //       Alert.alert('Network error', 'Try again');
// // // //     } finally {
// // // //       setBusy(false);
// // // //     }
// // // //   };

// // // //   const onSkip = () => {
// // // //     if (busy || done || !question) return;
// // // //     if (hints < question.skipCost) {
// // // //       Alert.alert('Skip', `Need ${question.skipCost} hints. You have ${hints}.`);
// // // //       return;
// // // //     }
// // // //     Alert.alert('Skip level?', `${question.skipCost} hints cost aagum`, [
// // // //       { text: 'Cancel', style: 'cancel' },
// // // //       { text: 'Skip', onPress: doSkip },
// // // //     ]);
// // // //   };

// // // //   if (loading || !question) {
// // // //     return (
// // // //       <View style={[styles.root, styles.center]}>
// // // //         <ActivityIndicator size="large" color="#fff" />
// // // //       </View>
// // // //     );
// // // //   }

// // // //   return (
// // // //     <View style={styles.root}>
// // // //       <RoomBackground />
// // // //       <SafeAreaView style={{ flex: 1 }}>
// // // //         <KeyboardAvoidingView
// // // //           style={{ flex: 1 }}
// // // //           behavior={Platform.OS === 'ios' ? 'padding' : undefined}
// // // //         >
// // // //           <ScrollView
// // // //             contentContainerStyle={styles.scroll}
// // // //             keyboardShouldPersistTaps="handled"
// // // //             showsVerticalScrollIndicator={false}
// // // //           >
// // // //             <View style={styles.topRow}>
// // // //               <View style={styles.topLeft}>
// // // //                 <TouchableOpacity style={styles.roundBtn} onPress={onExit}>
// // // //                   <Text style={styles.roundIcon}>🏠</Text>
// // // //                 </TouchableOpacity>
// // // //                 <TouchableOpacity style={styles.roundBtn}>
// // // //                   <Text style={styles.roundIcon}>⚙️</Text>
// // // //                 </TouchableOpacity>
// // // //               </View>
// // // //               <LevelSign level={34} />
// // // //               <HintPill hints={hints} />
// // // //             </View>

// // // //             <View style={{ marginTop: 22 }}>
// // // //               <RiddleCard text={question.text} />
// // // //             </View>

// // // //             <View style={styles.scene}>
// // // //               <FishingScene width={320} />
// // // //             </View>

// // // //             <AnswerRow
// // // //               value={answer}
// // // //               onChange={setAnswer}
// // // //               onSubmit={onSubmit}
// // // //               disabled={busy || done}
// // // //               status={status}
// // // //             />
// // // //             <Text
// // // //               style={[
// // // //                 styles.note,
// // // //                 { color: status === 'correct' ? '#1f8a3a' : '#c0392b' },
// // // //               ]}
// // // //             >
// // // //               {note}
// // // //             </Text>

// // // //             <View style={{ marginTop: 6, marginBottom: 18 }}>
// // // //               <BottomBar
// // // //                 videoReward={question.videoReward}
// // // //                 skipCost={question.skipCost}
// // // //                 onHint={onHint}
// // // //                 onVideo={onVideo}
// // // //                 onSkip={onSkip}
// // // //               />
// // // //             </View>
// // // //           </ScrollView>
// // // //         </KeyboardAvoidingView>
// // // //       </SafeAreaView>
// // // //     </View>
// // // //   );
// // // // }

// // // // const styles = StyleSheet.create({
// // // //   root: { flex: 1, backgroundColor: '#8FD0FA' },
// // // //   center: { alignItems: 'center', justifyContent: 'center' },
// // // //   scroll: { flexGrow: 1, paddingBottom: 10 },
// // // //   topRow: {
// // // //     flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
// // // //     paddingHorizontal: 12, paddingTop: 8,
// // // //   },
// // // //   topLeft: { flexDirection: 'row', gap: 8 },
// // // //   roundBtn: {
// // // //     width: 44, height: 44, borderRadius: 22, backgroundColor: '#FFC21A',
// // // //     borderWidth: 3, borderColor: '#D99A00', alignItems: 'center', justifyContent: 'center',
// // // //   },
// // // //   roundIcon: { fontSize: 20 },
// // // //   scene: { alignItems: 'center', marginVertical: 12 },
// // // //   note: { textAlign: 'center', fontSize: 17, fontWeight: '800', height: 24, marginTop: 6 },
// // // // });
// // // // src/screens/braintwist/Btlevel34screen.tsx
// // // import React, { useCallback, useEffect, useState } from 'react';
// // // import {
// // //   View, Text, StyleSheet, TouchableOpacity, ActivityIndicator,
// // //   Alert, SafeAreaView, ScrollView, KeyboardAvoidingView, Platform,
// // // } from 'react-native';
// // // import { Icon } from './Art';
// // // import { F, INK, Coin } from './BTShared';
// // // import { RiddleCard, FishingScene, AnswerRow } from './Btlevel34art';

// // // const NAVY = '#10245e';

// // // // the one and only hint for this level
// // // const HINT_TEXT = "Don't assume that the doctor must be a man.";

// // // // Level-1 theme background (colors sampled from the Level 1 screenshot)
// // // const Cloud = ({ style }: any) => (
// // //   <View style={[{ position: 'absolute', width: 80, height: 34 }, style]}>
// // //     <View style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 18, borderRadius: 9, backgroundColor: '#fff' }} />
// // //     <View style={{ position: 'absolute', bottom: 6, left: 10, width: 30, height: 24, borderRadius: 14, backgroundColor: '#fff' }} />
// // //     <View style={{ position: 'absolute', bottom: 6, left: 32, width: 34, height: 30, borderRadius: 17, backgroundColor: '#fff' }} />
// // //   </View>
// // // );

// // // const Flower = ({ style }: any) => (
// // //   <View style={[{ position: 'absolute', width: 26, height: 26, borderRadius: 13, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' }, style]}>
// // //     <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: '#ffd33d' }} />
// // //   </View>
// // // );

// // // const Blade = ({ style }: any) => (
// // //   <View style={[{ position: 'absolute', width: 8, height: 22, borderTopLeftRadius: 8, borderTopRightRadius: 8, backgroundColor: '#4fae35' }, style]} />
// // // );

// // // // cream radish-creature with green leaves (left, in front of the fence)
// // // const Sprout = ({ style }: any) => (
// // //   <View style={[{ position: 'absolute', width: 74, height: 110 }, style]}>
// // //     <View style={{ position: 'absolute', top: 0, left: 6, width: 26, height: 80, borderRadius: 16, backgroundColor: '#81d24c', transform: [{ rotate: '-14deg' }] }} />
// // //     <View style={{ position: 'absolute', top: 10, left: 26, width: 28, height: 76, borderRadius: 16, backgroundColor: '#6fc842' }} />
// // //     <View style={{ position: 'absolute', top: 4, right: 0, width: 24, height: 70, borderRadius: 16, backgroundColor: '#58b132', transform: [{ rotate: '14deg' }] }} />
// // //     <View style={{ position: 'absolute', bottom: 0, left: -20, width: 80, height: 40, borderRadius: 20, backgroundColor: '#f7ede0', alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 14 }}>
// // //       <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: '#f6a3a8' }} />
// // //       <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: '#f6a3a8' }} />
// // //     </View>
// // //   </View>
// // // );

// // // const Book = ({ c, h, w = 14 }: any) => (
// // //   <View style={{ width: w, height: h, backgroundColor: c, marginRight: 2, borderTopLeftRadius: 2, borderTopRightRadius: 2 }} />
// // // );

// // // const Meadow = () => (
// // //   <View style={StyleSheet.absoluteFill} pointerEvents="none">
// // //     <View style={{ flex: 1, backgroundColor: '#65bff3' }} />

// // //     {/* top bushes */}
// // //     <View style={{ position: 'absolute', top: -130, left: -70, width: 270, height: 190, borderRadius: 135, backgroundColor: '#58b940' }} />
// // //     <View style={{ position: 'absolute', top: -120, left: -20, width: 170, height: 150, borderRadius: 85, backgroundColor: '#6fcb4c' }} />
// // //     <View style={{ position: 'absolute', top: -140, right: -70, width: 290, height: 200, borderRadius: 145, backgroundColor: '#6fcb4c' }} />
// // //     <View style={{ position: 'absolute', top: -120, right: 10, width: 190, height: 160, borderRadius: 95, backgroundColor: '#58b940' }} />

// // //     {/* clouds */}
// // //     <Cloud style={{ top: 104, right: 40 }} />
// // //     <Cloud style={{ top: 462, left: 4, width: 70 }} />
// // //     <Cloud style={{ top: 424, right: 84, width: 66 }} />

// // //     {/* hills */}
// // //     <View style={{ position: 'absolute', bottom: 170, left: -170, width: 560, height: 560, borderRadius: 280, backgroundColor: '#93dc5a' }} />
// // //     <View style={{ position: 'absolute', bottom: 150, right: -200, width: 520, height: 520, borderRadius: 260, backgroundColor: '#8bd653' }} />
// // //     <View style={{ position: 'absolute', bottom: -250, left: -140, width: 760, height: 440, borderRadius: 380, backgroundColor: '#7fd146' }} />

// // //     {/* picket fence */}
// // //     <View style={{ position: 'absolute', left: 0, right: 0, bottom: 190, height: 74 }}>
// // //       <View style={{ position: 'absolute', top: 24, left: 0, right: 0, height: 10, backgroundColor: '#f0b45a', borderTopWidth: 2, borderBottomWidth: 2, borderColor: '#d9953f' }} />
// // //       <View style={{ position: 'absolute', top: 50, left: 0, right: 0, height: 10, backgroundColor: '#f0b45a', borderTopWidth: 2, borderBottomWidth: 2, borderColor: '#d9953f' }} />
// // //       <View style={{ flexDirection: 'row', justifyContent: 'space-around' }}>
// // //         {Array.from({ length: 9 }).map((_, i) => (
// // //           <View key={i} style={{ width: 28, height: 74, backgroundColor: '#f0b45a', borderTopLeftRadius: 14, borderTopRightRadius: 14, borderWidth: 2, borderColor: '#d9953f' }} />
// // //         ))}
// // //       </View>
// // //     </View>

// // //     {/* bookshelf with potted plant (right) */}
// // //     <View style={{ position: 'absolute', right: 6, top: 262, width: 54, height: 56, alignItems: 'center' }}>
// // //       <View style={{ position: 'absolute', top: 0, left: 4, width: 18, height: 40, borderRadius: 10, backgroundColor: '#58b132', transform: [{ rotate: '-14deg' }] }} />
// // //       <View style={{ position: 'absolute', top: -14, left: 18, width: 20, height: 52, borderRadius: 10, backgroundColor: '#6fc842' }} />
// // //       <View style={{ position: 'absolute', top: 2, right: 2, width: 18, height: 40, borderRadius: 10, backgroundColor: '#81d24c', transform: [{ rotate: '14deg' }] }} />
// // //       <View style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 26, borderRadius: 4, backgroundColor: '#e58a3e' }} />
// // //     </View>
// // //     <View style={{ position: 'absolute', right: 0, top: 314, width: 68, height: 290, backgroundColor: '#d58a33', borderLeftWidth: 4, borderColor: '#e8a24a' }}>
// // //       <View style={{ position: 'absolute', top: 0, left: -4, right: 0, height: 14, backgroundColor: '#f2b862' }} />
// // //       <View style={{ position: 'absolute', top: 87, left: -4, right: 0, height: 12, backgroundColor: '#f2b862' }} />
// // //       <View style={{ position: 'absolute', top: 173, left: -4, right: 0, height: 12, backgroundColor: '#f2b862' }} />
// // //       <View style={{ position: 'absolute', top: 260, left: -4, right: 0, height: 14, backgroundColor: '#f2b862' }} />
// // //       <View style={{ position: 'absolute', top: 34, left: 6, flexDirection: 'row', alignItems: 'flex-end' }}>
// // //         <Book c="#2aa3a3" h={52} /><Book c="#f06fa8" h={58} /><Book c="#8a5cf0" h={50} />
// // //       </View>
// // //       <View style={{ position: 'absolute', top: 120, left: 6, flexDirection: 'row', alignItems: 'flex-end' }}>
// // //         <Book c="#e84a4a" h={50} /><Book c="#3a7bd5" h={44} w={12} /><Book c="#4fae35" h={56} w={18} />
// // //       </View>
// // //       <View style={{ position: 'absolute', top: 206, left: 6, flexDirection: 'row', alignItems: 'flex-end' }}>
// // //         <Book c="#ffd23f" h={46} /><Book c="#3a7bd5" h={58} w={18} /><Book c="#f08a3a" h={40} />
// // //       </View>
// // //     </View>

// // //     {/* sprout creature */}
// // //     <Sprout style={{ bottom: 175, left: 6 }} />

// // //     {/* stones, flowers & grass */}
// // //     <View style={{ position: 'absolute', bottom: -14, right: -26, width: 110, height: 46, borderRadius: 23, backgroundColor: '#b4b4b4' }} />
// // //     <View style={{ position: 'absolute', bottom: -18, left: -30, width: 100, height: 44, borderRadius: 22, backgroundColor: '#a8a8a8' }} />
// // //     <Flower style={{ bottom: 188, right: 24 }} />
// // //     <Flower style={{ bottom: 14, left: 70 }} />
// // //     <Flower style={{ bottom: 8, right: 92 }} />
// // //     <Blade style={{ bottom: 140, left: 120 }} />
// // //     <Blade style={{ bottom: 140, left: 132, height: 16 }} />
// // //     <Blade style={{ bottom: 150, right: 130 }} />
// // //     <Blade style={{ bottom: 12, left: 250 }} />
// // //     <Blade style={{ bottom: 12, left: 262, height: 16 }} />
// // //   </View>
// // // );


// // // /* ===================== API (inline) ===================== */
// // // // web na localhost; phone na PC IP (http://192.168.x.x:4000); Android emulator na http://10.0.2.2:4000
// // // const HOST = 'http://localhost:4000';
// // // const API_BASE = `${HOST}/api/braintwist/level34`;

// // // interface Level34Question {
// // //   text: string;
// // //   hintCost: number;
// // //   skipCost: number;
// // //   videoReward: number;
// // //   reward: number;
// // // }

// // // async function request<T>(path: string, options?: RequestInit): Promise<T> {
// // //   const res = await fetch(`${API_BASE}${path}`, {
// // //     headers: { 'Content-Type': 'application/json' },
// // //     ...options,
// // //   });
// // //   return (await res.json()) as T;
// // // }

// // // const post = <T,>(path: string, body: object) =>
// // //   request<T>(path, { method: 'POST', body: JSON.stringify(body) });

// // // const level34Api = {
// // //   getLevel: (playerId: number) =>
// // //     request<{ success: boolean; question: Level34Question; hints: number }>(
// // //       `/start?playerId=${playerId}`
// // //     ),
// // //   submitAnswer: (playerId: number, answer: string) =>
// // //     post<{ success: boolean; correct: boolean; reward: number; attempts: number; hints: number }>(
// // //       '/answer',
// // //       { playerId, answer }
// // //     ),
// // //   useHint: (playerId: number) =>
// // //     post<{ success: boolean; hints: number; hint?: { text?: string }; error?: string }>(
// // //       '/hint',
// // //       { playerId }
// // //     ),
// // //   skip: (playerId: number) =>
// // //     post<{ success: boolean; hints: number; attempts?: number; error?: string }>('/skip', {
// // //       playerId,
// // //     }),
// // //   videoReward: (playerId: number) =>
// // //     post<{ success: boolean; hints: number }>('/reward', { playerId }),
// // // };

// // // /* ===================== SCREEN ===================== */
// // // type Props = {
// // //   playerId: number;
// // //   hints?: number;
// // //   setHints?: (n: number) => void;
// // //   onExit?: () => void;
// // //   onComplete?: (r: any) => void;
// // // };

// // // export default function Btlevel34screen({
// // //   playerId,
// // //   hints: hintsProp,
// // //   setHints,
// // //   onExit,
// // //   onComplete,
// // // }: Props) {
// // //   const [loading, setLoading] = useState(true);
// // //   const [question, setQuestion] = useState<Level34Question | null>(null);
// // //   const [localHints, setLocalHints] = useState(0);
// // //   const [answer, setAnswer] = useState('');
// // //   const [status, setStatus] = useState<'idle' | 'wrong' | 'correct'>('idle');
// // //   const [note, setNote] = useState('');
// // //   const [busy, setBusy] = useState(false);
// // //   const [done, setDone] = useState(false);
// // //   const [hintOpen, setHintOpen] = useState(false);

// // //   const hints = typeof hintsProp === 'number' ? hintsProp : localHints;
// // //   const updateHints = (n: number) => {
// // //     setLocalHints(n);
// // //     setHints?.(n);
// // //   };

// // //   const load = useCallback(async () => {
// // //     try {
// // //       const data = await level34Api.getLevel(playerId);
// // //       if (data.success) {
// // //         setQuestion(data.question);
// // //         updateHints(data.hints);
// // //       } else {
// // //         Alert.alert('Error', 'Level load aagala');
// // //       }
// // //     } catch {
// // //       Alert.alert('Network error', 'Server connect aagala');
// // //     } finally {
// // //       setLoading(false);
// // //     }
// // //     // eslint-disable-next-line react-hooks/exhaustive-deps
// // //   }, [playerId]);

// // //   useEffect(() => {
// // //     load();
// // //   }, [load]);

// // //   const onSubmit = async () => {
// // //     const text = answer.trim();
// // //     if (busy || done || !text) return;
// // //     setBusy(true);
// // //     try {
// // //       const res = await level34Api.submitAnswer(playerId, text);
// // //       updateHints(res.hints);
// // //       if (res.correct) {
// // //         setDone(true);
// // //         setStatus('correct');
// // //         setNote('Correct!');
// // //         setTimeout(() => {
// // //           onComplete?.({
// // //             attempts: Math.max(1, Number(res.attempts) || 1),
// // //             skipped: false,
// // //             correct: true,
// // //           });
// // //         }, 900);
// // //       } else {
// // //         setStatus('wrong');
// // //         setNote('Not quite. Try again!');
// // //         setTimeout(() => {
// // //           setStatus('idle');
// // //           setNote('');
// // //         }, 1200);
// // //       }
// // //     } catch {
// // //       Alert.alert('Network error', 'Try again');
// // //     } finally {
// // //       setBusy(false);
// // //     }
// // //   };

// // //   const onHint = async () => {
// // //     if (busy || done || !question) return;
// // //     setBusy(true);
// // //     try {
// // //       const res = await level34Api.useHint(playerId);
// // //       updateHints(res.hints);
// // //       if (!res.success) {
// // //         Alert.alert('Hint', res.error || 'Not enough hints');
// // //         return;
// // //       }
// // //       setHintOpen(true); // the popup always shows HINT_TEXT
// // //     } catch {
// // //       Alert.alert('Network error', 'Try again');
// // //     } finally {
// // //       setBusy(false);
// // //     }
// // //   };

// // //   const onVideo = async () => {
// // //     if (busy || done) return;
// // //     // TODO: rewarded video ad SDK inga call pannunga, ad mudinjadhum keela API
// // //     setBusy(true);
// // //     try {
// // //       const res = await level34Api.videoReward(playerId);
// // //       if (res.success) updateHints(res.hints);
// // //     } catch {
// // //       Alert.alert('Network error', 'Try again');
// // //     } finally {
// // //       setBusy(false);
// // //     }
// // //   };

// // //   const doSkip = async () => {
// // //     setBusy(true);
// // //     try {
// // //       const res = await level34Api.skip(playerId);
// // //       updateHints(res.hints);
// // //       if (res.success) {
// // //         setDone(true);
// // //         onComplete?.({ attempts: Math.max(1, Number(res.attempts) || 1), skipped: true });
// // //       } else {
// // //         Alert.alert('Skip', res.error || 'Not enough hints');
// // //       }
// // //     } catch {
// // //       Alert.alert('Network error', 'Try again');
// // //     } finally {
// // //       setBusy(false);
// // //     }
// // //   };

// // //   const onSkip = () => {
// // //     if (busy || done || !question) return;
// // //     if (hints < question.skipCost) {
// // //       Alert.alert('Skip', `Need ${question.skipCost} hints. You have ${hints}.`);
// // //       return;
// // //     }
// // //     Alert.alert('Skip level?', `${question.skipCost} hints cost aagum`, [
// // //       { text: 'Cancel', style: 'cancel' },
// // //       { text: 'Skip', onPress: doSkip },
// // //     ]);
// // //   };

// // //   if (loading || !question) {
// // //     return (
// // //       <View style={[styles.root, styles.center]}>
// // //         <Meadow />
// // //         <ActivityIndicator size="large" color="#F28C28" />
// // //       </View>
// // //     );
// // //   }

// // //   return (
// // //     <View style={styles.root}>
// // //       <Meadow />
// // //       <SafeAreaView style={{ flex: 1 }}>
// // //         <KeyboardAvoidingView
// // //           style={{ flex: 1 }}
// // //           behavior={Platform.OS === 'ios' ? 'padding' : undefined}
// // //         >
// // //           <ScrollView
// // //             contentContainerStyle={styles.scroll}
// // //             keyboardShouldPersistTaps="handled"
// // //             showsVerticalScrollIndicator={false}
// // //           >
// // //             <View style={styles.topRow}>
// // //               <View style={styles.topLeft}>
// // //                 <TouchableOpacity style={styles.roundBtn} onPress={onExit}>
// // //                   <Icon n="home" s={18} />
// // //                 </TouchableOpacity>
// // //                 <View style={styles.roundBtn}>
// // //                   <Icon n="gear" s={18} />
// // //                 </View>
// // //               </View>

// // //               <View style={styles.signWrap}>
// // //                 <View style={[styles.chain, { left: 24 }]} />
// // //                 <View style={[styles.chain, { right: 24 }]} />
// // //                 <View style={styles.sign}>
// // //                   <Text style={styles.arrow}>{'<'}</Text>
// // //                   <Text style={styles.signt}>LEVEL 34</Text>
// // //                   <Text style={styles.arrow}>{'>'}</Text>
// // //                 </View>
// // //               </View>

// // //               <View style={styles.bpill}>
// // //                 <Text style={styles.bpt}>{hints}</Text>
// // //                 <View style={{ position: 'absolute', right: -12, top: -10 }}>
// // //                   <Icon n="bulb" s={32} />
// // //                 </View>
// // //               </View>
// // //             </View>

// // //             <View style={{ marginTop: 22 }}>
// // //               <RiddleCard text={question.text} />
// // //             </View>

// // //             <View style={styles.scene}>
// // //               <FishingScene width={320} />
// // //             </View>

// // //             <AnswerRow
// // //               value={answer}
// // //               onChange={setAnswer}
// // //               onSubmit={onSubmit}
// // //               disabled={busy || done}
// // //               status={status}
// // //             />
// // //             <Text
// // //               style={[
// // //                 styles.note,
// // //                 { color: status === 'correct' ? '#1f8a3a' : '#c0392b' },
// // //               ]}
// // //             >
// // //               {note}
// // //             </Text>

// // //             {/* bottom wooden panel: search / video / skip */}
// // //             <View style={styles.panel}>
// // //               <View style={[styles.bolt, { top: 6, left: 8 }]} />
// // //               <View style={[styles.bolt, { top: 6, right: 8 }]} />
// // //               <View style={[styles.bolt, { bottom: 6, left: 8 }]} />
// // //               <View style={[styles.bolt, { bottom: 6, right: 8 }]} />

// // //               <View style={styles.btnCol}>
// // //                 <TouchableOpacity style={styles.ringCream} activeOpacity={0.85} onPress={onHint}>
// // //                   <View style={styles.circleGreen}>
// // //                     <Icon n="search" s={30} />
// // //                   </View>
// // //                 </TouchableOpacity>
// // //                 <View style={styles.badge}>
// // //                   <Icon n="bulb" s={13} />
// // //                   <Text style={styles.badgeT}>{question.hintCost > 0 ? question.hintCost : 'FREE'}</Text>
// // //                 </View>
// // //               </View>

// // //               <View style={styles.btnCol}>
// // //                 <TouchableOpacity style={styles.ringCream} activeOpacity={0.85} onPress={onVideo}>
// // //                   <Icon n="film" s={36} />
// // //                 </TouchableOpacity>
// // //                 <View style={styles.badge}>
// // //                   <Coin s={12} />
// // //                   <Text style={styles.badgeT}>+{question.videoReward}</Text>
// // //                 </View>
// // //               </View>

// // //               <View style={styles.btnCol}>
// // //                 <TouchableOpacity style={styles.ringCream} activeOpacity={0.85} onPress={onSkip}>
// // //                   <View style={styles.circleRed}>
// // //                     <Icon n="play" s={28} />
// // //                   </View>
// // //                 </TouchableOpacity>
// // //                 <View style={styles.badge}>
// // //                   <Icon n="bulb" s={13} />
// // //                   <Text style={styles.badgeT}>{question.skipCost}</Text>
// // //                 </View>
// // //               </View>
// // //             </View>
// // //           </ScrollView>
// // //         </KeyboardAvoidingView>
// // //       </SafeAreaView>

// // //       {hintOpen && (
// // //         <View style={styles.overlay}>
// // //           <View style={styles.clueCard}>
// // //             <TouchableOpacity style={styles.closeBtn} activeOpacity={0.85} onPress={() => setHintOpen(false)}>
// // //               <Text style={styles.closeT}>✕</Text>
// // //             </TouchableOpacity>
// // //             <Text style={styles.clueTitle}>HINTS</Text>
// // //             <View style={styles.clueRow}>
// // //               <View style={styles.clueNum}>
// // //                 <Text style={styles.clueNumT}>1</Text>
// // //               </View>
// // //               <View style={{ flex: 1 }}>
// // //                 <Text style={styles.clueHead}>Hint 1</Text>
// // //                 <Text style={styles.clueBody}>{HINT_TEXT}</Text>
// // //               </View>
// // //             </View>
// // //           </View>
// // //         </View>
// // //       )}
// // //     </View>
// // //   );
// // // }

// // // const styles = StyleSheet.create({
// // //   root: { flex: 1, backgroundColor: '#65bff3', overflow: 'hidden' },
// // //   center: { alignItems: 'center', justifyContent: 'center' },
// // //   scroll: { flexGrow: 1, paddingBottom: 10 },
// // //   topRow: {
// // //     flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between',
// // //     paddingHorizontal: 10, paddingTop: 14,
// // //   },
// // //   topLeft: { flexDirection: 'row', gap: 6, marginTop: 8, minWidth: 80 },
// // //   roundBtn: {
// // //     width: 32, height: 32, borderRadius: 16, backgroundColor: '#fbc02d',
// // //     borderWidth: 2, borderColor: '#c98a10', alignItems: 'center', justifyContent: 'center',
// // //   },

// // //   signWrap: { alignItems: 'center', paddingTop: 16 },
// // //   chain: { position: 'absolute', top: -2, width: 3, height: 20, borderRadius: 2, backgroundColor: '#8a8a8a' },
// // //   sign: {
// // //     flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: '#bd6b29',
// // //     borderWidth: 3, borderColor: '#a85a1f', borderRadius: 8, paddingHorizontal: 14, paddingVertical: 6,
// // //     elevation: 6, shadowColor: '#000', shadowOpacity: 0.25, shadowRadius: 4, shadowOffset: { width: 0, height: 3 },
// // //   },
// // //   signt: { fontFamily: F, fontSize: 22, fontWeight: 'bold', color: '#fff' },
// // //   arrow: { fontFamily: F, fontSize: 20, fontWeight: '900', color: '#ffc83d' },

// // //   bpill: {
// // //     backgroundColor: '#faf0e2', borderRadius: 16, height: 30, minWidth: 58, paddingLeft: 12, paddingRight: 18,
// // //     justifyContent: 'center', borderWidth: 2, borderColor: '#e8dcc8', marginTop: 12, marginRight: 12,
// // //   },
// // //   bpt: { fontFamily: F, fontSize: 18, fontWeight: 'bold', color: INK },

// // //   scene: { alignItems: 'center', marginVertical: 12 },
// // //   note: { textAlign: 'center', fontSize: 17, fontWeight: '800', height: 24, marginTop: 6 },

// // //   // wooden bottom panel
// // //   panel: {
// // //     marginHorizontal: 16, marginTop: 6, marginBottom: 18, height: 112, borderRadius: 34, backgroundColor: '#eaa24f',
// // //     borderWidth: 6, borderColor: '#c97b2e', flexDirection: 'row', alignItems: 'flex-start',
// // //     justifyContent: 'space-around', paddingTop: 8,
// // //   },
// // //   bolt: { position: 'absolute', width: 10, height: 10, borderRadius: 5, backgroundColor: '#8a4b14' },
// // //   btnCol: { alignItems: 'center' },
// // //   ringCream: { width: 62, height: 62, borderRadius: 31, backgroundColor: '#fbf3e3', alignItems: 'center', justifyContent: 'center' },
// // //   circleGreen: { width: 52, height: 52, borderRadius: 26, backgroundColor: '#a4e02a', alignItems: 'center', justifyContent: 'center' },
// // //   circleRed: { width: 50, height: 50, borderRadius: 25, backgroundColor: '#ee4558', alignItems: 'center', justifyContent: 'center' },
// // //   badge: {
// // //     flexDirection: 'row', alignItems: 'center', gap: 3, marginTop: 4, paddingHorizontal: 10, height: 22,
// // //     borderRadius: 11, backgroundColor: '#6b4423',
// // //   },
// // //   badgeT: { fontFamily: F, fontSize: 13, fontWeight: '900', color: '#fff' },

// // //   // HINTS popup
// // //   overlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.45)', alignItems: 'center', justifyContent: 'center', zIndex: 100, elevation: 50 },
// // //   clueCard: { width: '86%', maxWidth: 360, backgroundColor: '#f9efdf', borderColor: '#e8912e', borderWidth: 6, borderRadius: 28, paddingHorizontal: 18, paddingTop: 18, paddingBottom: 10 },
// // //   clueTitle: { fontFamily: F, fontSize: 28, fontWeight: '900', color: NAVY, textAlign: 'center', marginBottom: 14 },
// // //   closeBtn: { position: 'absolute', top: -4, right: -4, width: 38, height: 38, borderRadius: 19, backgroundColor: '#ffe27a', borderWidth: 3, borderColor: '#e8912e', alignItems: 'center', justifyContent: 'center', zIndex: 2 },
// // //   closeT: { fontSize: 18, fontWeight: '900', color: '#ee4558' },
// // //   clueRow: { flexDirection: 'row', alignItems: 'center', gap: 14, borderRadius: 22, borderWidth: 2.5, paddingVertical: 14, paddingHorizontal: 14, marginBottom: 12, backgroundColor: '#fff', borderColor: '#3ec45a' },
// // //   clueNum: { width: 52, height: 52, borderRadius: 26, backgroundColor: '#c0702b', alignItems: 'center', justifyContent: 'center' },
// // //   clueNumT: { fontFamily: F, fontSize: 28, fontWeight: '900', color: '#fff' },
// // //   clueHead: { fontFamily: F, fontSize: 20, fontWeight: '900', color: '#c0702b' },
// // //   clueBody: { fontFamily: F, fontSize: 16, fontStyle: 'italic', color: NAVY, marginTop: 2 },
// // // });
// // // src/screens/braintwist/Btlevel34screen.tsx
// // import React, { useCallback, useEffect, useState } from 'react';
// // import {
// //   View, Text, StyleSheet, TouchableOpacity, ActivityIndicator,
// //   Alert, SafeAreaView, ScrollView, KeyboardAvoidingView, Platform, useWindowDimensions,
// // } from 'react-native';
// // import { Icon } from './Art';
// // import { F, INK, Coin } from './BTShared';
// // import { RiddleCard, FishingScene, AnswerRow } from './Btlevel34art';

// // const NAVY = '#10245e';

// // // the one and only hint for this level
// // const HINT_TEXT = "Don't assume that the doctor must be a man.";

// // // Level-1 theme background (colors sampled from the Level 1 screenshot)
// // const Cloud = ({ style }: any) => (
// //   <View style={[{ position: 'absolute', width: 80, height: 34 }, style]}>
// //     <View style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 18, borderRadius: 9, backgroundColor: '#fff' }} />
// //     <View style={{ position: 'absolute', bottom: 6, left: 10, width: 30, height: 24, borderRadius: 14, backgroundColor: '#fff' }} />
// //     <View style={{ position: 'absolute', bottom: 6, left: 32, width: 34, height: 30, borderRadius: 17, backgroundColor: '#fff' }} />
// //   </View>
// // );

// // const Flower = ({ style }: any) => (
// //   <View style={[{ position: 'absolute', width: 26, height: 26, borderRadius: 13, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' }, style]}>
// //     <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: '#ffd33d' }} />
// //   </View>
// // );

// // const Blade = ({ style }: any) => (
// //   <View style={[{ position: 'absolute', width: 8, height: 22, borderTopLeftRadius: 8, borderTopRightRadius: 8, backgroundColor: '#4fae35' }, style]} />
// // );

// // // cream radish-creature with green leaves (left, in front of the fence)
// // const Sprout = ({ style }: any) => (
// //   <View style={[{ position: 'absolute', width: 74, height: 110 }, style]}>
// //     <View style={{ position: 'absolute', top: 0, left: 6, width: 26, height: 80, borderRadius: 16, backgroundColor: '#81d24c', transform: [{ rotate: '-14deg' }] }} />
// //     <View style={{ position: 'absolute', top: 10, left: 26, width: 28, height: 76, borderRadius: 16, backgroundColor: '#6fc842' }} />
// //     <View style={{ position: 'absolute', top: 4, right: 0, width: 24, height: 70, borderRadius: 16, backgroundColor: '#58b132', transform: [{ rotate: '14deg' }] }} />
// //     <View style={{ position: 'absolute', bottom: 0, left: -20, width: 80, height: 40, borderRadius: 20, backgroundColor: '#f7ede0', alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 14 }}>
// //       <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: '#f6a3a8' }} />
// //       <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: '#f6a3a8' }} />
// //     </View>
// //   </View>
// // );

// // const Book = ({ c, h, w = 14 }: any) => (
// //   <View style={{ width: w, height: h, backgroundColor: c, marginRight: 2, borderTopLeftRadius: 2, borderTopRightRadius: 2 }} />
// // );

// // const Meadow = () => (
// //   <View style={StyleSheet.absoluteFill} pointerEvents="none">
// //     <View style={{ flex: 1, backgroundColor: '#65bff3' }} />

// //     {/* top bushes */}
// //     <View style={{ position: 'absolute', top: -130, left: -70, width: 270, height: 190, borderRadius: 135, backgroundColor: '#58b940' }} />
// //     <View style={{ position: 'absolute', top: -120, left: -20, width: 170, height: 150, borderRadius: 85, backgroundColor: '#6fcb4c' }} />
// //     <View style={{ position: 'absolute', top: -140, right: -70, width: 290, height: 200, borderRadius: 145, backgroundColor: '#6fcb4c' }} />
// //     <View style={{ position: 'absolute', top: -120, right: 10, width: 190, height: 160, borderRadius: 95, backgroundColor: '#58b940' }} />

// //     {/* clouds */}
// //     <Cloud style={{ top: 104, right: 40 }} />
// //     <Cloud style={{ top: 462, left: 4, width: 70 }} />
// //     <Cloud style={{ top: 424, right: 84, width: 66 }} />

// //     {/* hills (large circles, only their top arc shows) */}
// //     <View style={{ position: 'absolute', bottom: -500, left: -100, width: 800, height: 800, borderRadius: 400, backgroundColor: '#93dc5a' }} />
// //     <View style={{ position: 'absolute', bottom: -340, left: -300, width: 600, height: 600, borderRadius: 300, backgroundColor: '#8bd653' }} />
// //     <View style={{ position: 'absolute', bottom: -985, left: -400, width: 1200, height: 1200, borderRadius: 600, backgroundColor: '#7fd146' }} />

// //     {/* picket fence */}
// //     <View style={{ position: 'absolute', left: 0, right: 0, bottom: 190, height: 74 }}>
// //       <View style={{ position: 'absolute', top: 24, left: 0, right: 0, height: 10, backgroundColor: '#f0b45a', borderTopWidth: 2, borderBottomWidth: 2, borderColor: '#d9953f' }} />
// //       <View style={{ position: 'absolute', top: 50, left: 0, right: 0, height: 10, backgroundColor: '#f0b45a', borderTopWidth: 2, borderBottomWidth: 2, borderColor: '#d9953f' }} />
// //       <View style={{ flexDirection: 'row', justifyContent: 'space-around' }}>
// //         {Array.from({ length: 9 }).map((_, i) => (
// //           <View key={i} style={{ width: 28, height: 74, backgroundColor: '#f0b45a', borderTopLeftRadius: 14, borderTopRightRadius: 14, borderWidth: 2, borderColor: '#d9953f' }} />
// //         ))}
// //       </View>
// //     </View>

// //     {/* bookshelf with potted plant (right) */}
// //     <View style={{ position: 'absolute', right: 6, top: 262, width: 54, height: 56, alignItems: 'center' }}>
// //       <View style={{ position: 'absolute', top: 0, left: 4, width: 18, height: 40, borderRadius: 10, backgroundColor: '#58b132', transform: [{ rotate: '-14deg' }] }} />
// //       <View style={{ position: 'absolute', top: -14, left: 18, width: 20, height: 52, borderRadius: 10, backgroundColor: '#6fc842' }} />
// //       <View style={{ position: 'absolute', top: 2, right: 2, width: 18, height: 40, borderRadius: 10, backgroundColor: '#81d24c', transform: [{ rotate: '14deg' }] }} />
// //       <View style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 26, borderRadius: 4, backgroundColor: '#e58a3e' }} />
// //     </View>
// //     <View style={{ position: 'absolute', right: 0, top: 314, width: 68, height: 290, backgroundColor: '#d58a33', borderLeftWidth: 4, borderColor: '#e8a24a' }}>
// //       <View style={{ position: 'absolute', top: 0, left: -4, right: 0, height: 14, backgroundColor: '#f2b862' }} />
// //       <View style={{ position: 'absolute', top: 87, left: -4, right: 0, height: 12, backgroundColor: '#f2b862' }} />
// //       <View style={{ position: 'absolute', top: 173, left: -4, right: 0, height: 12, backgroundColor: '#f2b862' }} />
// //       <View style={{ position: 'absolute', top: 260, left: -4, right: 0, height: 14, backgroundColor: '#f2b862' }} />
// //       <View style={{ position: 'absolute', top: 34, left: 6, flexDirection: 'row', alignItems: 'flex-end' }}>
// //         <Book c="#2aa3a3" h={52} /><Book c="#f06fa8" h={58} /><Book c="#8a5cf0" h={50} />
// //       </View>
// //       <View style={{ position: 'absolute', top: 120, left: 6, flexDirection: 'row', alignItems: 'flex-end' }}>
// //         <Book c="#e84a4a" h={50} /><Book c="#3a7bd5" h={44} w={12} /><Book c="#4fae35" h={56} w={18} />
// //       </View>
// //       <View style={{ position: 'absolute', top: 206, left: 6, flexDirection: 'row', alignItems: 'flex-end' }}>
// //         <Book c="#ffd23f" h={46} /><Book c="#3a7bd5" h={58} w={18} /><Book c="#f08a3a" h={40} />
// //       </View>
// //     </View>

// //     {/* sprout creature */}
// //     <Sprout style={{ bottom: 175, left: 6 }} />

// //     {/* stones, flowers & grass */}
// //     <View style={{ position: 'absolute', bottom: -14, right: -26, width: 110, height: 46, borderRadius: 23, backgroundColor: '#b4b4b4' }} />
// //     <View style={{ position: 'absolute', bottom: -18, left: -30, width: 100, height: 44, borderRadius: 22, backgroundColor: '#a8a8a8' }} />
// //     <Flower style={{ bottom: 188, right: 24 }} />
// //     <Flower style={{ bottom: 14, left: 70 }} />
// //     <Flower style={{ bottom: 8, right: 92 }} />
// //     <Blade style={{ bottom: 140, left: 120 }} />
// //     <Blade style={{ bottom: 140, left: 132, height: 16 }} />
// //     <Blade style={{ bottom: 150, right: 130 }} />
// //     <Blade style={{ bottom: 12, left: 250 }} />
// //     <Blade style={{ bottom: 12, left: 262, height: 16 }} />
// //   </View>
// // );


// // /* ===================== API (inline) ===================== */
// // // web na localhost; phone na PC IP (http://192.168.x.x:4000); Android emulator na http://10.0.2.2:4000
// // const HOST = 'http://localhost:4000';
// // const API_BASE = `${HOST}/api/braintwist/level34`;

// // interface Level34Question {
// //   text: string;
// //   hintCost: number;
// //   skipCost: number;
// //   videoReward: number;
// //   reward: number;
// // }

// // async function request<T>(path: string, options?: RequestInit): Promise<T> {
// //   const res = await fetch(`${API_BASE}${path}`, {
// //     headers: { 'Content-Type': 'application/json' },
// //     ...options,
// //   });
// //   return (await res.json()) as T;
// // }

// // const post = <T,>(path: string, body: object) =>
// //   request<T>(path, { method: 'POST', body: JSON.stringify(body) });

// // const level34Api = {
// //   getLevel: (playerId: number) =>
// //     request<{ success: boolean; question: Level34Question; hints: number }>(
// //       `/start?playerId=${playerId}`
// //     ),
// //   submitAnswer: (playerId: number, answer: string) =>
// //     post<{ success: boolean; correct: boolean; reward: number; attempts: number; hints: number }>(
// //       '/answer',
// //       { playerId, answer }
// //     ),
// //   useHint: (playerId: number) =>
// //     post<{ success: boolean; hints: number; hint?: { text?: string }; error?: string }>(
// //       '/hint',
// //       { playerId }
// //     ),
// //   skip: (playerId: number) =>
// //     post<{ success: boolean; hints: number; attempts?: number; error?: string }>('/skip', {
// //       playerId,
// //     }),
// //   videoReward: (playerId: number) =>
// //     post<{ success: boolean; hints: number }>('/reward', { playerId }),
// // };

// // /* ===================== SCREEN ===================== */
// // type Props = {
// //   playerId: number;
// //   hints?: number;
// //   setHints?: (n: number) => void;
// //   onExit?: () => void;
// //   onComplete?: (r: any) => void;
// // };

// // export default function Btlevel34screen({
// //   playerId,
// //   hints: hintsProp,
// //   setHints,
// //   onExit,
// //   onComplete,
// // }: Props) {
// //   const { width: W } = useWindowDimensions();
// //   const sceneW = Math.min(300, W - 90);
// //   const [loading, setLoading] = useState(true);
// //   const [question, setQuestion] = useState<Level34Question | null>(null);
// //   const [localHints, setLocalHints] = useState(0);
// //   const [answer, setAnswer] = useState('');
// //   const [status, setStatus] = useState<'idle' | 'wrong' | 'correct'>('idle');
// //   const [note, setNote] = useState('');
// //   const [busy, setBusy] = useState(false);
// //   const [done, setDone] = useState(false);
// //   const [hintOpen, setHintOpen] = useState(false);

// //   const hints = typeof hintsProp === 'number' ? hintsProp : localHints;
// //   const updateHints = (n: number) => {
// //     setLocalHints(n);
// //     setHints?.(n);
// //   };

// //   const load = useCallback(async () => {
// //     try {
// //       const data = await level34Api.getLevel(playerId);
// //       if (data.success) {
// //         setQuestion(data.question);
// //         updateHints(data.hints);
// //       } else {
// //         Alert.alert('Error', 'Level load aagala');
// //       }
// //     } catch {
// //       Alert.alert('Network error', 'Server connect aagala');
// //     } finally {
// //       setLoading(false);
// //     }
// //     // eslint-disable-next-line react-hooks/exhaustive-deps
// //   }, [playerId]);

// //   useEffect(() => {
// //     load();
// //   }, [load]);

// //   const onSubmit = async () => {
// //     const text = answer.trim();
// //     if (busy || done || !text) return;
// //     setBusy(true);
// //     try {
// //       const res = await level34Api.submitAnswer(playerId, text);
// //       updateHints(res.hints);
// //       if (res.correct) {
// //         setDone(true);
// //         setStatus('correct');
// //         setNote('Correct!');
// //         setTimeout(() => {
// //           onComplete?.({
// //             attempts: Math.max(1, Number(res.attempts) || 1),
// //             skipped: false,
// //             correct: true,
// //           });
// //         }, 900);
// //       } else {
// //         setStatus('wrong');
// //         setNote('Not quite. Try again!');
// //         setTimeout(() => {
// //           setStatus('idle');
// //           setNote('');
// //         }, 1200);
// //       }
// //     } catch {
// //       Alert.alert('Network error', 'Try again');
// //     } finally {
// //       setBusy(false);
// //     }
// //   };

// //   const onHint = async () => {
// //     if (busy || done || !question) return;
// //     setBusy(true);
// //     try {
// //       const res = await level34Api.useHint(playerId);
// //       updateHints(res.hints);
// //       if (!res.success) {
// //         Alert.alert('Hint', res.error || 'Not enough hints');
// //         return;
// //       }
// //       setHintOpen(true); // the popup always shows HINT_TEXT
// //     } catch {
// //       Alert.alert('Network error', 'Try again');
// //     } finally {
// //       setBusy(false);
// //     }
// //   };

// //   const onVideo = async () => {
// //     if (busy || done) return;
// //     // TODO: rewarded video ad SDK inga call pannunga, ad mudinjadhum keela API
// //     setBusy(true);
// //     try {
// //       const res = await level34Api.videoReward(playerId);
// //       if (res.success) updateHints(res.hints);
// //     } catch {
// //       Alert.alert('Network error', 'Try again');
// //     } finally {
// //       setBusy(false);
// //     }
// //   };

// //   const doSkip = async () => {
// //     setBusy(true);
// //     try {
// //       const res = await level34Api.skip(playerId);
// //       updateHints(res.hints);
// //       if (res.success) {
// //         setDone(true);
// //         onComplete?.({ attempts: Math.max(1, Number(res.attempts) || 1), skipped: true });
// //       } else {
// //         Alert.alert('Skip', res.error || 'Not enough hints');
// //       }
// //     } catch {
// //       Alert.alert('Network error', 'Try again');
// //     } finally {
// //       setBusy(false);
// //     }
// //   };

// //   const onSkip = () => {
// //     if (busy || done || !question) return;
// //     if (hints < question.skipCost) {
// //       Alert.alert('Skip', `Need ${question.skipCost} hints. You have ${hints}.`);
// //       return;
// //     }
// //     Alert.alert('Skip level?', `${question.skipCost} hints cost aagum`, [
// //       { text: 'Cancel', style: 'cancel' },
// //       { text: 'Skip', onPress: doSkip },
// //     ]);
// //   };

// //   if (loading || !question) {
// //     return (
// //       <View style={[styles.root, styles.center]}>
// //         <Meadow />
// //         <ActivityIndicator size="large" color="#F28C28" />
// //       </View>
// //     );
// //   }

// //   return (
// //     <View style={styles.root}>
// //       <Meadow />
// //       <SafeAreaView style={{ flex: 1 }}>
// //         <KeyboardAvoidingView
// //           style={{ flex: 1 }}
// //           behavior={Platform.OS === 'ios' ? 'padding' : undefined}
// //         >
// //           <ScrollView
// //             contentContainerStyle={styles.scroll}
// //             keyboardShouldPersistTaps="handled"
// //             showsVerticalScrollIndicator={false}
// //           >
// //             <View style={styles.topRow}>
// //               <View style={styles.topLeft}>
// //                 <TouchableOpacity style={styles.roundBtn} onPress={onExit}>
// //                   <Icon n="home" s={18} />
// //                 </TouchableOpacity>
// //                 <View style={styles.roundBtn}>
// //                   <Icon n="gear" s={18} />
// //                 </View>
// //               </View>

// //               <View style={styles.signWrap}>
// //                 <View style={[styles.chain, { left: 24 }]} />
// //                 <View style={[styles.chain, { right: 24 }]} />
// //                 <View style={styles.sign}>
// //                   <Text style={styles.arrow}>{'<'}</Text>
// //                   <Text style={styles.signt}>LEVEL 34</Text>
// //                   <Text style={styles.arrow}>{'>'}</Text>
// //                 </View>
// //               </View>

// //               <View style={styles.bpill}>
// //                 <Text style={styles.bpt}>{hints}</Text>
// //                 <View style={{ position: 'absolute', right: -12, top: -10 }}>
// //                   <Icon n="bulb" s={32} />
// //                 </View>
// //               </View>
// //             </View>

// //             <View style={{ marginTop: 22 }}>
// //               <RiddleCard text={question.text} />
// //             </View>

// //             <View style={styles.scene}>
// //               <FishingScene width={sceneW} />
// //             </View>

// //             <AnswerRow
// //               value={answer}
// //               onChange={setAnswer}
// //               onSubmit={onSubmit}
// //               disabled={busy || done}
// //               status={status}
// //             />
// //             <Text
// //               style={[
// //                 styles.note,
// //                 { color: status === 'correct' ? '#1f8a3a' : '#c0392b' },
// //               ]}
// //             >
// //               {note}
// //             </Text>

// //           </ScrollView>
// //         </KeyboardAvoidingView>
// //       </SafeAreaView>

// //             {/* bottom wooden panel: search / video / skip */}
// //             <View style={styles.panel}>
// //               <View style={[styles.bolt, { top: 6, left: 8 }]} />
// //               <View style={[styles.bolt, { top: 6, right: 8 }]} />
// //               <View style={[styles.bolt, { bottom: 6, left: 8 }]} />
// //               <View style={[styles.bolt, { bottom: 6, right: 8 }]} />

// //               <View style={styles.btnCol}>
// //                 <TouchableOpacity style={styles.ringCream} activeOpacity={0.85} onPress={onHint}>
// //                   <View style={styles.circleGreen}>
// //                     <Icon n="search" s={30} />
// //                   </View>
// //                 </TouchableOpacity>
// //                 <View style={styles.badge}>
// //                   <Icon n="bulb" s={13} />
// //                   <Text style={styles.badgeT}>{question.hintCost > 0 ? question.hintCost : 'FREE'}</Text>
// //                 </View>
// //               </View>

// //               <View style={styles.btnCol}>
// //                 <TouchableOpacity style={styles.ringCream} activeOpacity={0.85} onPress={onVideo}>
// //                   <Icon n="film" s={36} />
// //                 </TouchableOpacity>
// //                 <View style={styles.badge}>
// //                   <Coin s={12} />
// //                   <Text style={styles.badgeT}>+{question.videoReward}</Text>
// //                 </View>
// //               </View>

// //               <View style={styles.btnCol}>
// //                 <TouchableOpacity style={styles.ringCream} activeOpacity={0.85} onPress={onSkip}>
// //                   <View style={styles.circleRed}>
// //                     <Icon n="play" s={28} />
// //                   </View>
// //                 </TouchableOpacity>
// //                 <View style={styles.badge}>
// //                   <Icon n="bulb" s={13} />
// //                   <Text style={styles.badgeT}>{question.skipCost}</Text>
// //                 </View>
// //               </View>
// //             </View>

// //       {hintOpen && (
// //         <View style={styles.overlay}>
// //           <View style={styles.clueCard}>
// //             <TouchableOpacity style={styles.closeBtn} activeOpacity={0.85} onPress={() => setHintOpen(false)}>
// //               <Text style={styles.closeT}>✕</Text>
// //             </TouchableOpacity>
// //             <Text style={styles.clueTitle}>HINTS</Text>
// //             <View style={styles.clueRow}>
// //               <View style={styles.clueNum}>
// //                 <Text style={styles.clueNumT}>1</Text>
// //               </View>
// //               <View style={{ flex: 1 }}>
// //                 <Text style={styles.clueHead}>Hint 1</Text>
// //                 <Text style={styles.clueBody}>{HINT_TEXT}</Text>
// //               </View>
// //             </View>
// //           </View>
// //         </View>
// //       )}
// //     </View>
// //   );
// // }

// // const styles = StyleSheet.create({
// //   root: { flex: 1, backgroundColor: '#65bff3', overflow: 'hidden' },
// //   center: { alignItems: 'center', justifyContent: 'center' },
// //   scroll: { flexGrow: 1, paddingBottom: 150 },
// //   topRow: {
// //     flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between',
// //     paddingHorizontal: 10, paddingTop: 14,
// //   },
// //   topLeft: { flexDirection: 'row', gap: 6, marginTop: 8, minWidth: 80 },
// //   roundBtn: {
// //     width: 32, height: 32, borderRadius: 16, backgroundColor: '#fbc02d',
// //     borderWidth: 2, borderColor: '#c98a10', alignItems: 'center', justifyContent: 'center',
// //   },

// //   signWrap: { alignItems: 'center', paddingTop: 16 },
// //   chain: { position: 'absolute', top: -2, width: 3, height: 20, borderRadius: 2, backgroundColor: '#8a8a8a' },
// //   sign: {
// //     flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: '#bd6b29',
// //     borderWidth: 3, borderColor: '#a85a1f', borderRadius: 8, paddingHorizontal: 14, paddingVertical: 6,
// //     elevation: 6, shadowColor: '#000', shadowOpacity: 0.25, shadowRadius: 4, shadowOffset: { width: 0, height: 3 },
// //   },
// //   signt: { fontFamily: F, fontSize: 22, fontWeight: 'bold', color: '#fff' },
// //   arrow: { fontFamily: F, fontSize: 20, fontWeight: '900', color: '#ffc83d' },

// //   bpill: {
// //     backgroundColor: '#faf0e2', borderRadius: 16, height: 30, minWidth: 58, paddingLeft: 12, paddingRight: 18,
// //     justifyContent: 'center', borderWidth: 2, borderColor: '#e8dcc8', marginTop: 12, marginRight: 12,
// //   },
// //   bpt: { fontFamily: F, fontSize: 18, fontWeight: 'bold', color: INK },

// //   scene: { alignItems: 'center', marginVertical: 8 },
// //   note: { textAlign: 'center', fontSize: 17, fontWeight: '800', height: 24, marginTop: 6 },

// //   // wooden bottom panel
// //   panel: {
// //     position: 'absolute', left: 16, right: 16, bottom: 14, height: 112, borderRadius: 34, backgroundColor: '#eaa24f',
// //     borderWidth: 6, borderColor: '#c97b2e', flexDirection: 'row', alignItems: 'flex-start',
// //     justifyContent: 'space-around', paddingTop: 8,
// //   },
// //   bolt: { position: 'absolute', width: 10, height: 10, borderRadius: 5, backgroundColor: '#8a4b14' },
// //   btnCol: { alignItems: 'center' },
// //   ringCream: { width: 62, height: 62, borderRadius: 31, backgroundColor: '#fbf3e3', alignItems: 'center', justifyContent: 'center' },
// //   circleGreen: { width: 52, height: 52, borderRadius: 26, backgroundColor: '#a4e02a', alignItems: 'center', justifyContent: 'center' },
// //   circleRed: { width: 50, height: 50, borderRadius: 25, backgroundColor: '#ee4558', alignItems: 'center', justifyContent: 'center' },
// //   badge: {
// //     flexDirection: 'row', alignItems: 'center', gap: 3, marginTop: 4, paddingHorizontal: 10, height: 22,
// //     borderRadius: 11, backgroundColor: '#6b4423',
// //   },
// //   badgeT: { fontFamily: F, fontSize: 13, fontWeight: '900', color: '#fff' },

// //   // HINTS popup
// //   overlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.45)', alignItems: 'center', justifyContent: 'center', zIndex: 100, elevation: 50 },
// //   clueCard: { width: '86%', maxWidth: 360, backgroundColor: '#f9efdf', borderColor: '#e8912e', borderWidth: 6, borderRadius: 28, paddingHorizontal: 18, paddingTop: 18, paddingBottom: 10 },
// //   clueTitle: { fontFamily: F, fontSize: 28, fontWeight: '900', color: NAVY, textAlign: 'center', marginBottom: 14 },
// //   closeBtn: { position: 'absolute', top: -4, right: -4, width: 38, height: 38, borderRadius: 19, backgroundColor: '#ffe27a', borderWidth: 3, borderColor: '#e8912e', alignItems: 'center', justifyContent: 'center', zIndex: 2 },
// //   closeT: { fontSize: 18, fontWeight: '900', color: '#ee4558' },
// //   clueRow: { flexDirection: 'row', alignItems: 'center', gap: 14, borderRadius: 22, borderWidth: 2.5, paddingVertical: 14, paddingHorizontal: 14, marginBottom: 12, backgroundColor: '#fff', borderColor: '#3ec45a' },
// //   clueNum: { width: 52, height: 52, borderRadius: 26, backgroundColor: '#c0702b', alignItems: 'center', justifyContent: 'center' },
// //   clueNumT: { fontFamily: F, fontSize: 28, fontWeight: '900', color: '#fff' },
// //   clueHead: { fontFamily: F, fontSize: 20, fontWeight: '900', color: '#c0702b' },
// //   clueBody: { fontFamily: F, fontSize: 16, fontStyle: 'italic', color: NAVY, marginTop: 2 },
// // });
// import React, { useCallback, useEffect, useState } from 'react';
// import {
//   View, Text, StyleSheet, TouchableOpacity, ActivityIndicator,
//   Alert, SafeAreaView, ScrollView, KeyboardAvoidingView, Platform, useWindowDimensions,
// } from 'react-native';
// import { Icon } from './Art';
// import { F, INK, Coin } from './BTShared';
// import { RiddleCard, FishingScene, AnswerRow } from './Btlevel34art';

// const NAVY = '#10245e';

// // the one and only hint for this level
// const HINT_TEXT = "Don't assume that the doctor must be a man.";

// // Level-3 theme background (colors sampled from the Level 3 screenshot)
// const Cloud = ({ style }: any) => (
//   <View style={[{ position: 'absolute', width: 80, height: 34 }, style]}>
//     <View style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 18, borderRadius: 9, backgroundColor: '#fff' }} />
//     <View style={{ position: 'absolute', bottom: 6, left: 10, width: 30, height: 24, borderRadius: 14, backgroundColor: '#fff' }} />
//     <View style={{ position: 'absolute', bottom: 6, left: 32, width: 34, height: 30, borderRadius: 17, backgroundColor: '#fff' }} />
//   </View>
// );

// const Flower = ({ style }: any) => (
//   <View style={[{ position: 'absolute', width: 26, height: 26, borderRadius: 13, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' }, style]}>
//     <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: '#ffd33d' }} />
//   </View>
// );

// const Blade = ({ style }: any) => (
//   <View style={[{ position: 'absolute', width: 8, height: 22, borderTopLeftRadius: 8, borderTopRightRadius: 8, backgroundColor: '#4fae35' }, style]} />
// );

// // little cream radish-creature with green leaves (bottom-left, behind the fence)
// const Sprout = ({ style }: any) => (
//   <View style={[{ position: 'absolute', width: 64, height: 80 }, style]}>
//     <View style={{ position: 'absolute', top: 0, left: 8, width: 22, height: 48, borderRadius: 14, backgroundColor: '#8fd36a', transform: [{ rotate: '-18deg' }] }} />
//     <View style={{ position: 'absolute', top: -4, left: 22, width: 24, height: 52, borderRadius: 14, backgroundColor: '#7ccb55' }} />
//     <View style={{ position: 'absolute', top: 0, right: 6, width: 22, height: 48, borderRadius: 14, backgroundColor: '#8fd36a', transform: [{ rotate: '18deg' }] }} />
//     <View style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 38, borderRadius: 19, backgroundColor: '#fbf3e3', alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 12 }}>
//       <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: '#f6a3a8' }} />
//       <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: '#f6a3a8' }} />
//     </View>
//   </View>
// );

// const Meadow = () => (
//   <View style={StyleSheet.absoluteFill} pointerEvents="none">
//     <View style={{ flex: 1, backgroundColor: '#5cc0f5' }} />
//     {/* top bushes */}
//     <View style={{ position: 'absolute', top: -160, left: -90, width: 270, height: 230, borderRadius: 135, backgroundColor: '#5bbb43' }} />
//     <View style={{ position: 'absolute', top: -140, left: 20, width: 160, height: 170, borderRadius: 85, backgroundColor: '#66c64a' }} />
//     <View style={{ position: 'absolute', top: -160, right: -90, width: 300, height: 230, borderRadius: 150, backgroundColor: '#66c64a' }} />
//     <View style={{ position: 'absolute', top: -130, right: 40, width: 150, height: 150, borderRadius: 75, backgroundColor: '#5bbb43' }} />
//     {/* clouds */}
//     <Cloud style={{ top: 94, right: 14 }} />
//     <Cloud style={{ top: 452, left: -14, width: 74 }} />
//     {/* bookshelf on the right */}
//     <View style={{ position: 'absolute', right: 0, top: 300, width: 78, height: 260, backgroundColor: '#f4c27a', borderLeftWidth: 4, borderColor: '#e0a24f' }}>
//       <View style={{ position: 'absolute', top: 8, left: 14, width: 30, height: 60, backgroundColor: '#8a5cf0' }} />
//       <View style={{ position: 'absolute', top: 98, left: 4, width: 12, height: 56, backgroundColor: '#e84a4a' }} />
//       <View style={{ position: 'absolute', top: 106, left: 20, width: 12, height: 48, backgroundColor: '#3a7bd5' }} />
//       <View style={{ position: 'absolute', top: 170, left: 8, width: 14, height: 70, backgroundColor: '#ffd23f' }} />
//       <View style={{ position: 'absolute', top: 176, left: 28, width: 18, height: 64, backgroundColor: '#3a7bd5' }} />
//     </View>
//     {/* hills (big circles, only the top arc shows) */}
//     <View style={{ position: 'absolute', bottom: -500, left: -100, width: 800, height: 800, borderRadius: 400, backgroundColor: '#8bd653' }} />
//     <View style={{ position: 'absolute', bottom: -985, left: -400, width: 1200, height: 1200, borderRadius: 600, backgroundColor: '#6fcf3a' }} />
//     {/* fence */}
//     <View style={{ position: 'absolute', left: 0, right: 0, bottom: 180, height: 74 }}>
//       <View style={{ flexDirection: 'row', justifyContent: 'space-around' }}>
//         {Array.from({ length: 9 }).map((_, i) => (
//           <View key={i} style={{ width: 30, height: 74, backgroundColor: '#efbc73', borderTopLeftRadius: 15, borderTopRightRadius: 15, borderWidth: 2, borderColor: '#d9a050' }} />
//         ))}
//       </View>
//       <View style={{ position: 'absolute', top: 24, left: 0, right: 0, height: 10, backgroundColor: '#f4c27a', borderTopWidth: 2, borderBottomWidth: 2, borderColor: '#d9a050' }} />
//       <View style={{ position: 'absolute', top: 50, left: 0, right: 0, height: 10, backgroundColor: '#f4c27a', borderTopWidth: 2, borderBottomWidth: 2, borderColor: '#d9a050' }} />
//     </View>
//     <Sprout style={{ bottom: 168, left: 8 }} />
//     {/* flowers & grass */}
//     <Flower style={{ bottom: 190, right: 14 }} />
//     <Flower style={{ bottom: 14, left: 100 }} />
//     <Flower style={{ bottom: 6, right: 100 }} />
//     <Blade style={{ bottom: 120, right: 22 }} />
//     <Blade style={{ bottom: 120, right: 34, height: 16 }} />
//     <Blade style={{ bottom: 6, left: 12 }} />
//     <Blade style={{ bottom: 6, left: 24, height: 16 }} />
//     <Blade style={{ bottom: 4, right: 40 }} />
//   </View>
// );


// /* ===================== API (inline) ===================== */
// // web na localhost; phone na PC IP (http://192.168.x.x:4000); Android emulator na http://10.0.2.2:4000
// const HOST = 'http://localhost:4000';
// const API_BASE = `${HOST}/api/braintwist/level34`;

// interface Level34Question {
//   text: string;
//   hintCost: number;
//   skipCost: number;
//   videoReward: number;
//   reward: number;
// }

// async function request<T>(path: string, options?: RequestInit): Promise<T> {
//   const res = await fetch(`${API_BASE}${path}`, {
//     headers: { 'Content-Type': 'application/json' },
//     ...options,
//   });
//   return (await res.json()) as T;
// }

// const post = <T,>(path: string, body: object) =>
//   request<T>(path, { method: 'POST', body: JSON.stringify(body) });

// const level34Api = {
//   getLevel: (playerId: number) =>
//     request<{ success: boolean; question: Level34Question; hints: number }>(
//       `/start?playerId=${playerId}`
//     ),
//   submitAnswer: (playerId: number, answer: string) =>
//     post<{ success: boolean; correct: boolean; reward: number; attempts: number; hints: number }>(
//       '/answer',
//       { playerId, answer }
//     ),
//   useHint: (playerId: number) =>
//     post<{ success: boolean; hints: number; hint?: { text?: string }; error?: string }>(
//       '/hint',
//       { playerId }
//     ),
//   skip: (playerId: number) =>
//     post<{ success: boolean; hints: number; attempts?: number; error?: string }>('/skip', {
//       playerId,
//     }),
//   videoReward: (playerId: number) =>
//     post<{ success: boolean; hints: number }>('/reward', { playerId }),
// };

// /* ===================== SCREEN ===================== */
// type Props = {
//   playerId: number;
//   hints?: number;
//   setHints?: (n: number) => void;
//   onExit?: () => void;
//   onComplete?: (r: any) => void;
// };

// export default function Btlevel34screen({
//   playerId,
//   hints: hintsProp,
//   setHints,
//   onExit,
//   onComplete,
// }: Props) {
//   const { width: W } = useWindowDimensions();
//   const sceneW = Math.min(300, W - 90);
//   const [loading, setLoading] = useState(true);
//   const [question, setQuestion] = useState<Level34Question | null>(null);
//   const [localHints, setLocalHints] = useState(0);
//   const [answer, setAnswer] = useState('');
//   const [status, setStatus] = useState<'idle' | 'wrong' | 'correct'>('idle');
//   const [note, setNote] = useState('');
//   const [busy, setBusy] = useState(false);
//   const [done, setDone] = useState(false);
//   const [hintOpen, setHintOpen] = useState(false);

//   const hints = typeof hintsProp === 'number' ? hintsProp : localHints;
//   const updateHints = (n: number) => {
//     setLocalHints(n);
//     setHints?.(n);
//   };

//   const load = useCallback(async () => {
//     try {
//       const data = await level34Api.getLevel(playerId);
//       if (data.success) {
//         setQuestion(data.question);
//         updateHints(data.hints);
//       } else {
//         Alert.alert('Error', 'Level load aagala');
//       }
//     } catch {
//       Alert.alert('Network error', 'Server connect aagala');
//     } finally {
//       setLoading(false);
//     }
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, [playerId]);

//   useEffect(() => {
//     load();
//   }, [load]);

//   const onSubmit = async () => {
//     const text = answer.trim();
//     if (busy || done || !text) return;
//     setBusy(true);
//     try {
//       const res = await level34Api.submitAnswer(playerId, text);
//       updateHints(res.hints);
//       if (res.correct) {
//         setDone(true);
//         setStatus('correct');
//         setNote('Correct!');
//         setTimeout(() => {
//           onComplete?.({
//             attempts: Math.max(1, Number(res.attempts) || 1),
//             skipped: false,
//             correct: true,
//           });
//         }, 900);
//       } else {
//         setStatus('wrong');
//         setNote('Not quite. Try again!');
//         setTimeout(() => {
//           setStatus('idle');
//           setNote('');
//         }, 1200);
//       }
//     } catch {
//       Alert.alert('Network error', 'Try again');
//     } finally {
//       setBusy(false);
//     }
//   };

//   const onHint = async () => {
//     if (busy || done || !question) return;
//     setBusy(true);
//     try {
//       const res = await level34Api.useHint(playerId);
//       updateHints(res.hints);
//       if (!res.success) {
//         Alert.alert('Hint', res.error || 'Not enough hints');
//         return;
//       }
//       setHintOpen(true); // the popup always shows HINT_TEXT
//     } catch {
//       Alert.alert('Network error', 'Try again');
//     } finally {
//       setBusy(false);
//     }
//   };

//   const onVideo = async () => {
//     if (busy || done) return;
//     // TODO: rewarded video ad SDK inga call pannunga, ad mudinjadhum keela API
//     setBusy(true);
//     try {
//       const res = await level34Api.videoReward(playerId);
//       if (res.success) updateHints(res.hints);
//     } catch {
//       Alert.alert('Network error', 'Try again');
//     } finally {
//       setBusy(false);
//     }
//   };

//   const doSkip = async () => {
//     setBusy(true);
//     try {
//       const res = await level34Api.skip(playerId);
//       updateHints(res.hints);
//       if (res.success) {
//         setDone(true);
//         onComplete?.({ attempts: Math.max(1, Number(res.attempts) || 1), skipped: true });
//       } else {
//         Alert.alert('Skip', res.error || 'Not enough hints');
//       }
//     } catch {
//       Alert.alert('Network error', 'Try again');
//     } finally {
//       setBusy(false);
//     }
//   };

//   const onSkip = () => {
//     if (busy || done || !question) return;
//     if (hints < question.skipCost) {
//       Alert.alert('Skip', `Need ${question.skipCost} hints. You have ${hints}.`);
//       return;
//     }
//     Alert.alert('Skip level?', `${question.skipCost} hints cost aagum`, [
//       { text: 'Cancel', style: 'cancel' },
//       { text: 'Skip', onPress: doSkip },
//     ]);
//   };

//   if (loading || !question) {
//     return (
//       <View style={[styles.root, styles.center]}>
//         <Meadow />
//         <ActivityIndicator size="large" color="#F28C28" />
//       </View>
//     );
//   }

//   return (
//     <View style={styles.root}>
//       <Meadow />
//       <SafeAreaView style={{ flex: 1 }}>
//         <KeyboardAvoidingView
//           style={{ flex: 1 }}
//           behavior={Platform.OS === 'ios' ? 'padding' : undefined}
//         >
//           <ScrollView
//             contentContainerStyle={styles.scroll}
//             keyboardShouldPersistTaps="handled"
//             showsVerticalScrollIndicator={false}
//           >
//             <View style={styles.topRow}>
//               <View style={styles.topLeft}>
//                 <TouchableOpacity style={styles.roundBtn} onPress={onExit}>
//                   <Icon n="home" s={18} />
//                 </TouchableOpacity>
//                 <View style={styles.roundBtn}>
//                   <Icon n="gear" s={18} />
//                 </View>
//               </View>

//               <View style={styles.signWrap}>
//                 <View style={[styles.chain, { left: 24 }]} />
//                 <View style={[styles.chain, { right: 24 }]} />
//                 <View style={styles.sign}>
//                   <Text style={styles.arrow}>{'<'}</Text>
//                   <Text style={styles.signt}>LEVEL 34</Text>
//                   <Text style={styles.arrow}>{'>'}</Text>
//                 </View>
//               </View>

//               <View style={styles.bpill}>
//                 <Text style={styles.bpt}>{hints}</Text>
//                 <View style={{ position: 'absolute', right: -12, top: -10 }}>
//                   <Icon n="bulb" s={32} />
//                 </View>
//               </View>
//             </View>

//             <View style={{ marginTop: 22 }}>
//               <RiddleCard text={question.text} />
//             </View>

//             <View style={styles.scene}>
//               <FishingScene width={sceneW} />
//             </View>

//             <AnswerRow
//               value={answer}
//               onChange={setAnswer}
//               onSubmit={onSubmit}
//               disabled={busy || done}
//               status={status}
//             />
//             <Text
//               style={[
//                 styles.note,
//                 { color: status === 'correct' ? '#1f8a3a' : '#c0392b' },
//               ]}
//             >
//               {note}
//             </Text>

//           </ScrollView>
//         </KeyboardAvoidingView>
//       </SafeAreaView>

//             {/* bottom wooden panel: search / video / skip */}
//             <View style={styles.panel}>
//               <View style={[styles.bolt, { top: 6, left: 8 }]} />
//               <View style={[styles.bolt, { top: 6, right: 8 }]} />
//               <View style={[styles.bolt, { bottom: 6, left: 8 }]} />
//               <View style={[styles.bolt, { bottom: 6, right: 8 }]} />

//               <View style={styles.btnCol}>
//                 <TouchableOpacity style={styles.ringCream} activeOpacity={0.85} onPress={onHint}>
//                   <View style={styles.circleGreen}>
//                     <Icon n="search" s={30} />
//                   </View>
//                 </TouchableOpacity>
//                 <View style={styles.badge}>
//                   <Icon n="bulb" s={13} />
//                   <Text style={styles.badgeT}>{question.hintCost > 0 ? question.hintCost : 'FREE'}</Text>
//                 </View>
//               </View>

//               <View style={styles.btnCol}>
//                 <TouchableOpacity style={styles.ringCream} activeOpacity={0.85} onPress={onVideo}>
//                   <Icon n="film" s={36} />
//                 </TouchableOpacity>
//                 <View style={styles.badge}>
//                   <Coin s={12} />
//                   <Text style={styles.badgeT}>+{question.videoReward}</Text>
//                 </View>
//               </View>

//               <View style={styles.btnCol}>
//                 <TouchableOpacity style={styles.ringCream} activeOpacity={0.85} onPress={onSkip}>
//                   <View style={styles.circleRed}>
//                     <Icon n="play" s={28} />
//                   </View>
//                 </TouchableOpacity>
//                 <View style={styles.badge}>
//                   <Icon n="bulb" s={13} />
//                   <Text style={styles.badgeT}>{question.skipCost}</Text>
//                 </View>
//               </View>
//             </View>

//       {hintOpen && (
//         <View style={styles.overlay}>
//           <View style={styles.clueCard}>
//             <TouchableOpacity style={styles.closeBtn} activeOpacity={0.85} onPress={() => setHintOpen(false)}>
//               <Text style={styles.closeT}>✕</Text>
//             </TouchableOpacity>
//             <Text style={styles.clueTitle}>HINTS</Text>
//             <View style={styles.clueRow}>
//               <View style={styles.clueNum}>
//                 <Text style={styles.clueNumT}>1</Text>
//               </View>
//               <View style={{ flex: 1 }}>
//                 <Text style={styles.clueHead}>Hint 1</Text>
//                 <Text style={styles.clueBody}>{HINT_TEXT}</Text>
//               </View>
//             </View>
//           </View>
//         </View>
//       )}
//     </View>
//   );
// }

// const styles = StyleSheet.create({
//   root: { flex: 1, backgroundColor: '#5cc0f5', overflow: 'hidden' },
//   center: { alignItems: 'center', justifyContent: 'center' },
//   scroll: { flexGrow: 1, paddingBottom: 150 },
//   topRow: {
//     flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between',
//     paddingHorizontal: 10, paddingTop: 14,
//   },
//   topLeft: { flexDirection: 'row', gap: 6, marginTop: 8, minWidth: 80 },
//   roundBtn: {
//     width: 32, height: 32, borderRadius: 16, backgroundColor: '#fbc02d',
//     borderWidth: 2, borderColor: '#c98a10', alignItems: 'center', justifyContent: 'center',
//   },

//   signWrap: { alignItems: 'center', paddingTop: 16 },
//   chain: { position: 'absolute', top: -2, width: 3, height: 20, borderRadius: 2, backgroundColor: '#8a8a8a' },
//   sign: {
//     flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: '#bd6b29',
//     borderWidth: 3, borderColor: '#a85a1f', borderRadius: 8, paddingHorizontal: 14, paddingVertical: 6,
//     elevation: 6, shadowColor: '#000', shadowOpacity: 0.25, shadowRadius: 4, shadowOffset: { width: 0, height: 3 },
//   },
//   signt: { fontFamily: F, fontSize: 22, fontWeight: 'bold', color: '#fff' },
//   arrow: { fontFamily: F, fontSize: 20, fontWeight: '900', color: '#ffc83d' },

//   bpill: {
//     backgroundColor: '#faf0e2', borderRadius: 16, height: 30, minWidth: 58, paddingLeft: 12, paddingRight: 18,
//     justifyContent: 'center', borderWidth: 2, borderColor: '#e8dcc8', marginTop: 12, marginRight: 12,
//   },
//   bpt: { fontFamily: F, fontSize: 18, fontWeight: 'bold', color: INK },

//   scene: { alignItems: 'center', marginVertical: 8 },
//   note: { textAlign: 'center', fontSize: 17, fontWeight: '800', height: 24, marginTop: 6 },

//   // wooden bottom panel
//   panel: {
//     position: 'absolute', left: 16, right: 16, bottom: 14, height: 112, borderRadius: 34, backgroundColor: '#eaa24f',
//     borderWidth: 6, borderColor: '#c97b2e', flexDirection: 'row', alignItems: 'flex-start',
//     justifyContent: 'space-around', paddingTop: 8,
//   },
//   bolt: { position: 'absolute', width: 10, height: 10, borderRadius: 5, backgroundColor: '#8a4b14' },
//   btnCol: { alignItems: 'center' },
//   ringCream: { width: 62, height: 62, borderRadius: 31, backgroundColor: '#fbf3e3', alignItems: 'center', justifyContent: 'center' },
//   circleGreen: { width: 52, height: 52, borderRadius: 26, backgroundColor: '#a4e02a', alignItems: 'center', justifyContent: 'center' },
//   circleRed: { width: 50, height: 50, borderRadius: 25, backgroundColor: '#ee4558', alignItems: 'center', justifyContent: 'center' },
//   badge: {
//     flexDirection: 'row', alignItems: 'center', gap: 3, marginTop: 4, paddingHorizontal: 10, height: 22,
//     borderRadius: 11, backgroundColor: '#6b4423',
//   },
//   badgeT: { fontFamily: F, fontSize: 13, fontWeight: '900', color: '#fff' },

//   // HINTS popup
//   overlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.45)', alignItems: 'center', justifyContent: 'center', zIndex: 100, elevation: 50 },
//   clueCard: { width: '86%', maxWidth: 360, backgroundColor: '#f9efdf', borderColor: '#e8912e', borderWidth: 6, borderRadius: 28, paddingHorizontal: 18, paddingTop: 18, paddingBottom: 10 },
//   clueTitle: { fontFamily: F, fontSize: 28, fontWeight: '900', color: NAVY, textAlign: 'center', marginBottom: 14 },
//   closeBtn: { position: 'absolute', top: -4, right: -4, width: 38, height: 38, borderRadius: 19, backgroundColor: '#ffe27a', borderWidth: 3, borderColor: '#e8912e', alignItems: 'center', justifyContent: 'center', zIndex: 2 },
//   closeT: { fontSize: 18, fontWeight: '900', color: '#ee4558' },
//   clueRow: { flexDirection: 'row', alignItems: 'center', gap: 14, borderRadius: 22, borderWidth: 2.5, paddingVertical: 14, paddingHorizontal: 14, marginBottom: 12, backgroundColor: '#fff', borderColor: '#3ec45a' },
//   clueNum: { width: 52, height: 52, borderRadius: 26, backgroundColor: '#c0702b', alignItems: 'center', justifyContent: 'center' },
//   clueNumT: { fontFamily: F, fontSize: 28, fontWeight: '900', color: '#fff' },
//   clueHead: { fontFamily: F, fontSize: 20, fontWeight: '900', color: '#c0702b' },
//   clueBody: { fontFamily: F, fontSize: 16, fontStyle: 'italic', color: NAVY, marginTop: 2 },
// });
import React, { useCallback, useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, ActivityIndicator,
  Alert, SafeAreaView, ScrollView, KeyboardAvoidingView, Platform, useWindowDimensions,
} from 'react-native';
import { Icon } from './Art';
import { F, INK, Coin } from './BTShared';
import { RiddleCard, FishingScene, AnswerRow } from './Btlevel34art';

const NAVY = '#10245e';

// the one and only hint for this level
const HINT_TEXT = "Don't assume that the doctor must be a man.";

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


/* ===================== API (inline) ===================== */
// web na localhost; phone na PC IP (http://192.168.x.x:4000); Android emulator na http://10.0.2.2:4000
const HOST = 'http://localhost:4000';
const API_BASE = `${HOST}/api/braintwist/level34`;

interface Level34Question {
  text: string;
  hintCost: number;
  skipCost: number;
  videoReward: number;
  reward: number;
}

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  return (await res.json()) as T;
}

const post = <T,>(path: string, body: object) =>
  request<T>(path, { method: 'POST', body: JSON.stringify(body) });

const level34Api = {
  getLevel: (playerId: number) =>
    request<{ success: boolean; question: Level34Question; hints: number }>(
      `/start?playerId=${playerId}`
    ),
  submitAnswer: (playerId: number, answer: string) =>
    post<{ success: boolean; correct: boolean; reward: number; attempts: number; hints: number }>(
      '/answer',
      { playerId, answer }
    ),
  useHint: (playerId: number) =>
    post<{ success: boolean; hints: number; hint?: { text?: string }; error?: string }>(
      '/hint',
      { playerId }
    ),
  skip: (playerId: number) =>
    post<{ success: boolean; hints: number; attempts?: number; error?: string }>('/skip', {
      playerId,
    }),
  videoReward: (playerId: number) =>
    post<{ success: boolean; hints: number }>('/reward', { playerId }),
};

/* ===================== SCREEN ===================== */
type Props = {
  playerId: number;
  hints?: number;
  setHints?: (n: number) => void;
  onExit?: () => void;
  onComplete?: (r: any) => void;
};

export default function Btlevel34screen({
  playerId,
  hints: hintsProp,
  setHints,
  onExit,
  onComplete,
}: Props) {
  const { width: W } = useWindowDimensions();
  const sceneW = Math.min(300, W - 90);
  const [loading, setLoading] = useState(true);
  const [question, setQuestion] = useState<Level34Question | null>(null);
  const [localHints, setLocalHints] = useState(0);
  const [answer, setAnswer] = useState('');
  const [status, setStatus] = useState<'idle' | 'wrong' | 'correct'>('idle');
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [hintOpen, setHintOpen] = useState(false);

  const hints = typeof hintsProp === 'number' ? hintsProp : localHints;
  const updateHints = (n: number) => {
    setLocalHints(n);
    setHints?.(n);
  };

  const load = useCallback(async () => {
    try {
      const data = await level34Api.getLevel(playerId);
      if (data.success) {
        setQuestion(data.question);
        updateHints(data.hints);
      } else {
        Alert.alert('Error', 'Level load aagala');
      }
    } catch {
      Alert.alert('Network error', 'Server connect aagala');
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playerId]);

  useEffect(() => {
    load();
  }, [load]);

  const onSubmit = async () => {
    const text = answer.trim();
    if (busy || done || !text) return;
    setBusy(true);
    try {
      const res = await level34Api.submitAnswer(playerId, text);
      updateHints(res.hints);
      if (res.correct) {
        setDone(true);
        setStatus('correct');
        setNote('Correct!');
        setTimeout(() => {
          onComplete?.({
            attempts: Math.max(1, Number(res.attempts) || 1),
            skipped: false,
            correct: true,
          });
        }, 900);
      } else {
        setStatus('wrong');
        setNote('Not quite. Try again!');
        setTimeout(() => {
          setStatus('idle');
          setNote('');
        }, 1200);
      }
    } catch {
      Alert.alert('Network error', 'Try again');
    } finally {
      setBusy(false);
    }
  };

  const onHint = async () => {
    if (busy || done || !question) return;
    setBusy(true);
    try {
      const res = await level34Api.useHint(playerId);
      updateHints(res.hints);
      if (!res.success) {
        Alert.alert('Hint', res.error || 'Not enough hints');
        return;
      }
      setHintOpen(true); // the popup always shows HINT_TEXT
    } catch {
      Alert.alert('Network error', 'Try again');
    } finally {
      setBusy(false);
    }
  };

  const onVideo = async () => {
    if (busy || done) return;
    // TODO: rewarded video ad SDK inga call pannunga, ad mudinjadhum keela API
    setBusy(true);
    try {
      const res = await level34Api.videoReward(playerId);
      if (res.success) updateHints(res.hints);
    } catch {
      Alert.alert('Network error', 'Try again');
    } finally {
      setBusy(false);
    }
  };

  const doSkip = async () => {
    setBusy(true);
    try {
      const res = await level34Api.skip(playerId);
      updateHints(res.hints);
      if (res.success) {
        setDone(true);
        onComplete?.({ attempts: Math.max(1, Number(res.attempts) || 1), skipped: true });
      } else {
        Alert.alert('Skip', res.error || 'Not enough hints');
      }
    } catch {
      Alert.alert('Network error', 'Try again');
    } finally {
      setBusy(false);
    }
  };

  const onSkip = () => {
    if (busy || done || !question) return;
    if (hints < question.skipCost) {
      Alert.alert('Skip', `Need ${question.skipCost} hints. You have ${hints}.`);
      return;
    }
    Alert.alert('Skip level?', `${question.skipCost} hints cost aagum`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Skip', onPress: doSkip },
    ]);
  };

  if (loading || !question) {
    return (
      <View style={[styles.root, styles.center]}>
        <Meadow />
        <ActivityIndicator size="large" color="#F28C28" />
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <Meadow />
      <SafeAreaView style={{ flex: 1 }}>
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <ScrollView
            contentContainerStyle={styles.scroll}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.topRow}>
              <View style={styles.topLeft}>
                <TouchableOpacity style={styles.roundBtn} onPress={onExit}>
                  <Icon n="home" s={18} />
                </TouchableOpacity>
                <View style={styles.roundBtn}>
                  <Icon n="gear" s={18} />
                </View>
              </View>

              <View style={styles.signWrap}>
                <View style={[styles.chain, { left: 24 }]} />
                <View style={[styles.chain, { right: 24 }]} />
                <View style={styles.sign}>
                  <Text style={styles.arrow}>{'<'}</Text>
                  <Text style={styles.signt}>LEVEL 34</Text>
                  <Text style={styles.arrow}>{'>'}</Text>
                </View>
              </View>

              <View style={styles.bpill}>
                <Text style={styles.bpt}>{hints}</Text>
                <View style={{ position: 'absolute', right: -12, top: -10 }}>
                  <Icon n="bulb" s={32} />
                </View>
              </View>
            </View>

            <View style={{ marginTop: 22 }}>
              <RiddleCard text={question.text} />
            </View>

            <View style={styles.scene}>
              <FishingScene width={sceneW} />
            </View>

            <AnswerRow
              value={answer}
              onChange={setAnswer}
              onSubmit={onSubmit}
              disabled={busy || done}
              status={status}
            />
            <Text
              style={[
                styles.note,
                { color: status === 'correct' ? '#1f8a3a' : '#c0392b' },
              ]}
            >
              {note}
            </Text>

          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>

            {/* bottom wooden panel: search / video / skip */}
            <View style={styles.panel}>
              <View style={[styles.bolt, { top: 6, left: 8 }]} />
              <View style={[styles.bolt, { top: 6, right: 8 }]} />
              <View style={[styles.bolt, { bottom: 6, left: 8 }]} />
              <View style={[styles.bolt, { bottom: 6, right: 8 }]} />

              <View style={styles.btnCol}>
                <TouchableOpacity style={styles.ringCream} activeOpacity={0.85} onPress={onHint}>
                  <View style={styles.circleGreen}>
                    <Icon n="search" s={30} />
                  </View>
                </TouchableOpacity>
                <View style={styles.badge}>
                  <Icon n="bulb" s={13} />
                  <Text style={styles.badgeT}>{question.hintCost > 0 ? question.hintCost : 'FREE'}</Text>
                </View>
              </View>

              <View style={styles.btnCol}>
                <TouchableOpacity style={styles.ringCream} activeOpacity={0.85} onPress={onVideo}>
                  <Icon n="film" s={36} />
                </TouchableOpacity>
                <View style={styles.badge}>
                  <Coin s={12} />
                  <Text style={styles.badgeT}>+{question.videoReward}</Text>
                </View>
              </View>

              <View style={styles.btnCol}>
                <TouchableOpacity style={styles.ringCream} activeOpacity={0.85} onPress={onSkip}>
                  <View style={styles.circleRed}>
                    <Icon n="play" s={28} />
                  </View>
                </TouchableOpacity>
                <View style={styles.badge}>
                  <Icon n="bulb" s={13} />
                  <Text style={styles.badgeT}>{question.skipCost}</Text>
                </View>
              </View>
            </View>

      {hintOpen && (
        <View style={styles.overlay}>
          <View style={styles.clueCard}>
            <TouchableOpacity style={styles.closeBtn} activeOpacity={0.85} onPress={() => setHintOpen(false)}>
              <Text style={styles.closeT}>✕</Text>
            </TouchableOpacity>
            <Text style={styles.clueTitle}>HINTS</Text>
            <View style={styles.clueRow}>
              <View style={styles.clueNum}>
                <Text style={styles.clueNumT}>1</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.clueHead}>Hint 1</Text>
                <Text style={styles.clueBody}>{HINT_TEXT}</Text>
              </View>
            </View>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#5cc0f5', overflow: 'hidden' },
  center: { alignItems: 'center', justifyContent: 'center' },
  scroll: { flexGrow: 1, paddingBottom: 150 },
  topRow: {
    flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between',
    paddingHorizontal: 10, paddingTop: 14,
  },
  topLeft: { flexDirection: 'row', gap: 6, marginTop: 8, minWidth: 80 },
  roundBtn: {
    width: 32, height: 32, borderRadius: 16, backgroundColor: '#fbc02d',
    borderWidth: 2, borderColor: '#c98a10', alignItems: 'center', justifyContent: 'center',
  },

  signWrap: { alignItems: 'center', paddingTop: 16 },
  chain: { position: 'absolute', top: -2, width: 3, height: 20, borderRadius: 2, backgroundColor: '#8a8a8a' },
  sign: {
    flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: '#bd6b29',
    borderWidth: 3, borderColor: '#a85a1f', borderRadius: 8, paddingHorizontal: 14, paddingVertical: 6,
    elevation: 6, shadowColor: '#000', shadowOpacity: 0.25, shadowRadius: 4, shadowOffset: { width: 0, height: 3 },
  },
  signt: { fontFamily: F, fontSize: 22, fontWeight: 'bold', color: '#fff' },
  arrow: { fontFamily: F, fontSize: 20, fontWeight: '900', color: '#ffc83d' },

  bpill: {
    backgroundColor: '#faf0e2', borderRadius: 16, height: 30, minWidth: 58, paddingLeft: 12, paddingRight: 18,
    justifyContent: 'center', borderWidth: 2, borderColor: '#e8dcc8', marginTop: 12, marginRight: 12,
  },
  bpt: { fontFamily: F, fontSize: 18, fontWeight: 'bold', color: INK },

  scene: { alignItems: 'center', marginVertical: 8 },
  note: { textAlign: 'center', fontSize: 17, fontWeight: '800', height: 24, marginTop: 6 },

  // wooden bottom panel
  panel: {
    position: 'absolute', left: 16, right: 16, bottom: 14, height: 112, borderRadius: 34, backgroundColor: '#eaa24f',
    borderWidth: 6, borderColor: '#c97b2e', flexDirection: 'row', alignItems: 'flex-start',
    justifyContent: 'space-around', paddingTop: 8,
  },
  bolt: { position: 'absolute', width: 10, height: 10, borderRadius: 5, backgroundColor: '#8a4b14' },
  btnCol: { alignItems: 'center' },
  ringCream: { width: 62, height: 62, borderRadius: 31, backgroundColor: '#fbf3e3', alignItems: 'center', justifyContent: 'center' },
  circleGreen: { width: 52, height: 52, borderRadius: 26, backgroundColor: '#a4e02a', alignItems: 'center', justifyContent: 'center' },
  circleRed: { width: 50, height: 50, borderRadius: 25, backgroundColor: '#ee4558', alignItems: 'center', justifyContent: 'center' },
  badge: {
    flexDirection: 'row', alignItems: 'center', gap: 3, marginTop: 4, paddingHorizontal: 10, height: 22,
    borderRadius: 11, backgroundColor: '#6b4423',
  },
  badgeT: { fontFamily: F, fontSize: 13, fontWeight: '900', color: '#fff' },

  // HINTS popup
  overlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.45)', alignItems: 'center', justifyContent: 'center', zIndex: 100, elevation: 50 },
  clueCard: { width: '86%', maxWidth: 360, backgroundColor: '#f9efdf', borderColor: '#e8912e', borderWidth: 6, borderRadius: 28, paddingHorizontal: 18, paddingTop: 18, paddingBottom: 10 },
  clueTitle: { fontFamily: F, fontSize: 28, fontWeight: '900', color: NAVY, textAlign: 'center', marginBottom: 14 },
  closeBtn: { position: 'absolute', top: -4, right: -4, width: 38, height: 38, borderRadius: 19, backgroundColor: '#ffe27a', borderWidth: 3, borderColor: '#e8912e', alignItems: 'center', justifyContent: 'center', zIndex: 2 },
  closeT: { fontSize: 18, fontWeight: '900', color: '#ee4558' },
  clueRow: { flexDirection: 'row', alignItems: 'center', gap: 14, borderRadius: 22, borderWidth: 2.5, paddingVertical: 14, paddingHorizontal: 14, marginBottom: 12, backgroundColor: '#fff', borderColor: '#3ec45a' },
  clueNum: { width: 52, height: 52, borderRadius: 26, backgroundColor: '#c0702b', alignItems: 'center', justifyContent: 'center' },
  clueNumT: { fontFamily: F, fontSize: 28, fontWeight: '900', color: '#fff' },
  clueHead: { fontFamily: F, fontSize: 20, fontWeight: '900', color: '#c0702b' },
  clueBody: { fontFamily: F, fontSize: 16, fontStyle: 'italic', color: NAVY, marginTop: 2 },
});