
import React,{useEffect,useRef,useState} from 'react';
import {View,Text,TouchableOpacity,Animated,StyleSheet,ScrollView,Modal} from 'react-native';
import * as api from './api';
import * as L from './Btlevel37api';
import {Icon} from './Art';
import {F,INK,Stage} from './BTShared';
import {Brothers,Mat} from './Btlevel37art';

const NAVY='#10245e',CREAM='#fbf1dc',SKY='#4fb0f2';
const WOOD='#a8601f',WOOD_L='#d98b3d',WOOD_D='#7a4012';
const LEVEL=37,SKIP_COST=50;
const HINTS=['Count all the children, including their sisters.'];

const Cloud=({style,w=90}:any)=>(
  <View pointerEvents="none" style={[{position:'absolute',width:w,height:w*0.4},style]}>
    <View style={{position:'absolute',bottom:0,left:0,right:0,height:w*0.28,borderRadius:w,backgroundColor:'#fff'}}/>
    <View style={{position:'absolute',bottom:w*0.14,left:w*0.18,width:w*0.38,height:w*0.38,borderRadius:w,backgroundColor:'#fff'}}/>
    <View style={{position:'absolute',bottom:w*0.14,left:w*0.46,width:w*0.3,height:w*0.3,borderRadius:w,backgroundColor:'#fff'}}/>
  </View>
);

const Fence=()=>(
  <View pointerEvents="none" style={s.fence}>
    <View style={s.rail1}/><View style={s.rail2}/>
    <View style={s.pickets}>
      {Array.from({length:12}).map((_,i)=><View key={i} style={s.picket}/>)}
    </View>
  </View>
);

const Shelf=()=>(
  <View pointerEvents="none" style={s.shelf}>
    <View style={s.shelfRow}>
      {['#2fa59b','#e8508a','#8a55d6'].map((c,i)=><View key={i} style={[s.book,{backgroundColor:c,height:34+i*4}]}/>)}
    </View>
    <View style={s.shelfBoard}/>
    <View style={s.shelfRow}>
      {['#e0463c','#2a7fd1','#47b34a'].map((c,i)=><View key={i} style={[s.book,{backgroundColor:c,height:40-i*3}]}/>)}
    </View>
    <View style={s.shelfBoard}/>
    <View style={s.shelfRow}>
      {['#f2c230','#2a7fd1','#e8a23c'].map((c,i)=><View key={i} style={[s.book,{backgroundColor:c,height:36+i*2}]}/>)}
    </View>
  </View>
);

const Backdrop=()=>(
  <>
    <View pointerEvents="none" style={s.hillA}/>
    <View pointerEvents="none" style={s.hillB}/>
    <Cloud w={90} style={{right:20,top:90}}/>
    <Cloud w={70} style={{left:-10,top:330}}/>
    <Shelf/>
    <Fence/>
    <View pointerEvents="none" style={s.grass}/>
  </>
);

export default function BTLevel37Screen({playerId,hints,setHints,onExit,onComplete}:any){
  const [lv,setLv]=useState<L.Level37|null>(null);
  const [count,setCount]=useState(0);
  const [ov,setOv]=useState<string|null>(null);
  const [note,setNote]=useState('');
  const [done,setDone]=useState(false);
  const [hintOpen,setHintOpen]=useState(false);
  const busy=useRef(false);
  const shake=useRef(new Animated.Value(0)).current;
  const bal=Number(hints)||0;

  const flash=(m:string,ms=1800)=>{setNote(m);setTimeout(()=>setNote(''),ms)};
  const doShake=()=>Animated.sequence([10,-10,6,-6,0].map(v=>Animated.timing(shake,{toValue:v,duration:55,useNativeDriver:true}))).start();

  useEffect(()=>{L.getLevel().then(setLv).catch(()=>flash('Cannot load level 37',3000))},[]);

  // SUBMIT -> backend checks the answer (6) and saves the attempt in the database
  const submit=async()=>{
    if(busy.current||done)return;
    busy.current=true;
    try{
      const r=await L.submit(playerId,count);
      if(r.correct){setOv('check');setDone(true);flash(r.message,2500);setTimeout(()=>onComplete({...r,attempts:r.attempts}),1200)}
      else{doShake();setOv('cross');flash(r.message);setTimeout(()=>setOv(null),800)}
    }catch(e){flash('Network error')}
    finally{busy.current=false}};

  // HINT -> backend call (cost/validation), then open the HINTS popup
  const clue=async()=>{
    if(busy.current||done)return;
    busy.current=true;
    try{await L.getClue(playerId);setHintOpen(true)}
    catch(e:any){flash(e?.message||'Network error')}
    finally{busy.current=false}};

  const video=async()=>{
    if(busy.current)return;
    busy.current=true;
    try{const r=await api.reward(playerId,'video');setHints(r.hints)}catch(e){}
    finally{busy.current=false}};

  const skip=async()=>{
    if(busy.current||done)return;
    if(bal<SKIP_COST){flash('Need '+SKIP_COST+' hints. You have '+bal+'.');return}
    busy.current=true;
    try{const r=await api.skip(LEVEL,playerId);setHints(typeof r?.hints==='number'?r.hints:bal-SKIP_COST);setDone(true);onComplete({...r,skipped:true,attempts:1})}
    catch(e:any){flash(e?.message||'Network error')}
    finally{busy.current=false}};

  if(!lv)return <Stage bg={SKY}><View style={s.wall}><Backdrop/><Text style={s.load}>{note||'Loading level 37...'}</Text></View></Stage>;

  return <Stage bg={SKY}><View style={s.wall}>
    <Backdrop/>
    <ScrollView contentContainerStyle={s.content} showsVerticalScrollIndicator={false}>

      <View style={s.top}>
        <View style={s.topL}>
          <TouchableOpacity style={s.round} onPress={onExit}><Icon n="home" s={20}/></TouchableOpacity>
          <TouchableOpacity style={s.round}><Icon n="gear" s={20}/></TouchableOpacity>
        </View>
        <View style={s.signWrap}>
          <View style={s.chains}><View style={s.chain}/><View style={s.chain}/></View>
          <View style={s.sign}>
            <Text style={s.arrow}>{'<'}</Text>
            <Text style={s.signt}>{'LEVEL '+lv.level}</Text>
            <Text style={s.arrow}>{'>'}</Text>
          </View>
        </View>
        <View style={s.bpill}><Text style={s.bpt}>{hints}</Text><View style={s.bulb}><Icon n="bulb" s={32}/></View></View>
      </View>

      <View style={s.qBox}><Text style={s.q}>{lv.question}</Text></View>

      <Animated.View style={{alignItems:'center',marginTop:10,transform:[{translateX:shake}]}}>
        <Brothers w={270}/>
      </Animated.View>

      <View style={s.crow}>
        <TouchableOpacity style={s.cbtn} disabled={done} onPress={()=>setCount(c=>Math.max(lv.min,c-1))}><Text style={s.cbt}>−</Text></TouchableOpacity>
        <View style={s.cnumBox}><Text style={s.cnum}>{count}</Text>{!!ov&&<View pointerEvents="none" style={s.cov}><Icon n={ov} s={56}/></View>}</View>
        <TouchableOpacity style={s.cbtn} disabled={done} onPress={()=>setCount(c=>Math.min(lv.max,c+1))}><Text style={s.cbt}>+</Text></TouchableOpacity>
      </View>

      <TouchableOpacity style={s.submit} disabled={done} onPress={submit}><Text style={s.subt}>SUBMIT</Text></TouchableOpacity>

      <Text style={s.note}>{note}</Text>

      <View style={s.panel}>
        <Mat onClue={clue} onVideo={video} onSkip={skip} disabled={done} skipCost={SKIP_COST}/>
      </View>
    </ScrollView>

    {/* HINTS POPUP */}
    <Modal visible={hintOpen} transparent animationType="fade" onRequestClose={()=>setHintOpen(false)}>
      <View style={s.overlay}>
        <View style={s.modal}>
          <View style={s.mHead}>
            <Text style={s.mTitle}>HINTS</Text>
            <TouchableOpacity style={s.mClose} onPress={()=>setHintOpen(false)} activeOpacity={0.8}>
              <Text style={s.mX}>✕</Text>
            </TouchableOpacity>
          </View>
          {HINTS.map((h,i)=>(
            <View key={i} style={s.hCard}>
              <View style={s.hNum}><Text style={s.hNumT}>{i+1}</Text></View>
              <View style={{flex:1}}>
                <Text style={s.hTitle}>{'Hint '+(i+1)}</Text>
                <Text style={s.hText}>{h}</Text>
              </View>
            </View>
          ))}
        </View>
      </View>
    </Modal>
  </View></Stage>;
}

const s=StyleSheet.create({
  wall:{flex:1,backgroundColor:SKY,overflow:'hidden'},
  content:{flexGrow:1,paddingTop:34},

  // background scenery
  hillA:{position:'absolute',top:-70,left:-40,width:230,height:110,borderRadius:115,backgroundColor:'#6cbf3c'},
  hillB:{position:'absolute',top:-80,right:-50,width:260,height:120,borderRadius:130,backgroundColor:'#58ad2f'},
  grass:{position:'absolute',left:0,right:0,bottom:0,height:'22%',backgroundColor:'#7ccb43'},
  fence:{position:'absolute',left:0,right:0,bottom:'20%',height:70},
  rail1:{position:'absolute',left:0,right:0,top:24,height:7,backgroundColor:'#e3a04e'},
  rail2:{position:'absolute',left:0,right:0,top:46,height:7,backgroundColor:'#e3a04e'},
  pickets:{flexDirection:'row',justifyContent:'space-around',alignItems:'flex-end',height:70},
  picket:{width:22,height:64,backgroundColor:'#f2b866',borderTopLeftRadius:11,borderTopRightRadius:11,borderWidth:2,borderColor:'#d98b3d'},
  shelf:{position:'absolute',right:0,bottom:'20%',width:76,backgroundColor:'#f0a85a',borderWidth:3,borderColor:'#d98b3d',paddingVertical:4,paddingHorizontal:3},
  shelfRow:{flexDirection:'row',alignItems:'flex-end',justifyContent:'center',gap:2},
  book:{width:14,borderRadius:2},
  shelfBoard:{height:5,backgroundColor:'#d98b3d',marginVertical:2},

  load:{fontFamily:F,fontSize:22,color:NAVY,textAlign:'center',marginTop:200},

  // top bar
  top:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',paddingHorizontal:10},
  topL:{flexDirection:'row',gap:6,minWidth:84},
  round:{width:34,height:34,borderRadius:17,backgroundColor:'#ffbf2f',borderWidth:2,borderColor:'#e08d12',alignItems:'center',justifyContent:'center'},
  signWrap:{alignItems:'center'},
  chains:{flexDirection:'row',gap:70,marginTop:-26,height:26},
  chain:{width:3,height:26,backgroundColor:'#7a7a7a',borderRadius:2},
  sign:{flexDirection:'row',alignItems:'center',gap:8,backgroundColor:WOOD,borderWidth:3,borderColor:WOOD_L,borderRadius:8,paddingHorizontal:14,paddingVertical:6,elevation:6},
  signt:{fontFamily:F,fontSize:22,fontWeight:'bold',color:'#fff'},
  arrow:{fontFamily:F,fontSize:18,fontWeight:'bold',color:'#ffc94d'},
  bpill:{backgroundColor:'#fff',borderRadius:16,height:30,minWidth:70,paddingLeft:12,paddingRight:22,justifyContent:'center',borderWidth:2,borderColor:'#e6e6e6'},
  bpt:{fontFamily:F,fontSize:18,fontWeight:'bold',color:INK},bulb:{position:'absolute',right:-14,top:-8},

  // question (smaller font)
  qBox:{backgroundColor:CREAM,borderRadius:26,borderWidth:2,borderColor:'#f3e3bd',paddingHorizontal:18,paddingVertical:10,marginHorizontal:24,marginTop:18,elevation:3},
  q:{fontFamily:F,fontSize:16,fontStyle:'italic',fontWeight:'600',color:NAVY,textAlign:'center'},

  // counter
  crow:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',alignSelf:'center',width:'74%',backgroundColor:CREAM,borderRadius:40,padding:6,marginTop:10,borderWidth:3,borderColor:WOOD_L,elevation:3},
  cbtn:{width:54,height:54,borderRadius:27,backgroundColor:'#1e9bf0',borderWidth:3,borderColor:'#0d6fb8',alignItems:'center',justifyContent:'center'},
  cbt:{fontFamily:F,fontSize:34,fontWeight:'bold',color:'#fff',lineHeight:40},
  cnumBox:{minWidth:80,alignItems:'center',justifyContent:'center'},cnum:{fontFamily:F,fontSize:48,fontWeight:'900',color:NAVY},
  cov:{position:'absolute',left:0,right:0,top:-6,alignItems:'center'},

  submit:{alignSelf:'center',marginTop:12,backgroundColor:'#a6e22e',borderRadius:40,paddingHorizontal:60,paddingVertical:10,borderWidth:4,borderColor:'#6fb51b',elevation:5},
  subt:{fontFamily:F,fontSize:30,fontWeight:'900',color:NAVY},
  note:{minHeight:26,marginVertical:6,fontFamily:F,fontSize:16,fontWeight:'bold',color:'#c0392b',textAlign:'center',paddingHorizontal:20},

  // wooden bottom panel
  panel:{marginHorizontal:10,marginBottom:24,padding:6,backgroundColor:WOOD_L,borderWidth:4,borderColor:WOOD_D,borderRadius:26,elevation:6},

  // hints popup
  overlay:{flex:1,backgroundColor:'rgba(0,0,0,0.55)',alignItems:'center',justifyContent:'center',paddingHorizontal:18},
  modal:{width:'100%',backgroundColor:'#faf1e4',borderRadius:28,borderWidth:5,borderColor:'#f09a2a',paddingHorizontal:20,paddingTop:16,paddingBottom:22},
  mHead:{alignItems:'center',justifyContent:'center',marginBottom:12,minHeight:44},
  mTitle:{fontFamily:F,fontSize:28,fontWeight:'900',color:NAVY,textAlign:'center'},
  mClose:{position:'absolute',right:-6,top:-4,width:38,height:38,borderRadius:19,backgroundColor:'#ffd64a',borderWidth:3,borderColor:'#3a2a1a',alignItems:'center',justifyContent:'center'},
  mX:{fontSize:20,fontWeight:'900',color:'#e5383b',lineHeight:24},
  hCard:{flexDirection:'row',alignItems:'center',gap:12,backgroundColor:'#fffaf2',borderRadius:20,borderWidth:2,borderColor:'#3ec95a',paddingVertical:12,paddingHorizontal:14,marginBottom:8},
  hNum:{width:52,height:52,borderRadius:26,backgroundColor:'#c06a22',alignItems:'center',justifyContent:'center'},
  hNumT:{fontFamily:F,fontSize:28,fontWeight:'900',color:'#fff'},
  hTitle:{fontFamily:F,fontSize:19,fontWeight:'bold',color:'#c06a22'},
  hText:{fontFamily:'serif',fontSize:16,fontStyle:'italic',fontWeight:'600',color:NAVY,marginTop:2}});