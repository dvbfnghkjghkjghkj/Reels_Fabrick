import React,{useLayoutEffect} from "react";
import {useThree} from "@react-three/fiber";
import {AbsoluteFill, Composition, registerRoot, useCurrentFrame, useVideoConfig} from "remotion";
import {ThreeCanvas} from "@remotion/three";
const clamp=(v:number)=>Math.max(0,Math.min(1,v));
const ease=(v:number)=>{const a=clamp(v);return a*a*(3-2*a);};
type V=[number,number,number];
const Box=({p,s,c}:{p:V,s:V,c:string})=><mesh position={p}><boxGeometry args={s}/><meshStandardMaterial color={c} roughness={.85}/></mesh>;
const skin="#B9825D",shirt="#284D56",pants="#39404D",hair="#352B27",accent="#D9C6A7";
const Cup=()=> <group><mesh><cylinderGeometry args={[.15,.105,.27,24]}/><meshStandardMaterial color="#f5eee2"/></mesh><mesh position={[0,.135,0]}><cylinderGeometry args={[.155,.155,.035,24]}/><meshStandardMaterial color="#343238"/></mesh><mesh position={[0,0,0]}><cylinderGeometry args={[.14,.12,.12,24]}/><meshStandardMaterial color="#a66b3f"/></mesh></group>;
const Ben=({t,walk=0,hold=0,face=0,x=0,z=0,turn=0,jump=0,gesture=0,phone=false,prop="",crouch=0}:{t:number,walk?:number,hold?:number,face?:number,x?:number,z?:number,turn?:number,jump?:number,gesture?:number,phone?:boolean,prop?:string,crouch?:number})=>{
 const walking=Math.sin(t*2*Math.PI*1.45)*walk*.48;
 const reach=hold, lift=hold*.65, react=face;
 const a=-.80*reach-.62*lift-.6*gesture, b=-.35*reach-.68*lift-.4*gesture;
 return <group position={[x,jump-.40*crouch+.05*Math.abs(walking),z]} rotation={[0,turn,0]}>
  <Box p={[0,1.69,0]} s={[.78,.78,.44]} c={shirt}/>
  <Box p={[0,2.13,0]} s={[.30,.15,.29]} c={skin}/>
  <Box p={[0,1.88,.226]} s={[.08,.32,.017]} c={accent}/><Box p={[-.22,1.76,.229]} s={[.16,.16,.022]} c="#38636B"/>
  <group position={[0,2.49,.015]} rotation={[.08*Math.sin(t*5),.09*Math.sin(t*3),-.12*react]}>
   <Box p={[0,0,0]} s={[.69,.66,.61]} c={skin}/><Box p={[0,.34,-.03]} s={[.75,.16,.65]} c={hair}/><Box p={[0,.10,-.255]} s={[.71,.43,.16]} c={hair}/><Box p={[-.18,.25,.25]} s={[.38,.15,.15]} c={hair}/>
   {[-.17,.17].map((e,i)=><group key={i}><Box p={[e,.03,.311]} s={[.069,.095*(1-.45*react),.018]} c="#272524"/><group position={[e,.16+.035*react,.311]} rotation={[0,0,(i?-.22:.22)*react]}><Box p={[0,0,0]} s={[.12,.03,.018]} c={hair}/></group></group>)}
   <Box p={[0,-.14,.312]} s={[.16,.035+.025*react,.018]} c="#694631"/><Box p={[.075,-.12-.04*react,.312]} s={[.035,.053,.018]} c="#694631"/>
  </group>
  {[-1,1].map((side,i)=><group key={side} position={[side*.205,1.215,0]} rotation={[side*walking,0,0]}><Box p={[0,-.425,0]} s={[.36,.85,.39]} c={pants}/><Box p={[0,-.945,.08]} s={[.40,.22,.58]} c="#25272B"/><Box p={[0,-1.07,.08]} s={[.40,.045,.59]} c={accent}/></group>)}
  <group position={[-.55,2.05,0]} rotation={[-walking-.6*gesture,0,-.14*gesture]}><Box p={[0,-.26,0]} s={[.28,.52,.36]} c={shirt}/><Box p={[0,-.65,0]} s={[.26,.27,.32]} c={shirt}/><Box p={[0,-.87,.01]} s={[.27,.19,.34]} c={skin}/></group>
  <group position={[.55,2.05,0]} rotation={[a+walking,0,0]}>
    <Box p={[0,-.26,0]} s={[.28,.52,.36]} c={shirt}/>
    <group position={[0,-.52,0]} rotation={[b,0,0]}><Box p={[0,-.135,0]} s={[.26,.27,.32]} c={shirt}/><Box p={[0,-.35,.01]} s={[.27,.19,.34]} c={skin}/>
    {phone&&<group position={[.10,-.35,.17]} rotation={[-a-b-walking,0,0]}><Box p={[0,0,0]} s={[.20,.32,.045]} c="#223139"/><Box p={[0,0,.026]} s={[.17,.27,.01]} c="#81e4b7"/></group>}{hold>.65&&!phone&&<group position={[.14,-.35,.05]} rotation={[-a-b-walking,0,0]}>{prop==="book"?<Book/>:prop==="tool"?<Driver/>:prop==="paper"?<Manual/>:prop==="screw"?<Screw/>:<Cup/>}</group>}</group>
  </group>
 </group>;
};


const Book=()=> <group><Box p={[0,0,0]} s={[.33,.43,.09]} c="#9a4f42"/><Box p={[0,0,.012]} s={[.29,.37,.09]} c="#efe4c8"/><Box p={[0,0,.062]} s={[.33,.43,.025]} c="#b45445"/><Box p={[0,.11,.08]} s={[.21,.045,.009]} c="#f8dca6"/></group>;
const Driver=()=> <group rotation={[0,0,Math.PI/2]}><mesh><cylinderGeometry args={[.065,.065,.37,16]}/><meshStandardMaterial color="#d47a35"/></mesh><mesh position={[0,.30,0]}><cylinderGeometry args={[.023,.023,.24,12]}/><meshStandardMaterial color="#aebbc3" metalness={.5}/></mesh></group>;
const Screw=()=> <group><mesh><cylinderGeometry args={[.034,.018,.28,14]}/><meshStandardMaterial color="#a7b3b8" metalness={.75}/></mesh><mesh position={[0,.155,0]}><cylinderGeometry args={[.085,.085,.045,20]}/><meshStandardMaterial color="#c0c6c8" metalness={.6}/></mesh>{Array.from({length:6},(_,i)=><mesh key={i} position={[0,-.11+i*.04,0]} rotation={[Math.PI/2,0,0]}><torusGeometry args={[.036,.009,6,14]}/><meshStandardMaterial color="#6e7c84"/></mesh>)}<Box p={[0,.18,0]} s={[.125,.008,.025]} c="#4f5c60"/></group>;
const Manual=()=> <group><Box p={[0,0,0]} s={[.83,.63,.03]} c="#fff5df"/><Box p={[-.19,.16,.022]} s={[.15,.13,.012]} c="#bd8f65"/>{[-.22,-.16].map(x=><Box key={x} p={[x,.18,.031]} s={[.025,.028,.012]} c="#333333"/>)}<Box p={[-.19,.125,.032]} s={[.07,.018,.012]} c="#333333"/><Box p={[-.19,.035,.023]} s={[.19,.12,.012]} c="#4a8d87"/><Box p={[.18,.06,.023]} s={[.29,.02,.012]} c="#61716a"/>{[.18,.04,-.10].map(y=><Box key={y} p={[.18,y-.08,.025]} s={[.28,.018,.012]} c="#61716a"/>)}<Box p={[0,-.23,.022]} s={[.68,.04,.012]} c="#6b867a"/></group>;
const wood="#b48350",edge="#d0a474";
const Plank=({p,s,rot=0}:{p:V,s:V,rot?:number})=><group position={p} rotation={[0,0,rot]}><Box p={[0,0,0]} s={s} c={wood}/><Box p={[0,0,s[2]/2+.004]} s={[s[0]*.85,s[1]*.83,.012]} c={edge}/></group>;
const FlatBox=({open,t}:{open:boolean,t:number})=><group position={[.72,.35,.42]}><Box p={[0,-.16,0]} s={[1.62,.16,.9]} c="#a67e52"/>{[-1,1].map(i=><group key={i}><Box p={[i*.79,.04,0]} s={[.07,.42,.90]} c="#c89d6c"/><group position={[i*.80,.25,0]} rotation={[0,0,open?i*1.1*ease(t):0]}><Box p={[-i*.39,0,0]} s={[.78,.06,.91]} c="#d3ac75"/></group></group>)}<Box p={[0,.04,-.43]} s={[1.62,.42,.07]} c="#c89d6c"/><Box p={[0,.04,.43]} s={[1.62,.42,.07]} c="#c89d6c"/><Box p={[0,.04,.473]} s={[.50,.22,.02]} c="#eee1c5"/></group>;
const Shelf=({t,mode}:{t:number,mode:string})=>{
 const full=t>=22.4||mode==="cover"; const stage=full?1:clamp((t-11.51)/10.89);
 const err=t>=15.61&&t<21.38; const angle=err?.20*Math.sin(t*7):0;
 return <group position={[.95,0,.04]}>
 <Plank p={[0,.20,.05]} s={[1.4,.14,.67]}/>
 {stage>.10&&<Plank p={[-.64,1.20,.05]} s={[.14,2.1,.66]} rot={err?angle:0}/>}
 {stage>.27&&<Plank p={[.64,1.2,.05]} s={[.14,2.1,.66]} rot={err?-.18*Math.cos(t*6):0}/>}
 {stage>.45&&<Plank p={[0,1.10,.05]} s={[1.28,.13,.65]} rot={err?angle:0}/>}
 {stage>.68&&<Plank p={[0,1.77,.05]} s={[1.28,.13,.65]}/>}
 {stage>.90&&<Plank p={[0,2.22,.05]} s={[1.40,.15,.68]}/>}
 {full&&<Box p={[0,1.2,-.28]} s={[1.27,1.91,.06]} c="#9a7046"/>}
 </group>;
};
const Plant=({p}:{p:V})=><group position={p}><Box p={[0,.22,0]} s={[.38,.44,.38]} c="#c78e69"/>{[-1,0,1].map(i=><group key={i} position={[i*.12,.65,0]} rotation={[0,0,i*.42]}><Box p={[0,.1,0]} s={[.18,.7,.13]} c={i===0?"#3f855c":"#62aa6e"}/></group>)}</group>;

const Home=()=> <group><Box p={[0,2.2,-2.5]} s={[12,4.4,.24]} c="#e8dfcd"/><Box p={[-2.3,2.3,-2.35]} s={[2.0,1.55,.14]} c="#91bdcd"/><Box p={[-2.3,2.3,-2.25]} s={[.08,1.55,.09]} c="#f6eee0"/><Box p={[-2.3,2.3,-2.25]} s={[2,.08,.09]} c="#f6eee0"/><Box p={[1.3,.4,-1]} s={[2.2,.65,.95]} c="#79958e"/><Box p={[1.3,.94,-1.38]} s={[2.2,.6,.22]} c="#6c8c85"/>{[-.95,.95].map(x=><Box key={x} p={[1.3+x,.75,-1]} s={[.25,.45,.95]} c="#6c8c85"/>)}<Box p={[.5,.52,1.05]} s={[1.0,.12,.65]} c="#9d775b"/><Box p={[.5,.25,1.05]} s={[.13,.5,.13]} c="#6e5346"/><Plant p={[3,0,-1.4]}/><Box p={[1.4,2.3,-2.33]} s={[.8,.95,.08]} c="#b78c70"/><Box p={[1.4,2.3,-2.26]} s={[.64,.77,.03]} c="#c4d9d4"/></group>;

const Burst=({t,kind}:{t:number,kind:string})=><>{Array.from({length:kind==="confetti"?28:kind==="gold"?18:kind==="red"?12:0},(_,i)=>{const a=i*2.39996,life=clamp(t),rad=(.15+life*2.0)*(1+(i%4)*.08),x=Math.cos(a)*rad,y=1.75+Math.sin(a)*rad*.65+life*.35,z=.2+Math.sin(a*2)*.55;return <group key={i} position={[x,y,z]} rotation={[t*5+i,t*4+i,t*3]} scale={Math.max(.05,1-life*.78)}>{kind==="gold"?<mesh><cylinderGeometry args={[.10,.10,.045,12]}/><meshStandardMaterial color="#f0c44f" emissive="#a66c14" emissiveIntensity={.18}/></mesh>:<Box p={[0,0,0]} s={[.11,.22,.07]} c={kind==="red"?"#dc5c4d":["#ffce5e","#66d7be","#d884a3","#79b1f1"][i%4]}/>}</group>})}</>;

const Phrases:[number,number,string][]=[[0.33,3.49,"Ben bought a bookshelf that promised easy assembly."],[4.31,7.22,"The instructions began with a picture of a smiling man."],[8.09,10.62,"That was the last reassuring thing in the box."],[11.51,12.58,"Forty minutes later,"],[12.99,15.28,"Ben had turned the instructions upside down,"],[15.61,17.99,"rebuilt the same corner three times,"],[18.3,21.38,"and developed a personal disagreement with a wooden plank."],[22.4,24.52,"Eventually, the bookshelf was standing."],[25.27,27.31,"There was just one screw left over."],[28.31,29.57,"Ben put a book on the shelf."],[30.61,31.14,"Thought about it."],[31.92,32.84,"And took it off."],[33.75,34.87,"He'd built a bookshelf."],[35.73,37.48,"He just didn't trust it with books."]];
const sub=(t:number)=>{const a=Phrases.find(([s,e])=>t>=s&&t<e);if(!a)return "";const words=a[2].split(" "),chunks:string[]=[];for(let i=0;i<words.length;i+=3)chunks.push(words.slice(i,i+3).join(" "));return chunks[Math.min(chunks.length-1,Math.floor((t-a[0])/(a[1]-a[0])*chunks.length))];};
type Shot={s:number;scene:string;target:V;cam:V;hud:string;tag:string;fx:string};
const S:Shot[]=[{"s":0,"scene":"box","target":[-0.3,1.35,0.2],"cam":[3,1.25,4.8],"hud":"NEW QUEST","tag":"EASY ASSEMBLY","fx":"gold"},{"s":1.2,"scene":"box","target":[0.9,0.65,0.3],"cam":[1.6,1.8,2.9],"hud":"FLAT PACK","tag":"1 BOOKSHELF","fx":"spark"},{"s":2.6,"scene":"box","target":[-1.05,2.4,0],"cam":[0.4,0.15,2.7],"hud":"DIFFICULTY: EASY","tag":"","fx":"gold"},{"s":4.31,"scene":"manual","target":[0.65,1.12,0.65],"cam":[0.25,1.8,2.2],"hud":"STEP 1","tag":"READ THE MANUAL","fx":"spark"},{"s":5.6,"scene":"manual","target":[0.65,1.12,0.65],"cam":[0.1,1.5,1.65],"hud":"","tag":"","fx":"none"},{"s":7.22,"scene":"manual","target":[-1.05,2.4,0],"cam":[0.35,0.1,2.6],"hud":"CONFIDENCE","tag":"100%","fx":"gold"},{"s":8.09,"scene":"parts","target":[0.4,0.5,0.5],"cam":[2.5,2.5,3.4],"hud":"PARTS FOUND","tag":"...","fx":"red"},{"s":9.5,"scene":"parts","target":[-1.05,2.4,0],"cam":[0.35,0.25,2.6],"hud":"CONFIDENCE","tag":"63%","fx":"red"},{"s":11.51,"scene":"assemble","target":[0.4,1.1,0.2],"cam":[3,1.5,4.6],"hud":"40 MINUTES LATER","tag":"","fx":"speed"},{"s":12.99,"scene":"flip","target":[0.65,1.12,0.65],"cam":[0.3,1.6,2.5],"hud":"ROTATE MANUAL","tag":"","fx":"speed"},{"s":14.15,"scene":"flip","target":[-1.05,2.3,0],"cam":[0.5,0.25,2.7],"hud":"ROTATE AGAIN","tag":"","fx":"red"},{"s":15.61,"scene":"corner","target":[0.9,0.75,0.2],"cam":[1.2,1.25,2.9],"hud":"ATTEMPT 1","tag":"","fx":"red"},{"s":16.4,"scene":"corner","target":[0.9,0.75,0.2],"cam":[-1.2,1.4,3.2],"hud":"ATTEMPT 2","tag":"","fx":"red"},{"s":17.2,"scene":"corner","target":[0.9,0.75,0.2],"cam":[1.1,0.7,2.7],"hud":"ATTEMPT 3","tag":"","fx":"red"},{"s":18.3,"scene":"plank","target":[0.55,1.35,0.2],"cam":[2.8,0.8,4.3],"hud":"NEW RIVAL","tag":"WOODEN PLANK","fx":"red"},{"s":19.3,"scene":"plank","target":[-1.05,2.42,0],"cam":[0.2,0.12,2.5],"hud":"PATIENCE","tag":"5%","fx":"red"},{"s":20.3,"scene":"plank","target":[0.8,1.1,0.2],"cam":[1.1,0.5,2.5],"hud":"ERROR","tag":"WRONG SIDE","fx":"red"},{"s":21.38,"scene":"assemble","target":[0.9,1.25,0.1],"cam":[3,1.7,4.8],"hud":"FINAL ATTEMPT","tag":"","fx":"speed"},{"s":22.4,"scene":"done","target":[0.7,1.35,0.2],"cam":[2.8,1.45,4.8],"hud":"ASSEMBLY COMPLETE","tag":"","fx":"confetti"},{"s":23.5,"scene":"done","target":[-1.05,2.4,0],"cam":[0.3,0.25,2.5],"hud":"ACHIEVEMENT","tag":"BUILT A SHELF","fx":"gold"},{"s":25.27,"scene":"screw","target":[0.65,0.85,0.85],"cam":[0.2,1.25,1.7],"hud":"EXTRA PART","tag":"1 SCREW","fx":"red"},{"s":26.35,"scene":"screw","target":[-1.05,2.4,0],"cam":[0.35,0.2,2.5],"hud":"CONFIDENCE","tag":"1%","fx":"red"},{"s":28.31,"scene":"book","target":[0.6,1.65,0.25],"cam":[2.9,0.85,4.7],"hud":"LOAD TEST","tag":"1 BOOK","fx":"spark"},{"s":29.57,"scene":"book","target":[0.95,1.45,0.25],"cam":[0.5,0.3,2.7],"hud":"","tag":"","fx":"none"},{"s":30.61,"scene":"book","target":[-1.05,2.4,0],"cam":[0.25,0.15,2.55],"hud":"CALCULATING...","tag":"","fx":"none"},{"s":31.92,"scene":"remove","target":[0.6,1.6,0.25],"cam":[2.4,0.85,4.3],"hud":"LOAD REMOVED","tag":"","fx":"speed"},{"s":33.75,"scene":"final","target":[0.7,1.4,0.2],"cam":[2.8,1.3,4.7],"hud":"BOOKSHELF BUILT","tag":"","fx":"gold"},{"s":35.73,"scene":"final","target":[-0.45,2.15,0],"cam":[1,0.3,3.8],"hud":"TRUST LEVEL","tag":"0%","fx":"red"}];
const Camera=({shot,u}:{shot:Shot,u:number})=>{const {camera}=useThree();useLayoutEffect(()=>{const q=ease(u),a=shot.cam;camera.position.set(shot.target[0]+a[0]*(1-.13*q)+.17*Math.sin(u*2.7),shot.target[1]+a[1]+.08*Math.sin(u*3.1),shot.target[2]+a[2]*(1-.17*q));camera.lookAt(...shot.target);camera.updateProjectionMatrix();},[camera,shot,u]);return null};

const Motion=({cover=0}:{cover?:number})=>{const f=useCurrentFrame(),{fps,width,height}=useVideoConfig(),t=cover===1?2.75:cover===2?25.8:cover===3?36.1:f/fps;
 const k=Math.max(0,S.findLastIndex(a=>a.s<=t)),s=S[k],end=S[k+1]?.s??39,u=clamp((t-s.s)/(end-s.s)),inTime=t-s.s,scene=s.scene;
 const paper=scene==="manual"||scene==="flip",assembly=t>=11.51&&t<22.4,bookHeld=t>=27.75&&t<28.65||t>=32.84,bookPlaced=t>=28.65&&t<32.84,frustrated=t>=8.09&&t<22.4||t>=25.27;
 const pop=1+.14*Math.sin(Math.PI*clamp(inTime/.28)),fade=ease(inTime/.16),flash=(1-clamp(inTime/.18))*(s.fx==="red"?.17:.09),line=sub(t);
 const cshot:Shot=cover===1?{...s,target:[-.1,1.55,0],cam:[2,1,5]}:cover===2?{...s,target:[.15,1.25,.3],cam:[2.1,1.25,4.2]}:cover===3?{...s,target:[.05,1.55,0],cam:[2.6,1.25,5.1]}:s;
 return <AbsoluteFill style={{background:"#e6e1d7",fontFamily:"Arial,sans-serif"}}>
 <ThreeCanvas width={width} height={height} camera={{position:[2,3,7],fov:38}}>
 <Camera shot={cshot} u={u}/><color attach="background" args={["#e6e1d7"]}/><ambientLight intensity={1.4}/><directionalLight position={[3,7,5]} intensity={2.2}/><directionalLight position={[-4,3,-4]} intensity={.9} color="#b4e0ff"/>
 <Box p={[0,-.13,0]} s={[14,.22,10]} c="#bea88a"/><Home/>
 <mesh position={[-1.05,.012,0]} rotation={[-Math.PI/2,0,0]}><circleGeometry args={[.55,32]}/><meshBasicMaterial color="#273e42" transparent opacity={.16}/></mesh>
 <Ben t={t} x={-1.05} turn={scene==="box"?.22:scene==="book"||scene==="remove"?.62:.17} face={frustrated?1:0} hold={assembly?.80:bookHeld?.95:paper?.42:0} prop={bookHeld?"book":assembly?"tool":""} crouch={assembly?.6:0} jump={scene==="done"?.09*Math.abs(Math.sin(t*7)):0} gesture={assembly?.35+.25*Math.sin(t*9):scene==="done"?.65*Math.abs(Math.sin(t*6)):.12*Math.sin(t*4)}/>
 {t<11.51&&<FlatBox open={t>2.6} t={clamp((t-2.6)/.7)}/>}
 {paper&&<group position={[.65,1.12,.65]} rotation={[-.60,0,scene==="flip"?Math.PI*ease(inTime/.38):0]}><Manual/></group>}
 {scene==="parts"&&<>{Array.from({length:5},(_,i)=><Plank key={i} p={[.8,.10+i*.13,.5]} s={[1.25,.10,.55]} rot={.04*i}/>)}{[0,1,2,3,4].map(i=><group key={i} position={[.0+i*.22,.20,.85]} rotation={[Math.PI/2,0,i*.8]}><Screw/></group>)}</>}
 {t>=11.51&&<Shelf t={t} mode={cover?"cover":scene}/>}
 {scene==="plank"&&<Plank p={[.48,1.10,.90]} s={[.16,1.75,.45]} rot={.55*Math.sin(t*5)}/>}
 {t>=11.51&&t<25.27&&<group position={[.2,.13,.8]} rotation={[Math.PI/2,0,.4]}><Driver/></group>}
 {t>=25.27&&<group position={[.65,scene==="screw"?.85:.13,.85]} rotation={[0,t*2,scene==="screw"?.22:Math.PI/2]} scale={cover===2?2.2:scene==="screw"?1.5:1}><Screw/></group>}
 {bookPlaced&&<group position={[.95,1.38,.22]} rotation={[0,.1,0]}><Book/></group>}
 {scene==="remove"&&<group position={[.95-1.17*ease(inTime/.72),1.38+.14*ease(inTime/.72),.22+.25*ease(inTime/.72)]}><Book/></group>}
 {s.fx!=="none"&&<Burst t={clamp(inTime/.95)} kind={s.fx}/>}
 </ThreeCanvas>
 {flash>0&&cover===0&&<AbsoluteFill style={{background:s.fx==="red"?"#db4b36":"#fff7dc",opacity:flash,pointerEvents:"none"}}/>}
 <div style={{position:"absolute",top:140,left:65,right:65,fontSize:32,fontWeight:800,letterSpacing:2,color:"#20434c",textShadow:"0 1px 3px #fff"}}>IF REAL LIFE WAS ROBLOX <span style={{float:"right"}}>02</span></div>
 {cover===0?<>{s.hud&&<div style={{position:"absolute",top:225,left:65,right:65,transform:"translateY("+((1-fade)*-30)+"px) scale("+pop+")",opacity:fade,borderRadius:24,background:s.fx==="red"?"#9f3b35":"#183840",padding:"19px 26px",color:"#fff",fontWeight:900,fontSize:s.hud.length>21?38:49,boxShadow:"0 10px 24px #0004"}}>{s.hud}{s.tag&&<div style={{fontSize:35,marginTop:8,color:s.fx==="red"?"#ffd1bc":"#ffe095"}}>{s.tag}</div>}{assembly&&<div style={{display:"flex",gap:10,marginTop:12}}>{Array.from({length:10},(_,i)=><div key={i} style={{width:53,height:21,borderRadius:5,background:i<Math.max(1,10-Math.floor((t-11.51)*.9))?"#f3bd56":"#8a9490"}}/>)}</div>}</div>}
 {(s.fx==="gold"||s.fx==="red"||s.fx==="confetti")&&inTime<.8&&<div style={{position:"absolute",right:75,top:460+85*ease(inTime/.8),fontSize:74,fontWeight:900,color:s.fx==="red"?"#ff7b5d":"#ffdc6b",textShadow:"0 4px 5px #192e35",opacity:1-ease(inTime/.8)}}>{s.fx==="red"?"!":s.fx==="confetti"?"★":"+"}</div>}
 {line&&<div style={{position:"absolute",bottom:250,left:75,right:75,textAlign:"center",fontSize:64,fontWeight:900,color:"#fff",WebkitTextStroke:"1px #192e35",textShadow:"0 4px 6px #000e",lineHeight:1.04}}>{line.split(" ").map((w,i,a)=><span key={i} style={{color:i===a.length-1?"#ffdf75":"white"}}>{w}{i<a.length-1?" ":""}</span>)}</div>}</>:<><div style={{position:"absolute",top:225,left:70,right:70,background:cover===2?"#a94038":"#173d47",borderRadius:24,padding:23,color:"#fff",fontWeight:900,fontSize:cover===2?94:82,lineHeight:1.0,textAlign:"center"}}>{cover===1?"EASY ASSEMBLY?":cover===2?"ONE EXTRA SCREW":"TRUST LEVEL: 0%"}</div><div style={{position:"absolute",bottom:270,left:70,right:70,padding:24,background:"#f5e5c4",borderRadius:18,color:"#173d47",fontSize:55,fontWeight:900,textAlign:"center"}}>{cover===1?"40 MINUTES LATER":cover===2?"WHAT COULD GO WRONG?":"BOOKSHELF COMPLETE"}</div></>}
 </AbsoluteFill>};
const Root=()=> <><Composition id="ExtraScrew" component={Motion} durationInFrames={1170} fps={30} width={1080} height={1920} defaultProps={{cover:0}}/>{[1,2,3].map(i=><Composition key={i} id={"ExtraScrewCover"+i} component={Motion} durationInFrames={1} fps={30} width={1080} height={1920} defaultProps={{cover:i}}/>)}</>;
registerRoot(Root);
