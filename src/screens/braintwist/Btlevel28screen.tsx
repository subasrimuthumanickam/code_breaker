
import React,{useCallback,useEffect,useRef,useState} from 'react';
import {View,Text,Image,TouchableOpacity,Animated,Easing,Platform,StyleSheet,ActivityIndicator,useWindowDimensions} from 'react-native';
import Svg,{Rect,Path,Circle,Ellipse,G,Polygon,Defs,LinearGradient,Stop,Line} from 'react-native-svg';
import {F,Stage,Coin} from './BTShared';
import {Icon} from './Art';
import {BigStar} from './Btlevel7art';
import {startLevel28,answerLevel28,hintLevel28,skipLevel28,rewardLevel28,Level28View,Level28Result} from './Btlevel28api';

const FONT:any=F;
const SERIF:any=Platform.select({web:'"Playfair Display",Georgia,"Times New Roman",serif',ios:'Georgia-Italic',default:'serif'});

/* garden palette (same as Level 2 / 16 - 22) */
const NAVY='#13235b';
const SKY='#5cc0f5';
const CREAM='#faf0e2';
const CREAM_BORDER='#ead2a4';
const WOOD='#eba24e';
const WOOD_D='#c2782c';
const WOOD_DD='#8f5a1f';
const LIME='#a4e02a';
const LIME_RING='#f4f1dc';
const RED='#f0434d';
const ARROW='#ffb629';
const BADGE='#6b4423';
const YEL_BTN='#fbc02d';
const YEL_BTN_D='#d98e1c';
const GREEN_OK='#3ec45a';

// the one and only hint for this level
const HINT_TEXT='Something has just happened to the egg here.';

const EGG_BODY='M100 34 C138 34 166 92 166 130 C166 162 135 183 100 183 C65 183 34 162 34 130 C34 92 62 34 100 34 Z';

const CrackingEgg=({s}:{s:number})=>(
  <View style={{width:s,height:s}}>
    <Svg width={s} height={s} viewBox="0 0 200 200">
      <Ellipse cx="100" cy="188" rx="62" ry="8" fill="rgba(90,50,20,0.15)"/>
      <Path d={EGG_BODY} fill="#f7dcc0" stroke="#b5703a" strokeWidth="3" strokeLinejoin="round"/>
      <Path d="M52 135 C54 155 70 170 90 174" stroke="#fff4e6" strokeWidth="5" strokeLinecap="round" fill="none"/>
      <Path d="M62 92 C66 74 76 60 90 52" stroke="#fffaf2" strokeWidth="5" strokeLinecap="round" fill="none"/>
      <Path d="M118 46 L111 62 L123 72 L114 88" stroke="#8a4f22" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
      <Path d="M123 72 L136 76" stroke="#8a4f22" strokeWidth="2.5" strokeLinecap="round" fill="none"/>
      <Path d="M111 62 L100 60" stroke="#8a4f22" strokeWidth="2.5" strokeLinecap="round" fill="none"/>
      <Line x1="76" y1="22" x2="70" y2="10" stroke="#ffc400" strokeWidth="5" strokeLinecap="round"/>
      <Line x1="100" y1="16" x2="100" y2="2" stroke="#ffc400" strokeWidth="5" strokeLinecap="round"/>
      <Line x1="124" y1="22" x2="130" y2="10" stroke="#ffc400" strokeWidth="5" strokeLinecap="round"/>
    </Svg>
  </View>
);

// put the cracked egg picture in your assets folder and switch this line on:
// const EGG_IMG:any=require('./assets/level28-egg.png');
const EGG_IMG:any=null;

type Props={
  playerId:number;
  hints?:number;
  setHints?:(n:number)=>void;
  onExit:()=>void;
  onComplete?:(result:Level28Result)=>void;
};

const clamp=(v:number,lo:number,hi:number)=>Math.max(lo,Math.min(hi,v));

const BACK='⌫';
const KEY_ROWS:string[][]=[
  'QWERTYUIOP'.split(''),
  'ASDFGHJKL'.split(''),
  [...'ZXCVBNM'.split(''),BACK],
];

/* ---------- garden background ---------- */
function Flower({x,y,s=1}:any){
  return(
    <G transform={`translate(${x} ${y}) scale(${s})`}>
      {[0,72,144,216,288].map((a)=>(
        <Ellipse key={a} cx="0" cy="-22" rx="14" ry="18" fill="#fff" transform={`rotate(${a})`}/>
      ))}
      <Circle cx="0" cy="0" r="12" fill="#ffd33d"/>
    </G>
  );
}

function Tuft({x,y}:any){
  return(
    <G transform={`translate(${x} ${y})`} fill="#4fb12c">
      <Polygon points="-14,0 -8,-34 -2,0"/>
      <Polygon points="-4,0 4,-44 12,0"/>
      <Polygon points="8,0 18,-30 24,0"/>
    </G>
  );
}

function Cloud({x,y,s=1}:any){
  return(
    <G transform={`translate(${x} ${y}) scale(${s})`} fill="#fff">
      <Ellipse cx="0" cy="0" rx="70" ry="26"/>
      <Ellipse cx="-25" cy="-16" rx="38" ry="26"/>
      <Ellipse cx="22" cy="-12" rx="30" ry="22"/>
    </G>
  );
}

function Sprout({x,y,s=1}:any){
  return(
    <G transform={`translate(${x} ${y}) scale(${s})`}>
      <G fill="#5cb85c">
        <Ellipse cx="60" cy="0" rx="20" ry="56" transform="rotate(-25 60 58)"/>
        <Ellipse cx="60" cy="0" rx="22" ry="62" fill="#6cc56a"/>
        <Ellipse cx="60" cy="0" rx="20" ry="56" transform="rotate(25 60 58)"/>
      </G>
      <Rect x="0" y="55" width="120" height="78" rx="36" fill="#fdf1ea"/>
      <Ellipse cx="28" cy="100" rx="11" ry="7" fill="#f6a5ae"/>
      <Ellipse cx="92" cy="100" rx="11" ry="7" fill="#f6a5ae"/>
      <Circle cx="45" cy="90" r="4.5" fill="#3a2a2a"/>
      <Circle cx="75" cy="90" r="4.5" fill="#3a2a2a"/>
      <Path d="M52 103 Q60 111 68 103" stroke="#3a2a2a" strokeWidth="3" fill="none" strokeLinecap="round"/>
    </G>
  );
}

function Garden(){
  return(
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Svg width="100%" height="100%" viewBox="0 0 10 10" preserveAspectRatio="none" style={StyleSheet.absoluteFill}>
        <Defs>
          <LinearGradient id="g28sky" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#46b6f3"/>
            <Stop offset="1" stopColor="#c2e8fb"/>
          </LinearGradient>
        </Defs>
        <Rect width="10" height="10" fill="url(#g28sky)"/>
      </Svg>

      <View style={{position:'absolute',left:0,right:0,top:0,aspectRatio:942/330}}>
        <Svg width="100%" height="100%" viewBox="0 0 942 330">
          <Ellipse cx="60" cy="10" rx="170" ry="100" fill="#4aae3a"/>
          <Ellipse cx="120" cy="-10" rx="150" ry="90" fill="#5bbb43"/>
          <Ellipse cx="810" cy="5" rx="210" ry="100" fill="#58b843"/>
          <Ellipse cx="760" cy="-15" rx="150" ry="85" fill="#66c64a"/>
          <Cloud x={850} y={245} s={1}/>
        </Svg>
      </View>

      <View style={{position:'absolute',left:0,right:0,bottom:0,aspectRatio:942/1269}}>
        <Svg width="100%" height="100%" viewBox="0 0 942 1269">
          <Cloud x={50} y={585} s={0.9}/>
          <Cloud x={880} y={600} s={0.6}/>

          <Ellipse cx="150" cy="760" rx="300" ry="150" fill="#9ad95f"/>
          <Ellipse cx="640" cy="810" rx="420" ry="120" fill="#6cc13a"/>
          <Ellipse cx="900" cy="770" rx="200" ry="110" fill="#5fb832"/>

          {[0,1,2,3,4,5,6,7,8,9,10].map((i)=>{
            const x=-10+i*90;
            return(
              <G key={i}>
                <Polygon points={`${x},730 ${x+33},698 ${x+66},730`} fill="#f0b563" stroke="#c98a3e" strokeWidth="3"/>
                <Rect x={x} y="730" width="66" height="105" fill="#f0b563" stroke="#c98a3e" strokeWidth="3"/>
              </G>
            );
          })}
          <Rect x="0" y="760" width="942" height="20" fill="#f4c27a" stroke="#c98a3e" strokeWidth="3"/>
          <Rect x="0" y="808" width="942" height="16" fill="#f4c27a" stroke="#c98a3e" strokeWidth="3"/>

          <G>
            <Rect x="845" y="190" width="80" height="18" rx="4" fill="#e8903a"/>
            <Polygon points="852,208 918,208 910,250 860,250" fill="#f0a050"/>
            <G fill="#4cb04a">
              <Ellipse cx="885" cy="145" rx="20" ry="58" transform="rotate(-28 885 198)"/>
              <Ellipse cx="885" cy="140" rx="20" ry="62" fill="#3a9a3c"/>
              <Ellipse cx="885" cy="145" rx="20" ry="58" transform="rotate(28 885 198)"/>
            </G>
            <Rect x="780" y="250" width="162" height="575" fill="#eaa24f"/>
            <Rect x="796" y="266" width="146" height="545" fill="#dc9d4f"/>
            <Rect x="780" y="440" width="162" height="16" fill="#f2b866"/>
            <Rect x="780" y="630" width="162" height="16" fill="#f2b866"/>
            <Rect x="780" y="250" width="162" height="16" fill="#f2b866"/>
            <Rect x="810" y="310" width="36" height="130" fill="#2a9d9d"/>
            <Rect x="850" y="290" width="34" height="150" fill="#f06ba8"/>
            <Rect x="888" y="315" width="40" height="125" fill="#8a63da"/>
            <Rect x="805" y="515" width="30" height="115" fill="#e5484d"/>
            <Rect x="840" y="490" width="24" height="140" fill="#3b82e0"/>
            <Rect x="868" y="510" width="38" height="120" fill="#4caf50"/>
            <Rect x="810" y="695" width="34" height="120" fill="#f5c518"/>
            <Rect x="848" y="665" width="40" height="150" fill="#2c6fdc"/>
          </G>

          <Sprout x={10} y={740} s={1}/>

          <Path d="M0 885 C140 830 300 855 470 845 C650 833 800 805 942 785 L942 1269 L0 1269 Z" fill="#74d13c"/>
          <Ellipse cx="300" cy="930" rx="220" ry="26" fill="#86dc4a" opacity="0.5"/>

          <Ellipse cx="62" cy="1145" rx="68" ry="40" fill="#9b9b9b"/>
          <Ellipse cx="55" cy="1135" rx="50" ry="26" fill="#b4b4b4"/>
          <Ellipse cx="880" cy="1145" rx="68" ry="40" fill="#9b9b9b"/>
          <Ellipse cx="888" cy="1135" rx="50" ry="26" fill="#b4b4b4"/>

          <Tuft x="905" y="925"/><Tuft x="910" y="1050"/><Tuft x="20" y="1040"/>
          <Tuft x="100" y="1260"/><Tuft x="340" y="1260"/><Tuft x="580" y="1260"/><Tuft x="820" y="1260"/>
          <Flower x="885" y="815" s={0.8}/>
          <Flower x="200" y="1225" s={0.95}/>
          <Flower x="735" y="1225" s={0.95}/>
        </Svg>
      </View>
    </View>
  );
}

/* ---------- chain for the hanging sign / card ---------- */
function Chain({h=28,style}:{h?:number;style?:any}){
  const n=Math.max(2,Math.round(h/8));
  return(
    <Svg pointerEvents="none" width={8} height={h} viewBox={`0 0 12 ${h}`} style={[{position:'absolute'},style]}>
      {Array.from({length:n}).map((_,i)=>(
        <Ellipse key={i} cx="6" cy={7+i*((h-8)/n)} rx="4.5" ry="7" fill="none" stroke="#6b6b6b" strokeWidth="2.5"/>
      ))}
    </Svg>
  );
}

/* ---------- double arrow (skip icon) ---------- */
function DoubleArrow({s}:{s:number}){
  return(
    <Svg width={s} height={s} viewBox="0 0 100 100">
      <Polygon points="10,15 52,50 10,85" fill="#5a1418" stroke="#5a1418" strokeWidth="6" strokeLinejoin="round"/>
      <Polygon points="50,15 92,50 50,85" fill="#5a1418" stroke="#5a1418" strokeWidth="6" strokeLinejoin="round"/>
    </Svg>
  );
}

/* =========================================================
   SCREEN
========================================================= */

export default function BTLevel28Screen({playerId,hints=0,setHints,onExit,onComplete}:Props){
  const {width,height}=useWindowDimensions();
  const cardW=Math.floor(clamp(width-48,260,440));      // notebook card width
  const imgS=Math.floor(clamp(Math.min(cardW*0.5,height*0.18),90,200)); // egg size
  const kbW=Math.min(width,460)-16;
  const GAP=5;
  const kw=Math.floor((kbW-GAP*9)/10);

  const [view,setView]=useState<Level28View|null>(null);
  const [loadErr,setLoadErr]=useState('');
  const [msg,setMsg]=useState('');
  const [typed,setTyped]=useState('');
  const [solved,setSolved]=useState('');
  const [done,setDone]=useState(false);
  const [result,setResult]=useState<Level28Result|null>(null);
  const [confirmSkip,setConfirmSkip]=useState(false);
  const [clueOpen,setClueOpen]=useState(false);
  const [clues,setClues]=useState<string[]>([]);

  const shake=useRef(new Animated.Value(0)).current;
  const sway=useRef(new Animated.Value(0)).current;
  const pop=useRef(new Animated.Value(0)).current;
  const busy=useRef(false);
  const timers=useRef<any[]>([]);
  const msgTimer=useRef<any>(null);
  const later=(fn:()=>void,ms:number)=>{timers.current.push(setTimeout(fn,ms))};

  const swayR=sway.interpolate({inputRange:[0,1],outputRange:['-1.5deg','1.5deg']});

  const flash=(m:string)=>{
    setMsg(m);clearTimeout(msgTimer.current);
    msgTimer.current=setTimeout(()=>setMsg(''),2600);
  };
  const doShake=()=>Animated.sequence([10,-10,6,-6,0].map(v=>
    Animated.timing(shake,{toValue:v,duration:55,useNativeDriver:true}))).start();

  // 1. open the level: backend creates a session in SQL and sends the question
  const load=useCallback(()=>{
    setLoadErr('');setView(null);
    startLevel28(playerId)
      .then(v=>{
        setView(v);setTyped('');setSolved('');setDone(false);setResult(null);setClues([]);
        if(setHints&&typeof v.hints==='number')setHints(v.hints);
      })
      .catch((e:any)=>setLoadErr(e.message||'Cannot reach the server'));
  },[playerId]);                                   // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(()=>{
    load();
    return()=>{timers.current.forEach(clearTimeout);clearTimeout(msgTimer.current)};
  },[load]);

  // sign sway
  useEffect(()=>{
    const a=Animated.loop(Animated.sequence([
      Animated.timing(sway,{toValue:1,duration:1800,easing:Easing.inOut(Easing.sin),useNativeDriver:true}),
      Animated.timing(sway,{toValue:0,duration:1800,easing:Easing.inOut(Easing.sin),useNativeDriver:true}),
    ]));
    a.start();
    return()=>{a.stop()};
  },[]);

  useEffect(()=>{
    if(result)Animated.spring(pop,{toValue:1,friction:5,tension:70,useNativeDriver:true}).start();
  },[result]);

  // 2. send the word; the backend checks it and saves the attempt
  const submit=async(word:string)=>{
    if(!word||busy.current||done||!view)return;
    busy.current=true;
    try{
      const r=await answerLevel28({sessionId:view.sessionId,playerId,answer:word});
      if(typeof r.hints==='number'&&setHints)setHints(r.hints);
      if(r.correct){
        setSolved(r.word||word);setDone(true);setConfirmSkip(false);
        later(()=>setResult(r),1300);
      }else{
        doShake();flash('Not quite. Try again!');
        later(()=>setTyped(''),600);
      }
    }catch(e:any){
      flash(e.message||'Network error');
      later(()=>setTyped(''),600);
    }finally{busy.current=false}
  };

  // magnifier: costs 25, the popup always shows the one fixed hint
  const onHint=async()=>{
    if(done||!view||busy.current)return;
    setConfirmSkip(false);
    busy.current=true;
    try{
      const r=await hintLevel28({sessionId:view.sessionId,playerId});
      if(typeof r.hints==='number'&&setHints)setHints(r.hints);
      setClues([HINT_TEXT]);
      setClueOpen(true);
    }catch(e:any){
      if(e.status===400&&clues.length)setClueOpen(true);
      flash(e.status===402?'Not enough hints':e.message||'Network error');
    }finally{busy.current=false}
  };

  // video reward: only adds hints
  const onReward=async()=>{
    if(done||busy.current)return;
    setConfirmSkip(false);
    busy.current=true;
    try{
      const r=await rewardLevel28(playerId);
      setHints&&setHints(r.hints);
      flash('+'+r.added+' hints');
    }catch(e:any){
      flash(e.message||'Network error');
    }finally{busy.current=false}
  };

  // skip (50): tap twice
  const onSkip=async()=>{
    if(done||!view||busy.current)return;
    if(!confirmSkip){
      setConfirmSkip(true);
      flash('Skip costs 50 hints. Tap again to skip.');
      return;
    }
    busy.current=true;
    try{
      const r=await skipLevel28({sessionId:view.sessionId,playerId});
      setHints&&setHints(r.hints||0);
      setDone(true);
      onComplete?onComplete(r):onExit();
    }catch(e:any){
      setConfirmSkip(false);
      flash(e.status===402?'Not enough hints':e.message||'Network error');
    }finally{busy.current=false}
  };

  // keyboard press; when every letter box is full the word is sent automatically
  const onKey=(k:string)=>{
    if(done||busy.current||!view)return;
    setConfirmSkip(false);
    if(k===BACK){setTyped(x=>x.slice(0,-1));return}
    if(typed.length>=view.length)return;
    const next=typed+k;
    setTyped(next);
    if(next.length===view.length)submit(next);
  };

  /* ---------- header (same as Level 2) ---------- */
  const header=(
    <View style={st.topBar}>
      <View style={st.leftBtns}>
        <TouchableOpacity style={st.woodBtn} activeOpacity={0.85} onPress={onExit}>
          <Icon n="home" s={20}/>
        </TouchableOpacity>
        <TouchableOpacity style={st.woodBtn} activeOpacity={0.85}>
          <Icon n="gear" s={21}/>
        </TouchableOpacity>
      </View>

      <Animated.View style={[st.signWrap,{transform:[{rotate:swayR}]}]}>
        <Chain h={30} style={{left:24,top:-6}}/>
        <Chain h={30} style={{right:24,top:-6}}/>
        <View style={st.sign}>
          <Text style={st.signArrow}>{'<'}</Text>
          <Text style={st.signT}>LEVEL 28</Text>
          <Text style={st.signArrow}>{'>'}</Text>
        </View>
      </Animated.View>

      <View style={st.pillWrap}>
        <View style={st.pill}>
          <Text style={st.pillT} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7}>{hints??0}</Text>
        </View>
        <View style={st.pillBulb}><Icon n="bulb" s={22}/></View>
      </View>
    </View>
  );

  /* ---------- loading / error ---------- */
  if(loadErr||!view){
    return <Stage bg={SKY}><View style={st.root}>
      <Garden/>
      {header}
      <View style={st.centerMsg}>
        {loadErr?<>
          <Text style={st.err}>{loadErr}</Text>
          <TouchableOpacity style={st.retry} onPress={load}><Text style={st.retryT}>Try again</Text></TouchableOpacity>
          <TouchableOpacity onPress={onExit}><Text style={st.back}>Back</Text></TouchableOpacity>
        </>:<>
          <ActivityIndicator size="large" color={NAVY}/>
          <Text style={st.load}>Loading level 28...</Text>
        </>}
      </View>
    </View></Stage>;
  }

  const letters=(solved||typed).split('');

  return <Stage bg={SKY}><View style={st.root}>
    <Garden/>
    {header}

    {/* question pill (same place as Level 2) */}
    <View style={st.qWrap}>
      <View style={st.qPill}>
        <Text style={st.qArrow}>{'<'}</Text>
        <Text style={[st.q,msg?{color:'#c0392b'}:null]}>{msg||view.title}</Text>
        <Text style={st.qArrow}>{'>'}</Text>
      </View>
    </View>

    <View style={st.center}>
      <Animated.View style={{transform:[{translateX:shake}]}}>
        <View style={{width:cardW}}>
          {/* chains holding the card */}
          <Chain h={34} style={{left:22,top:-26}}/>
          <Chain h={34} style={{right:22,top:-26}}/>

          <View style={st.paper}>
            {/* spiral holes */}
            <View style={st.holes}>
              {Array.from({length:8}).map((_,i)=><View key={i} style={st.hole}/>)}
            </View>

            {/* picture */}
            <View style={{height:imgS,alignItems:'center',justifyContent:'center',marginTop:4}}>
              {EGG_IMG
                ?<Image source={EGG_IMG} style={{width:imgS,height:imgS}} resizeMode="contain"/>
                :<CrackingEgg s={imgS}/>}
            </View>

            {/* answer line: the letters you tap appear on the line */}
            <View style={[st.ansLine,solved?st.ansLineOk:null]}>
              <Text style={[st.ansT,solved?{color:'#2e9e47'}:null]}>{letters.join(' ')||' '}</Text>
            </View>
          </View>
        </View>
      </Animated.View>
    </View>

    {/* keyboard */}
    <View style={st.kb}>
      {KEY_ROWS.map((r,ri)=>
        <View key={ri} style={[st.kbRow,{gap:GAP}]}>
          {r.map(k=>{
            const back=k===BACK;
            return <TouchableOpacity key={k} activeOpacity={0.8} disabled={done} onPress={()=>onKey(k)}
              style={[st.key,{width:kw,height:Math.max(38,kw+6)},back&&st.keyBack]}>
              <Text style={[st.keyT,{fontSize:Math.max(16,Math.round(kw*0.55))}]}>{k}</Text>
            </TouchableOpacity>;
          })}
        </View>)}
    </View>

    {/* bottom wooden panel (same as Level 2) */}
    <View style={st.panel}>
      <View style={[st.plank,{top:14,left:28,right:28}]}/>
      <View style={[st.plank,{top:56,left:22,right:22}]}/>
      <View style={[st.plank,{bottom:12,left:28,right:28}]}/>
      <View style={[st.screw,{left:12,top:12}]}/>
      <View style={[st.screw,{right:12,top:12}]}/>
      <View style={[st.screw,{left:12,bottom:12}]}/>
      <View style={[st.screw,{right:12,bottom:12}]}/>

      <View style={st.btnCol}>
        <TouchableOpacity style={[st.circleBtn,{backgroundColor:LIME,borderColor:LIME_RING}]} activeOpacity={0.85} onPress={onHint}>
          <Icon n="search" s={28}/>
        </TouchableOpacity>
        <View style={st.badge}><Icon n="bulb" s={15}/><Text style={st.badgeT}>25</Text></View>
      </View>

      <View style={st.btnCol}>
        <TouchableOpacity style={[st.circleBtn,{backgroundColor:'#f7ebd4',borderColor:'#fbf3e3'}]} activeOpacity={0.85} onPress={onReward}>
          <Icon n="film" s={32}/>
        </TouchableOpacity>
        <View style={st.badge}><Coin s={12}/><Text style={st.badgeT}>+75</Text></View>
      </View>

      <View style={st.btnCol}>
        <TouchableOpacity style={[st.circleBtn,{backgroundColor:RED,borderColor:'#fbf3e3'}]} activeOpacity={0.85} onPress={onSkip}>
          <DoubleArrow s={30}/>
        </TouchableOpacity>
        <View style={st.badge}><Icon n="bulb" s={15}/><Text style={st.badgeT}>50</Text></View>
      </View>
    </View>

    {/* HINTS popup */}
    {clueOpen&&<View style={st.overlay}>
      <View style={st.clueCard}>
        <TouchableOpacity style={st.closeBtn} activeOpacity={0.85} onPress={()=>setClueOpen(false)}>
          <Icon n="cross" s={20}/>
        </TouchableOpacity>
        <Text style={st.clueTitle}>HINTS</Text>
        {clues.map((c,i)=>
          <View key={i} style={[st.clueRow,st.clueRowOpen]}>
            <View style={st.clueNum}><Text style={st.clueNumT}>{i+1}</Text></View>
            <View style={{flex:1}}>
              <Text style={st.clueHead}>{'Hint '+(i+1)}</Text>
              <Text style={st.clueBody}>{c}</Text>
            </View>
          </View>)}
      </View>
    </View>}

    {/* result card */}
    {!!result&&<View style={st.overlay}>
      <Animated.View style={[st.card,{opacity:pop,transform:[{scale:pop.interpolate({inputRange:[0,1],outputRange:[0.6,1]})}]}]}>
        <Text style={st.cardTitle}>Level complete!</Text>
        <Text style={st.cardMsg}>{result.message}</Text>
        <View style={st.stars}>{[1,2,3].map(s=><BigStar key={s} s={46} on={s<=(result.stars||0)}/>)}</View>
        <Text style={st.cardScore}>Score {result.score}</Text>
        <TouchableOpacity style={st.next} activeOpacity={0.85} onPress={()=>onComplete?onComplete(result):onExit()}>
          <Text style={st.nextT}>NEXT</Text>
        </TouchableOpacity>
      </Animated.View>
    </View>}
  </View></Stage>;
}

/* =========================================================
   STYLES
========================================================= */

const st=StyleSheet.create({
  root:{flex:1,backgroundColor:SKY,overflow:'hidden'},

  topBar:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',paddingHorizontal:12,paddingTop:14},
  leftBtns:{flexDirection:'row',gap:8},
  woodBtn:{width:40,height:40,borderRadius:20,backgroundColor:YEL_BTN,borderWidth:2.5,borderColor:YEL_BTN_D,alignItems:'center',justifyContent:'center',elevation:3},
  signWrap:{alignItems:'center',justifyContent:'center',paddingTop:14},
  sign:{flexDirection:'row',alignItems:'center',gap:8,paddingHorizontal:16,height:44,borderRadius:6,backgroundColor:'#bd6b29',borderWidth:3,borderColor:WOOD_DD,elevation:3},
  signT:{fontFamily:FONT,fontSize:22,fontWeight:'900',color:'#fff',letterSpacing:0.5},
  signArrow:{fontFamily:FONT,fontSize:22,fontWeight:'900',color:'#ffc533'},

  // hint counter (small, fixed size)
  pillWrap:{width:64,height:44,justifyContent:'center',alignItems:'center'},
  pill:{width:64,height:28,borderRadius:14,backgroundColor:CREAM,borderWidth:1.5,borderStyle:'dashed',borderColor:'#d8c8a8',justifyContent:'center',alignItems:'center',paddingHorizontal:4,elevation:3},
  pillT:{fontFamily:FONT,fontSize:15,fontWeight:'900',color:'#1b1b1b',textAlign:'center'},
  pillBulb:{position:'absolute',right:-6,top:-4},

  // question pill
  qWrap:{alignItems:'center',marginTop:12,paddingHorizontal:12},
  qPill:{flexDirection:'row',alignItems:'center',gap:8,backgroundColor:CREAM,borderRadius:32,borderWidth:2.5,borderColor:CREAM_BORDER,paddingVertical:10,paddingHorizontal:14,maxWidth:400,elevation:3},
  qArrow:{fontFamily:FONT,fontSize:26,fontWeight:'900',color:ARROW},
  q:{flexShrink:1,fontFamily:SERIF,fontSize:17,fontStyle:'italic',color:'#17307a',textAlign:'center'},

  center:{flex:1,alignItems:'center',justifyContent:'center',paddingHorizontal:8,paddingTop:26},
  centerMsg:{flex:1,alignItems:'center',justifyContent:'center',paddingHorizontal:24},

  // hanging notebook card
  paper:{backgroundColor:'#faefdc',borderRadius:30,borderWidth:5,borderColor:'#e8943a',paddingHorizontal:16,paddingTop:14,paddingBottom:16,alignItems:'center',elevation:5},
  holes:{flexDirection:'row',justifyContent:'space-between',alignSelf:'stretch',marginBottom:6,paddingHorizontal:10},
  hole:{width:14,height:14,borderRadius:7,backgroundColor:'#c98a3e'},

  ansLine:{alignSelf:'stretch',marginTop:10,marginHorizontal:12,minHeight:56,alignItems:'center',justifyContent:'flex-end',
    borderBottomWidth:4,borderStyle:'dashed',borderColor:NAVY},
  ansLineOk:{borderColor:GREEN_OK},
  ansT:{fontFamily:FONT,fontSize:38,fontWeight:'900',color:NAVY,letterSpacing:4,paddingBottom:2},

  // keyboard (same cream keys as Level 2)
  kb:{alignItems:'center',gap:7,marginBottom:136},
  kbRow:{flexDirection:'row',justifyContent:'center'},
  key:{borderRadius:10,borderWidth:2.5,borderColor:'#e3c88f',backgroundColor:'#fbf0d8',alignItems:'center',justifyContent:'center',elevation:3},
  keyBack:{backgroundColor:'#ffd9d9'},
  keyT:{fontFamily:FONT,fontWeight:'900',color:NAVY},

  // bottom wooden panel (solid wood, plank lines, corner rivets)
  panel:{
    position:'absolute',left:14,right:14,bottom:14,height:116,borderRadius:34,
    backgroundColor:WOOD,borderWidth:5,borderColor:WOOD_D,
    flexDirection:'row',alignItems:'flex-start',justifyContent:'space-around',paddingTop:10,elevation:6,
  },
  plank:{position:'absolute',height:2,borderRadius:2,backgroundColor:'#d58f3a',opacity:0.7},
  screw:{position:'absolute',width:7,height:7,borderRadius:4,backgroundColor:WOOD_DD},
  btnCol:{alignItems:'center'},
  circleBtn:{width:60,height:60,borderRadius:30,borderWidth:5,alignItems:'center',justifyContent:'center',elevation:6},
  badge:{flexDirection:'row',alignItems:'center',justifyContent:'center',gap:3,marginTop:5,minWidth:62,paddingHorizontal:10,height:26,borderRadius:13,backgroundColor:BADGE},
  badgeT:{fontFamily:FONT,fontSize:14,fontWeight:'900',color:'#fff'},

  overlay:{...StyleSheet.absoluteFillObject,backgroundColor:'rgba(10,25,60,0.5)',alignItems:'center',justifyContent:'center',zIndex:50,elevation:50},

  // HINTS popup (same as Level 22)
  clueCard:{width:'86%',maxWidth:360,backgroundColor:CREAM,borderColor:WOOD_D,borderWidth:6,borderRadius:28,paddingHorizontal:18,paddingTop:18,paddingBottom:10},
  clueTitle:{fontFamily:FONT,fontSize:28,fontWeight:'900',color:NAVY,textAlign:'center',marginBottom:14},
  closeBtn:{position:'absolute',top:-4,right:-4,width:38,height:38,borderRadius:19,backgroundColor:WOOD,borderWidth:3,borderColor:WOOD_D,alignItems:'center',justifyContent:'center',zIndex:2},
  clueRow:{flexDirection:'row',alignItems:'center',gap:14,borderRadius:22,borderWidth:2.5,paddingVertical:14,paddingHorizontal:14,marginBottom:12},
  clueRowOpen:{backgroundColor:'#fff',borderColor:GREEN_OK},
  clueNum:{width:52,height:52,borderRadius:26,backgroundColor:'#bd6b29',alignItems:'center',justifyContent:'center'},
  clueNumT:{fontFamily:FONT,fontSize:28,fontWeight:'900',color:'#fff'},
  clueHead:{fontFamily:FONT,fontSize:20,fontWeight:'900',color:'#bd6b29'},
  clueBody:{fontFamily:SERIF,fontSize:16,fontStyle:'italic',color:'#17307a',marginTop:2},

  // result card
  card:{width:'82%',maxWidth:380,alignItems:'center',backgroundColor:CREAM,borderWidth:6,borderColor:WOOD_D,borderRadius:28,padding:20},
  cardTitle:{fontFamily:FONT,fontSize:28,fontWeight:'900',color:NAVY},
  cardMsg:{fontFamily:SERIF,fontSize:17,fontStyle:'italic',color:'#17307a',textAlign:'center',marginTop:6},
  stars:{flexDirection:'row',gap:6,marginTop:14},
  cardScore:{fontFamily:FONT,fontSize:22,fontWeight:'900',color:'#bd6b29',marginTop:10},
  next:{marginTop:18,minWidth:170,height:56,borderRadius:28,backgroundColor:LIME,borderWidth:3,borderColor:'#1b1b1b',alignItems:'center',justifyContent:'center'},
  nextT:{fontFamily:FONT,fontSize:26,fontWeight:'900',color:'#1b1b1b'},

  load:{fontFamily:FONT,fontSize:22,color:NAVY,marginTop:12},
  err:{fontFamily:FONT,fontSize:18,color:NAVY,textAlign:'center',paddingHorizontal:24},
  retry:{marginTop:16,paddingHorizontal:28,paddingVertical:10,borderRadius:22,backgroundColor:LIME,borderWidth:3,borderColor:'#1b1b1b'},
  retryT:{fontFamily:FONT,fontSize:20,fontWeight:'900',color:'#1b1b1b'},
  back:{fontFamily:FONT,fontSize:16,color:NAVY,marginTop:14,textDecorationLine:'underline'},
});