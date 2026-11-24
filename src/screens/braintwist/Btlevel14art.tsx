
// import React,{useEffect,useRef} from 'react';
// import {View,Animated,StyleSheet,Easing} from 'react-native';
// import Svg,{Rect,Path,Circle,Ellipse,Line} from 'react-native-svg';

// /* ---------- animated cozy room background (same as the app's room) ---------- */
// const yoyo=(v:Animated.Value,ms:number)=>Animated.loop(Animated.sequence([
//   Animated.timing(v,{toValue:1,duration:ms,easing:Easing.inOut(Easing.sin),useNativeDriver:true}),
//   Animated.timing(v,{toValue:0,duration:ms,easing:Easing.inOut(Easing.sin),useNativeDriver:true})])).start();

// const Mote=({left,size,ms,delay}:any)=>{
//   const p=useRef(new Animated.Value(0)).current;
//   useEffect(()=>{Animated.sequence([Animated.delay(delay),Animated.loop(Animated.timing(p,{toValue:1,duration:ms,easing:Easing.linear,useNativeDriver:true}))]).start()},[]);
//   return <Animated.View pointerEvents="none" style={{position:'absolute',left,bottom:'18%',width:size,height:size,borderRadius:size/2,backgroundColor:'#fff',
//     opacity:p.interpolate({inputRange:[0,0.2,0.8,1],outputRange:[0,0.8,0.6,0]}),
//     transform:[{translateY:p.interpolate({inputRange:[0,1],outputRange:[0,-420]})},{translateX:p.interpolate({inputRange:[0,0.5,1],outputRange:[0,14,-8]})}]}}/>};

// const Leaf=({l,b,w,h,r,c}:any)=><View style={{position:'absolute',left:l,bottom:b,width:w,height:h,borderRadius:h/2,backgroundColor:c||'#5fae3a',transform:[{rotate:r+'deg'}]}}/>;
// const eye=StyleSheet.create({eye:{width:4,height:4,borderRadius:2,backgroundColor:'#5b3a29'}});

// export function RoomBg(){
//   const beam=useRef(new Animated.Value(0)).current,cl=useRef(new Animated.Value(0)).current,sw=useRef(new Animated.Value(0)).current,sw2=useRef(new Animated.Value(0)).current;
//   useEffect(()=>{
//     yoyo(beam,3600);yoyo(sw,2400);yoyo(sw2,3000);
//     Animated.loop(Animated.timing(cl,{toValue:1,duration:26000,easing:Easing.linear,useNativeDriver:true})).start()},[]);
//   const bo=beam.interpolate({inputRange:[0,1],outputRange:[0.45,1]}),
//     bx=beam.interpolate({inputRange:[0,1],outputRange:[-14,14]}),
//     cx=cl.interpolate({inputRange:[0,1],outputRange:[-50,90]}),
//     plantR=sw.interpolate({inputRange:[0,1],outputRange:['-3deg','3deg']}),
//     plantR2=sw2.interpolate({inputRange:[0,1],outputRange:['2.5deg','-2.5deg']});
//   const books=(arr:any[])=>arr.map((b,i)=><View key={i} style={{width:b[0],height:b[1],backgroundColor:b[2],borderRadius:2,marginRight:1}}/>);
//   return <View pointerEvents="none" style={StyleSheet.absoluteFill}>
//     <View style={{position:'absolute',left:0,right:0,top:0,height:'45%',backgroundColor:'rgba(255,255,255,0.22)'}}/>
//     <View style={{position:'absolute',left:0,right:0,top:'45%',height:'30%',backgroundColor:'rgba(255,255,255,0.08)'}}/>
//     <View style={{position:'absolute',right:'7%',top:'11%',width:66,height:74,backgroundColor:'#cfe6f3',borderWidth:4,borderColor:'#8fc3d8'}}>
//       <View style={{alignSelf:'center',marginTop:14,width:34,height:34,borderRadius:17,backgroundColor:'#f6a43c',borderWidth:4,borderColor:'#f7c36a'}}/></View>
//     <View style={{position:'absolute',left:-4,top:'8%',width:82,height:200,backgroundColor:'#f0b878',borderWidth:5,borderColor:'#e2a35e',borderRadius:4,overflow:'hidden'}}>
//       <View style={{flex:1,backgroundColor:'#8fd3f6',overflow:'hidden'}}>
//         <Animated.View style={{position:'absolute',top:24,transform:[{translateX:cx}]}}>
//           <View style={{width:50,height:16,borderRadius:8,backgroundColor:'rgba(255,255,255,0.9)'}}/>
//           <View style={{position:'absolute',left:10,top:-9,width:22,height:22,borderRadius:11,backgroundColor:'rgba(255,255,255,0.9)'}}/></Animated.View>
//         <Animated.View style={{position:'absolute',top:76,transform:[{translateX:cx.interpolate({inputRange:[-50,90],outputRange:[60,-60]})}]}}>
//           <View style={{width:36,height:12,borderRadius:6,backgroundColor:'rgba(255,255,255,0.75)'}}/></Animated.View>
//         <View style={{position:'absolute',left:6,bottom:-14,width:44,height:60,borderRadius:30,backgroundColor:'#7bc65a'}}/>
//         <View style={{position:'absolute',left:36,bottom:-20,width:50,height:70,borderRadius:35,backgroundColor:'#62b24a'}}/></View>
//       <View style={{position:'absolute',left:0,right:0,top:'50%',height:4,backgroundColor:'#e2a35e'}}/></View>
//     <View style={{position:'absolute',left:0,top:'8%',marginTop:196,width:96,height:14,backgroundColor:'#e9b370',borderTopRightRadius:4,borderBottomRightRadius:4}}/>
//     <Animated.View style={{position:'absolute',left:10,top:'8%',marginTop:132,width:70,height:66,transform:[{rotate:plantR}]}}>
//       <Leaf l={6} b={24} w={20} h={50} r={-28}/><Leaf l={22} b={24} w={22} h={60} r={-4} c="#4f9f34"/><Leaf l={40} b={24} w={20} h={48} r={26}/>
//       <View style={{position:'absolute',left:14,bottom:0,width:40,height:28,borderRadius:8,backgroundColor:'#f5ead8'}}>
//         <View style={{flexDirection:'row',justifyContent:'center',gap:10,marginTop:9}}><View style={eye.eye}/><View style={eye.eye}/></View></View></Animated.View>
//     <Animated.View style={{position:'absolute',top:'-6%',left:'14%',width:96,height:'82%',backgroundColor:'rgba(255,255,255,0.16)',opacity:bo,transform:[{translateX:bx},{rotate:'-17deg'}]}}/>
//     <Animated.View style={{position:'absolute',top:'-6%',left:'34%',width:64,height:'80%',backgroundColor:'rgba(255,255,255,0.12)',opacity:bo.interpolate({inputRange:[0.45,1],outputRange:[1,0.5]}),transform:[{translateX:bx},{rotate:'-17deg'}]}}/>
//     <Animated.View style={{position:'absolute',top:'-6%',left:'54%',width:110,height:'78%',backgroundColor:'rgba(255,255,255,0.10)',opacity:bo,transform:[{translateX:bx},{rotate:'-17deg'}]}}/>
//     <View style={{position:'absolute',right:0,top:'38%',width:70,height:'31%',backgroundColor:'#e0a85e',borderLeftWidth:5,borderTopWidth:5,borderColor:'#c98d4d'}}>
//       <View style={{flex:1,flexDirection:'row',alignItems:'flex-end',paddingLeft:8,borderBottomWidth:5,borderColor:'#c98d4d'}}>{books([[12,46,'#58a6c8'],[10,52,'#f2c14e'],[12,44,'#7b6bd0']])}</View>
//       <View style={{flex:1,flexDirection:'row',alignItems:'flex-end',paddingLeft:8,borderBottomWidth:5,borderColor:'#c98d4d'}}>{books([[12,40,'#3f7fc4'],[10,46,'#59b3a0']])}</View>
//       <View style={{flex:1,alignItems:'center',justifyContent:'flex-end'}}>
//         <View style={{width:44,height:34,borderRadius:16,backgroundColor:'#b9763a'}}/>
//         <View style={{position:'absolute',top:6,left:10,width:14,height:14,borderRadius:7,backgroundColor:'#b9763a'}}/>
//         <View style={{position:'absolute',top:6,right:14,width:14,height:14,borderRadius:7,backgroundColor:'#b9763a'}}/>
//         <View style={{position:'absolute',top:20,width:20,height:14,borderRadius:8,backgroundColor:'#f0cfa0'}}/></View></View>
//     <Animated.View style={{position:'absolute',right:2,top:'30%',width:50,height:80,transform:[{rotate:plantR2}]}}>
//       <Leaf l={6} b={8} w={14} h={30} r={-20}/><Leaf l={22} b={20} w={14} h={32} r={18} c="#4f9f34"/><Leaf l={10} b={42} w={14} h={30} r={-10}/></Animated.View>
//     <View style={{position:'absolute',left:0,right:0,bottom:0,height:'31%',backgroundColor:'#e9b575'}}>
//       {[18,46,78,112,150].map((t,i)=><View key={i} style={{position:'absolute',left:0,right:0,top:t,height:1.5,backgroundColor:'rgba(150,90,40,0.18)'}}/>)}
//       <View style={{position:'absolute',left:'4%',top:'12%',width:'92%',height:140,borderRadius:80,backgroundColor:'#f6e8cc',borderWidth:10,borderColor:'rgba(143,190,235,0.55)'}}/></View>
//     <View style={{position:'absolute',left:0,right:0,bottom:'31%',height:14,backgroundColor:'#e8b8b0'}}/>
//     <View style={{position:'absolute',left:-6,bottom:'27%'}}>
//       <View style={{width:84,height:16,borderRadius:3,backgroundColor:'#3f9ad6',marginBottom:1}}/>
//       <View style={{width:92,height:16,borderRadius:3,backgroundColor:'#e86fae',marginBottom:1,marginLeft:-4}}/>
//       <View style={{width:88,height:16,borderRadius:3,backgroundColor:'#f2c14e',marginBottom:1}}/>
//       <View style={{width:80,height:14,borderRadius:3,backgroundColor:'#4b7fc4'}}/></View>
//     <View style={{position:'absolute',left:6,bottom:'25%',width:54,height:24,borderRadius:10,backgroundColor:'#3aa0e0'}}>
//       <View style={{position:'absolute',left:14,top:-10,width:24,height:14,borderTopLeftRadius:8,borderTopRightRadius:8,backgroundColor:'#7cc7f0'}}/>
//       <View style={{position:'absolute',left:6,bottom:-6,width:12,height:12,borderRadius:6,backgroundColor:'#2d4a6b'}}/>
//       <View style={{position:'absolute',right:6,bottom:-6,width:12,height:12,borderRadius:6,backgroundColor:'#2d4a6b'}}/></View>
//     <View style={{position:'absolute',right:6,bottom:'24%',width:44,height:58,borderRadius:6,backgroundColor:'#f5c63a',borderWidth:2,borderColor:'#e0a81f'}}/>
//     <View style={{position:'absolute',right:22,bottom:'24%',marginBottom:54,width:6,height:46,backgroundColor:'#e86f6f',transform:[{rotate:'-10deg'}]}}/>
//     <View style={{position:'absolute',right:14,bottom:'24%',marginBottom:54,width:6,height:50,backgroundColor:'#3f7fc4',transform:[{rotate:'-22deg'}]}}/>
//     <View style={{position:'absolute',right:30,bottom:'24%',marginBottom:54,width:6,height:44,backgroundColor:'#5fae3a',transform:[{rotate:'8deg'}]}}/>
//     <Animated.View style={{position:'absolute',left:-34,bottom:-26,width:150,height:210,transform:[{rotate:plantR}]}}>
//       <Leaf l={6} b={0} w={60} h={170} r={-14} c="#6bbb3f"/><Leaf l={44} b={0} w={56} h={150} r={18} c="#4f9f34"/><Leaf l={24} b={0} w={50} h={190} r={2} c="#7cc94a"/></Animated.View>
//     {[[40,5,9000,0],[110,4,11000,2500],[180,6,10000,1200],[240,4,12000,4000],[300,5,9500,800],[75,3,13000,6000],[210,3,8500,3200]].map((m,i)=><Mote key={i} left={m[0]} size={m[1]} ms={m[2]} delay={m[3]}/>)}
//   </View>}

// /* ---------- giraffe (cute, matches the picture) ---------- */
// export const Giraffe=({w=100}:any)=>
//   <Svg width={w} height={w*1.5} viewBox="0 0 100 150">
//     <Ellipse cx="50" cy="144" rx="34" ry="5" fill="rgba(0,0,0,0.15)"/>
//     <Path d="M24 112 Q10 112 12 124 Q18 122 24 124Z" fill="#8a4b1f"/>
//     <Rect x="24" y="100" width="10" height="42" rx="4" fill="#f5b23c"/>
//     <Rect x="38" y="100" width="10" height="42" rx="4" fill="#f0a52c"/>
//     <Rect x="58" y="100" width="10" height="42" rx="4" fill="#f5b23c"/>
//     <Rect x="24" y="134" width="10" height="8" rx="3" fill="#8a4b1f"/>
//     <Rect x="38" y="134" width="10" height="8" rx="3" fill="#8a4b1f"/>
//     <Rect x="58" y="134" width="10" height="8" rx="3" fill="#8a4b1f"/>
//     <Path d="M30 58 Q36 22 52 26 L58 62 Q74 76 72 106 L24 106 Q20 80 30 58Z" fill="#f5b23c"/>
//     <Ellipse cx="60" cy="24" rx="23" ry="17" fill="#f5b23c"/>
//     <Ellipse cx="72" cy="31" rx="13" ry="9" fill="#fbd98a"/>
//     <Path d="M46 14 L36 8 L44 22Z" fill="#f4a3a8"/>
//     <Circle cx="58" cy="19" r="2.6" fill="#3b2410"/>
//     <Circle cx="68" cy="30" r="1.3" fill="#3b2410"/><Circle cx="75" cy="30" r="1.3" fill="#3b2410"/>
//     <Rect x="48" y="2" width="3" height="10" fill="#c9852f"/><Circle cx="49.5" cy="3" r="3.5" fill="#8a4b1f"/>
//     <Rect x="62" y="1" width="3" height="10" fill="#c9852f"/><Circle cx="63.5" cy="2" r="3.5" fill="#8a4b1f"/>
//     {[[40,72],[56,86],[38,96],[60,66],[46,50],[50,102]].map(([x,y],i)=><Circle key={i} cx={x} cy={y} r="5.5" fill="#a65a23"/>)}
//   </Svg>;

// /* ---------- fridge: body (inside) + animated door ---------- */
// export const FRIDGE_W=130, FRIDGE_H=220;

// export const Fridge=({door,children}:{door:Animated.Value,children?:any})=>{
//   const W=FRIDGE_W,H=FRIDGE_H;
//   const tx=door.interpolate({inputRange:[0,1],outputRange:[0,-W*0.4]});
//   const sx=door.interpolate({inputRange:[0,1],outputRange:[1,0.2]});
//   return <View style={{width:W,height:H}}>
//     <Svg width={W} height={H} viewBox="0 0 130 220" style={{position:'absolute'}}>
//       <Rect x="2" y="2" width="126" height="216" rx="12" fill="#2a8f80" stroke="#14403a" strokeWidth="4"/>
//       <Rect x="12" y="12" width="106" height="196" rx="6" fill="#e8f4f1"/>
//       <Line x1="12" y1="78" x2="118" y2="78" stroke="#b8d8d1" strokeWidth="4"/>
//       <Line x1="12" y1="146" x2="118" y2="146" stroke="#b8d8d1" strokeWidth="4"/>
//     </Svg>
//     {children}
//     <Animated.View pointerEvents="none" style={{position:'absolute',left:0,top:0,width:W,height:H,transform:[{translateX:tx},{scaleX:sx}]}}>
//       <Svg width={W} height={H} viewBox="0 0 130 220">
//         <Rect x="2" y="2" width="126" height="216" rx="12" fill="#3dbfa9" stroke="#14403a" strokeWidth="4"/>
//         <Path d="M10 12 H120" stroke="#7fe0cf" strokeWidth="4" strokeLinecap="round"/>
//         <Rect x="106" y="84" width="9" height="56" rx="4.5" fill="#e8efee" stroke="#14403a" strokeWidth="2"/>
//       </Svg>
//     </Animated.View>
//   </View>};
import React, { useEffect, useRef } from 'react';
import { View, Animated, Easing, StyleSheet } from 'react-native';
import Svg, { Rect, Path, Circle, Ellipse, G, Polygon, Defs, LinearGradient, Stop } from 'react-native-svg';

/* =========================================================
   GARDEN BACKGROUND (same as Level 1 / 13 / 14)
========================================================= */
function Flower({ x, y, s = 1 }: any) {
  return (
    <G transform={`translate(${x} ${y}) scale(${s})`}>
      {[0, 72, 144, 216, 288].map((a) => (
        <Ellipse key={a} cx="0" cy="-22" rx="14" ry="18" fill="#fff" transform={`rotate(${a})`} />
      ))}
      <Circle cx="0" cy="0" r="12" fill="#ffd33d" />
    </G>
  );
}

function Tuft({ x, y }: any) {
  return (
    <G transform={`translate(${x} ${y})`} fill="#4fb12c">
      <Polygon points="-14,0 -8,-34 -2,0" />
      <Polygon points="-4,0 4,-44 12,0" />
      <Polygon points="8,0 18,-30 24,0" />
    </G>
  );
}

function Cloud({ x, y, s = 1 }: any) {
  return (
    <G transform={`translate(${x} ${y}) scale(${s})`} fill="#fff">
      <Ellipse cx="0" cy="0" rx="70" ry="26" />
      <Ellipse cx="-25" cy="-16" rx="38" ry="26" />
      <Ellipse cx="22" cy="-12" rx="30" ry="22" />
    </G>
  );
}

function Sprout({ x, y, s = 1 }: any) {
  return (
    <G transform={`translate(${x} ${y}) scale(${s})`}>
      <G fill="#5cb85c">
        <Ellipse cx="60" cy="0" rx="20" ry="56" transform="rotate(-25 60 58)" />
        <Ellipse cx="60" cy="0" rx="22" ry="62" fill="#6cc56a" />
        <Ellipse cx="60" cy="0" rx="20" ry="56" transform="rotate(25 60 58)" />
      </G>
      <Rect x="0" y="55" width="120" height="78" rx="36" fill="#fdf1ea" />
      <Ellipse cx="28" cy="100" rx="11" ry="7" fill="#f6a5ae" />
      <Ellipse cx="92" cy="100" rx="11" ry="7" fill="#f6a5ae" />
      <Circle cx="45" cy="90" r="4.5" fill="#3a2a2a" />
      <Circle cx="75" cy="90" r="4.5" fill="#3a2a2a" />
      <Path d="M52 103 Q60 111 68 103" stroke="#3a2a2a" strokeWidth="3" fill="none" strokeLinecap="round" />
    </G>
  );
}

export function Garden() {
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Svg width="100%" height="100%" viewBox="0 0 10 10" preserveAspectRatio="none" style={StyleSheet.absoluteFill}>
        <Defs>
          <LinearGradient id="g19sky" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#46b6f3" />
            <Stop offset="1" stopColor="#c2e8fb" />
          </LinearGradient>
        </Defs>
        <Rect width="10" height="10" fill="url(#g19sky)" />
      </Svg>

      <View style={{ position: 'absolute', left: 0, right: 0, top: 0, aspectRatio: 942 / 330 }}>
        <Svg width="100%" height="100%" viewBox="0 0 942 330">
          <Ellipse cx="60" cy="10" rx="170" ry="100" fill="#4aae3a" />
          <Ellipse cx="120" cy="-10" rx="150" ry="90" fill="#5bbb43" />
          <Ellipse cx="810" cy="5" rx="210" ry="100" fill="#58b843" />
          <Ellipse cx="760" cy="-15" rx="150" ry="85" fill="#66c64a" />
          <Cloud x={850} y={245} s={1} />
        </Svg>
      </View>

      <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, aspectRatio: 942 / 1269 }}>
        <Svg width="100%" height="100%" viewBox="0 0 942 1269">
          <Cloud x={50} y={585} s={0.9} />
          <Cloud x={880} y={600} s={0.6} />

          <Ellipse cx="150" cy="760" rx="300" ry="150" fill="#9ad95f" />
          <Ellipse cx="640" cy="810" rx="420" ry="120" fill="#6cc13a" />
          <Ellipse cx="900" cy="770" rx="200" ry="110" fill="#5fb832" />

          {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((i) => {
            const x = -10 + i * 90;
            return (
              <G key={i}>
                <Polygon points={`${x},730 ${x + 33},698 ${x + 66},730`} fill="#f0b563" stroke="#c98a3e" strokeWidth="3" />
                <Rect x={x} y="730" width="66" height="105" fill="#f0b563" stroke="#c98a3e" strokeWidth="3" />
              </G>
            );
          })}
          <Rect x="0" y="760" width="942" height="20" fill="#f4c27a" stroke="#c98a3e" strokeWidth="3" />
          <Rect x="0" y="808" width="942" height="16" fill="#f4c27a" stroke="#c98a3e" strokeWidth="3" />

          <G>
            <Rect x="845" y="190" width="80" height="18" rx="4" fill="#e8903a" />
            <Polygon points="852,208 918,208 910,250 860,250" fill="#f0a050" />
            <G fill="#4cb04a">
              <Ellipse cx="885" cy="145" rx="20" ry="58" transform="rotate(-28 885 198)" />
              <Ellipse cx="885" cy="140" rx="20" ry="62" fill="#3a9a3c" />
              <Ellipse cx="885" cy="145" rx="20" ry="58" transform="rotate(28 885 198)" />
            </G>
            <Rect x="780" y="250" width="162" height="575" fill="#eaa24f" />
            <Rect x="796" y="266" width="146" height="545" fill="#dc9d4f" />
            <Rect x="780" y="440" width="162" height="16" fill="#f2b866" />
            <Rect x="780" y="630" width="162" height="16" fill="#f2b866" />
            <Rect x="780" y="250" width="162" height="16" fill="#f2b866" />
            <Rect x="810" y="310" width="36" height="130" fill="#2a9d9d" />
            <Rect x="850" y="290" width="34" height="150" fill="#f06ba8" />
            <Rect x="888" y="315" width="40" height="125" fill="#8a63da" />
            <Rect x="805" y="515" width="30" height="115" fill="#e5484d" />
            <Rect x="840" y="490" width="24" height="140" fill="#3b82e0" />
            <Rect x="868" y="510" width="38" height="120" fill="#4caf50" />
            <Rect x="810" y="695" width="34" height="120" fill="#f5c518" />
            <Rect x="848" y="665" width="40" height="150" fill="#2c6fdc" />
          </G>

          <Sprout x={10} y={740} s={1} />

          <Path d="M0 885 C140 830 300 855 470 845 C650 833 800 805 942 785 L942 1269 L0 1269 Z" fill="#74d13c" />
          <Ellipse cx="300" cy="930" rx="220" ry="26" fill="#86dc4a" opacity="0.5" />

          <Ellipse cx="62" cy="1145" rx="68" ry="40" fill="#9b9b9b" />
          <Ellipse cx="55" cy="1135" rx="50" ry="26" fill="#b4b4b4" />
          <Ellipse cx="880" cy="1145" rx="68" ry="40" fill="#9b9b9b" />
          <Ellipse cx="888" cy="1135" rx="50" ry="26" fill="#b4b4b4" />

          <Tuft x="905" y="925" /><Tuft x="910" y="1050" /><Tuft x="20" y="1040" />
          <Tuft x="100" y="1260" /><Tuft x="340" y="1260" /><Tuft x="580" y="1260" /><Tuft x="820" y="1260" />
          <Flower x="885" y="815" s={0.8} />
          <Flower x="200" y="1225" s={0.95} />
          <Flower x="735" y="1225" s={0.95} />
        </Svg>
      </View>
    </View>
  );
}

/* ---------- chain for the hanging sign ---------- */
export function Chain({ h = 28, style }: { h?: number; style?: any }) {
  const n = Math.max(2, Math.round(h / 8));
  return (
    <Svg pointerEvents="none" width={8} height={h} viewBox={`0 0 12 ${h}`} style={[{ position: 'absolute' }, style]}>
      {Array.from({ length: n }).map((_, i) => (
        <Ellipse key={i} cx="6" cy={7 + i * ((h - 8) / n)} rx="4.5" ry="7" fill="none" stroke="#6b6b6b" strokeWidth="2.5" />
      ))}
    </Svg>
  );
}

/* ---------- double arrow (skip icon) ---------- */
export function DoubleArrow({ s }: { s: number }) {
  return (
    <Svg width={s} height={s} viewBox="0 0 100 100">
      <Polygon points="10,15 52,50 10,85" fill="#5a1418" stroke="#5a1418" strokeWidth="6" strokeLinejoin="round" />
      <Polygon points="50,15 92,50 50,85" fill="#5a1418" stroke="#5a1418" strokeWidth="6" strokeLinejoin="round" />
    </Svg>
  );
}

/* =========================================================
   LEVEL 19 ART
========================================================= */
export const STOVE_W = 260, STOVE_H = 230;
const INK = '#2b1b10';

/* ---------- stove + cabinet + pan ---------- */
export const Stove = () => (
  <Svg width={STOVE_W} height={STOVE_H} viewBox="0 0 260 230">
    {/* cabinet */}
    <Rect x="22" y="110" width="60" height="116" fill="#e0b080" stroke={INK} strokeWidth="3" />
    <Rect x="82" y="110" width="96" height="39" fill="#e9c196" stroke={INK} strokeWidth="3" />
    <Rect x="82" y="149" width="96" height="39" fill="#e9c196" stroke={INK} strokeWidth="3" />
    <Rect x="82" y="188" width="96" height="38" fill="#e9c196" stroke={INK} strokeWidth="3" />
    <Rect x="178" y="110" width="60" height="116" fill="#e0b080" stroke={INK} strokeWidth="3" />
    {[126, 165, 204].map((y) => (
      <Rect key={y} x="108" y={y} width="44" height="8" fill="#e6bb8a" stroke="#6b4a2a" strokeWidth="2" />
    ))}
    <Rect x="68" y="138" width="6" height="50" fill="#e6bb8a" stroke="#6b4a2a" strokeWidth="2" />
    <Rect x="186" y="138" width="6" height="50" fill="#e6bb8a" stroke="#6b4a2a" strokeWidth="2" />

    {/* cooktop */}
    <Path d="M2 104 L40 72 L220 72 L258 104 Z" fill="#6b3a1e" stroke={INK} strokeWidth="3" />
    <Rect x="2" y="98" width="256" height="14" rx="7" fill="#5a2f17" stroke={INK} strokeWidth="3" />
    <Ellipse cx="68" cy="86" rx="24" ry="6.5" fill="#b5b5b5" stroke="#444" strokeWidth="2" />
    <Ellipse cx="68" cy="86" rx="11" ry="3" fill="#8a8a8a" />
    <Ellipse cx="192" cy="86" rx="24" ry="6.5" fill="#b5b5b5" stroke="#444" strokeWidth="2" />
    <Ellipse cx="192" cy="86" rx="11" ry="3" fill="#8a8a8a" />
    {[34, 98, 162, 226].map((x) => (
      <Ellipse key={x} cx={x} cy="93" rx="8" ry="3.5" fill="#9a9a9a" stroke="#444" strokeWidth="1.5" />
    ))}

    {/* frying pan */}
    <Path d="M184 56 L240 50 Q247 53 240 59 L186 65 Z" fill="#2e2e2e" stroke={INK} strokeWidth="2" />
    <Path d="M72 54 Q72 92 130 92 Q188 92 188 54 Z" fill="#3a3a3a" stroke={INK} strokeWidth="3" />
    <Ellipse cx="130" cy="54" rx="58" ry="7" fill="#5b5b5b" stroke={INK} strokeWidth="2.5" />
  </Svg>
);

/* ---------- animated fire (goes out when lit = false) ---------- */
export const Fire = ({ lit, w = 100 }: { lit: boolean; w?: number }) => {
  const h = w * 1.2;
  const flick = useRef(new Animated.Value(0)).current;
  const life = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const a = Animated.loop(Animated.sequence([
      Animated.timing(flick, { toValue: 1, duration: 260, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      Animated.timing(flick, { toValue: 0, duration: 320, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
    ]));
    a.start();
    return () => a.stop();
  }, []);

  useEffect(() => {
    Animated.timing(life, { toValue: lit ? 1 : 0, duration: lit ? 200 : 800, easing: Easing.out(Easing.quad), useNativeDriver: true }).start();
  }, [lit]);

  const scaleY = Animated.multiply(flick.interpolate({ inputRange: [0, 1], outputRange: [1, 1.08] }), life);
  const translateY = Animated.add(
    flick.interpolate({ inputRange: [0, 1], outputRange: [0, -h * 0.04] }),
    life.interpolate({ inputRange: [0, 1], outputRange: [h / 2, 0] }),
  );

  return (
    <Animated.View pointerEvents="none" style={{ width: w, height: h, opacity: life, transform: [{ translateY }, { scaleY }] }}>
      <Svg width={w} height={h} viewBox="0 0 100 120">
        <Path
          d="M50 4 C54 30 70 36 66 56 C80 46 82 38 80 28 C96 52 98 90 78 106 C66 116 34 116 22 106 C2 90 8 56 26 38 C26 50 30 56 34 58 C30 40 40 22 50 4 Z"
          fill="#e8702a" stroke="#c4561c" strokeWidth="2"
        />
        <Path
          d="M50 44 C56 62 76 66 72 90 C68 106 32 106 28 90 C24 68 44 62 50 44 Z"
          fill="#f29c1f"
        />
      </Svg>
    </Animated.View>
  );
};

/* ---------- water drop (does nothing!) ---------- */
export const Drop = ({ w = 46 }: { w?: number }) => (
  <Svg width={w} height={w * 1.333} viewBox="0 0 60 80">
    <Path d="M30 4 C34 22 54 38 54 54 C54 70 42 78 30 78 C18 78 6 70 6 54 C6 38 26 22 30 4 Z" fill="#3cb8cf" stroke={INK} strokeWidth="3" />
    <Path d="M18 52 C18 44 22 38 26 34" stroke="#bdeef6" strokeWidth="4" fill="none" strokeLinecap="round" />
  </Svg>
);

/* ---------- gas pipe (runs off the right side of the screen) ---------- */
export const Pipe = ({ w }: { w: number }) => (
  <Svg width={w} height={18} viewBox={`0 0 ${w} 18`}>
    <Rect x="0" y="1.5" width={w} height="15" fill="#8c9296" stroke={INK} strokeWidth="3" />
    <Rect x="0" y="5" width={w} height="3" fill="#b9bec2" />
  </Svg>
);

/* ---------- valve wheel (turns red -> green when closed) ---------- */
export const VALVE_W = 90, VALVE_H = 124;

export const Valve = ({ rot, off }: { rot: Animated.Value; off: boolean }) => {
  const deg = rot.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '540deg'] });
  const handle = off ? '#3ec45a' : '#e5484d';
  const handleD = off ? '#23802f' : '#8f1f24';
  return (
    <View style={{ width: VALVE_W, height: VALVE_H }}>
      <Svg width={VALVE_W} height={VALVE_H} viewBox="0 0 90 124" style={{ position: 'absolute' }}>
        <Rect x="35" y="52" width="20" height="68" fill="#8c9296" stroke={INK} strokeWidth="3" />
        <Rect x="22" y="100" width="46" height="16" rx="3" fill="#a3a9ad" stroke={INK} strokeWidth="3" />
        <Rect x="30" y="64" width="30" height="8" fill="#b9bec2" stroke={INK} strokeWidth="2" />
      </Svg>
      <Animated.View style={{ position: 'absolute', left: 0, top: 0, width: 90, height: 80, transform: [{ rotate: deg }] }}>
        <Svg width={90} height={80} viewBox="0 0 90 80">
          <Rect x="6" y="34" width="78" height="12" rx="6" fill={handle} stroke={handleD} strokeWidth="3" />
          <Rect x="39" y="4" width="12" height="72" rx="6" fill={handle} stroke={handleD} strokeWidth="3" />
          <Circle cx="45" cy="40" r="12" fill="#c9ced1" stroke={INK} strokeWidth="3" />
        </Svg>
      </Animated.View>
    </View>
  );
};