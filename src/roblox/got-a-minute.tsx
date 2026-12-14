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
const Ben=({t,walk=0,hold=0,face=0,x=0,z=0,turn=0,jump=0,gesture=0,phone=false,prop="",crouch=0,seated=false,jacket=shirt,skinTone=skin,hairTone=hair}:{t:number,walk?:number,hold?:number,face?:number,x?:number,z?:number,turn?:number,jump?:number,gesture?:number,phone?:boolean,prop?:string,crouch?:number,seated?:boolean,jacket?:string,skinTone?:string,hairTone?:string})=>{
 const walking=Math.sin(t*2*Math.PI*1.45)*walk*.48;
 const reach=hold, lift=hold*.65, react=face;
 const a=-.80*reach-.62*lift-.6*gesture, b=-.35*reach-.68*lift-.4*gesture;
 return <group position={[x,jump-.40*crouch+(seated?-.52:0)+.05*Math.abs(walking),z]} rotation={[0,turn,0]}>
  <Box p={[0,1.69,0]} s={[.78,.78,.44]} c={jacket}/>
  <Box p={[0,2.13,0]} s={[.30,.15,.29]} c={skinTone}/>
  <Box p={[0,1.88,.226]} s={[.08,.32,.017]} c={accent}/><Box p={[-.22,1.76,.229]} s={[.16,.16,.022]} c="#38636B"/>
  <group position={[0,2.49,.015]} rotation={[.08*Math.sin(t*5),.09*Math.sin(t*3),-.12*react]}>
   <Box p={[0,0,0]} s={[.69,.66,.61]} c={skinTone}/><Box p={[0,.34,-.03]} s={[.75,.16,.65]} c={hairTone}/><Box p={[0,.10,-.255]} s={[.71,.43,.16]} c={hairTone}/><Box p={[-.18,.25,.25]} s={[.38,.15,.15]} c={hairTone}/>
   {[-.17,.17].map((e,i)=><group key={i}><Box p={[e,.03,.311]} s={[.069,.095*(1-.45*react),.018]} c="#272524"/><group position={[e,.16+.035*react,.311]} rotation={[0,0,(i?-.22:.22)*react]}><Box p={[0,0,0]} s={[.12,.03,.018]} c={hairTone}/></group></group>)}
   <Box p={[0,-.14,.312]} s={[.16,.035+.025*react,.018]} c="#694631"/><Box p={[.075,-.12-.04*react,.312]} s={[.035,.053,.018]} c="#694631"/>
  </group>
  {[-1,1].map((side,i)=><group key={side} position={[side*.205,1.215,0]} rotation={[seated?-1.35:side*walking,0,0]}><Box p={[0,-.425,0]} s={[.36,.85,.39]} c={pants}/><Box p={[0,-.945,.08]} s={[.40,.22,.58]} c="#25272B"/><Box p={[0,-1.07,.08]} s={[.40,.045,.59]} c={accent}/></group>)}
  <group position={[-.55,2.05,0]} rotation={[-walking-.6*gesture,0,-.14*gesture]}><Box p={[0,-.26,0]} s={[.28,.52,.36]} c={jacket}/><Box p={[0,-.65,0]} s={[.26,.27,.32]} c={jacket}/><Box p={[0,-.87,.01]} s={[.27,.19,.34]} c={skinTone}/></group>
  <group position={[.55,2.05,0]} rotation={[a+walking,0,0]}>
    <Box p={[0,-.26,0]} s={[.28,.52,.36]} c={jacket}/>
    <group position={[0,-.52,0]} rotation={[b,0,0]}><Box p={[0,-.135,0]} s={[.26,.27,.32]} c={jacket}/><Box p={[0,-.35,.01]} s={[.27,.19,.34]} c={skinTone}/>
    {phone&&<group position={[.10,-.35,.17]} rotation={[-a-b-walking,0,0]}><Box p={[0,0,0]} s={[.20,.32,.045]} c="#223139"/><Box p={[0,0,.026]} s={[.17,.27,.01]} c="#81e4b7"/></group>}{hold>.65&&!phone&&<group position={[.14,-.35,.05]} rotation={[-a-b-walking,0,0]}>{prop==="book"?<Book/>:prop==="tool"?<Driver/>:prop==="paper"?<Manual/>:prop==="screw"?<Screw/>:<Cup/>}</group>}</group>
  </group>
 </group>;
};


const Book=()=> <group><Box p={[0,0,0]} s={[.33,.43,.09]} c="#9a4f42"/><Box p={[0,0,.012]} s={[.29,.37,.09]} c="#efe4c8"/><Box p={[0,0,.062]} s={[.33,.43,.025]} c="#b45445"/><Box p={[0,.11,.08]} s={[.21,.045,.009]} c="#f8dca6"/></group>;
const Driver=()=> <group rotation={[0,0,Math.PI/2]}><mesh><cylinderGeometry args={[.065,.065,.37,16]}/><meshStandardMaterial color="#d47a35"/></mesh><mesh position={[0,.30,0]}><cylinderGeometry args={[.023,.023,.24,12]}/><meshStandardMaterial color="#aebbc3" metalness={.5}/></mesh></group>;
const Screw=()=> <group><mesh><cylinderGeometry args={[.034,.018,.28,14]}/><meshStandardMaterial color="#a7b3b8" metalness={.75}/></mesh><mesh position={[0,.155,0]}><cylinderGeometry args={[.085,.085,.045,20]}/><meshStandardMaterial color="#c0c6c8" metalness={.6}/></mesh>{Array.from({length:6},(_,i)=><mesh key={i} position={[0,-.11+i*.04,0]} rotation={[Math.PI/2,0,0]}><torusGeometry args={[.036,.009,6,14]}/><meshStandardMaterial color="#6e7c84"/></mesh>)}<Box p={[0,.18,0]} s={[.125,.008,.025]} c="#4f5c60"/></group>;
const Manual=()=> <group><Box p={[0,0,0]} s={[.83,.63,.03]} c="#fff5df"/><Box p={[-.19,.16,.022]} s={[.15,.13,.012]} c="#bd8f65"/>{[-.22,-.16].map(x=><Box key={x} p={[x,.18,.031]} s={[.025,.028,.012]} c="#333333"/>)}<Box p={[-.19,.125,.032]} s={[.07,.018,.012]} c="#333333"/><Box p={[-.19,.035,.023]} s={[.19,.12,.012]} c="#4a8d87"/><Box p={[.18,.06,.023]} s={[.29,.02,.012]} c="#61716a"/>{[.18,.04,-.10].map(y=><Box key={y} p={[.18,y-.08,.025]} s={[.28,.018,.012]} c="#61716a"/>)}<Box p={[0,-.23,.022]} s={[.68,.04,.012]} c="#6b867a"/></group>;

const Chair=({p,turn=0}:{p:V,turn?:number})=><group position={p} rotation={[0,turn,0]}><Box p={[0,.58,0]} s={[.76,.14,.72]} c="#35454e"/><Box p={[0,1.05,-.36]} s={[.77,.85,.14]} c="#49616b"/><Box p={[0,.29,0]} s={[.13,.53,.13]} c="#465b62"/>{[-1,1].map(i=><Box key={i} p={[i*.28,.08,0]} s={[.52,.11,.11]} c="#293c45"/>)}</group>;
const Clock=({p,m}:{p:V,m:number})=><group position={p}><mesh rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[.53,.53,.13,32]}/><meshStandardMaterial color="#243b48"/></mesh><mesh position={[0,0,.074]} rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[.45,.45,.025,32]}/><meshStandardMaterial color="#f4ead4"/></mesh>{Array.from({length:12},(_,i)=><group key={i} rotation={[0,0,-i*Math.PI/6]}><Box p={[0,.38,.096]} s={[.032,.085,.016]} c="#243b48"/></group>)}<group rotation={[0,0,-m*Math.PI/30]}><Box p={[0,.17,.12]} s={[.037,.34,.02]} c="#b54d3d"/></group><group rotation={[0,0,-(m/60)*Math.PI/6]}><Box p={[0,.13,.13]} s={[.065,.26,.025]} c="#243b48"/></group></group>;
const Laptop=({p,opened=1}:{p:V,opened?:number})=><group position={p}><Box p={[0,.04,0]} s={[.85,.08,.54]} c="#647780"/><group position={[0,.08,-.24]} rotation={[-.4-(1-opened)*1.12,0,0]}><Box p={[0,.27,0]} s={[.85,.54,.055]} c="#344750"/><Box p={[0,.27,.03]} s={[.76,.44,.012]} c="#91c5ce"/>{[.18,.27,.36].map((v,i)=><Box key={i} p={[-.12,v,.04]} s={[.42,.025,.01]} c="#e5f1ed"/>)}</group></group>;
const Desk=({t}:{t:number})=><group><Box p={[.1,1.0,.62]} s={[2.6,.15,1.08]} c="#b38b63"/>{[-1,1].map(i=><Box key={i} p={[.1+i*1.12,.47,.62]} s={[.12,.92,.89]} c="#70858a"/>)}<Laptop p={[.08,1.1,.6]} opened={t<1.6?1-ease(t/1.6):t>25.8?ease((t-25.8)/.8):.2}/><group position={[-.85,1.24,.6]}><Cup/></group><Box p={[.93,1.12,.56]} s={[.43,.05,.35]} c="#dde8e3"/><Chair p={[0,0,-.35]}/></group>;
const Table=()=> <group><Box p={[0,1.05,.75]} s={[3.5,.15,1.62]} c="#ae8d6a"/>{[-1,1].map(i=><Box key={i} p={[i*1.38,.49,.75]} s={[.17,1,1.35]} c="#526c73"/>)}{[-1.2,0,1.2].map((x,i)=><group key={x}><Box p={[x,1.14,1.05]} s={[.46,.055,.35]} c="#f4eedf"/><Box p={[x+.1,1.18,1.12]} s={[.25,.025,.045]} c="#687a83"/><Chair p={[x,0,-.48]}/></group>)}</group>;
const Office=({meeting,m,t}:{meeting:boolean,m:number,t:number})=><group><Box p={[0,-.13,0]} s={[14,.22,10]} c="#a7b3b0"/><Box p={[0,2.4,-2.5]} s={[12,4.8,.24]} c="#e7e5d8"/><Box p={[-2.8,2.4,-2.35]} s={[2.9,1.8,.12]} c={t>25.8?"#5b8399":"#96c9dd"}/>{[-3.65,-2.8,-1.95].map(x=><Box key={x} p={[x,2.4,-2.27]} s={[.07,1.8,.08]} c="#f6eee0"/>)}<Box p={[-2.8,2.4,-2.27]} s={[2.9,.07,.08]} c="#f6eee0"/><Clock p={[2.6,3,-2.22]} m={m}/><Box p={[4.0,1.2,-1.65]} s={[1.3,2.4,.65]} c="#9aafa7"/>{[.35,1.15,1.95].map(y=><Box key={y} p={[4.0,y,-1.29]} s={[1.2,.06,.02]} c="#658079"/>)}{meeting&&<group><Box p={[0,2.85,-2.27]} s={[2.8,1.35,.14]} c="#29444d"/><Box p={[0,2.85,-2.17]} s={[2.65,1.19,.04]} c="#e5f0e5"/>{[0,1,2,3].map(i=><Box key={i} p={[-.88+i*.55,2.41+(.22+i*.13)/2,-2.13]} s={[.30,.22+i*.13,.035]} c={i===3?"#d78353":"#428a85"}/>)}</group>}</group>;
const Manager=({t,x,z,turn=0,gesture=0,seated=false}:{t:number,x:number,z:number,turn?:number,gesture?:number,seated?:boolean})=><Ben t={t+.6} x={x} z={z} turn={turn} gesture={gesture} face={0} jacket="#596677" skinTone="#C99C78" hairTone="#80644b" seated={seated}/>;
const Phrases:[number,number,string][]=[[.27,1.75,"At four fifty-five,"],[2.09,4.19,"Ben's manager asked if he had a minute."],[4.77,6.22,"A curious unit of time."],[6.96,9.3,"Outside the office, it's sixty seconds."],[9.84,11.67,"Inside, it depends who's asking."],[12.74,14.41,"The meeting was about efficiency."],[15.17,19.79,"They spent twenty minutes discussing why employees spent so much time in meetings."],[20.4,22.31,"Everyone agreed it was a serious problem."],[22.97,24.81,"They decided to meet about it every week."],[25.82,28.3,"At six fifteen, Ben got back to his desk."],[29.04,31.58,"The company had found a way to stop wasting time."],[32.23,34.62,"It even set aside another hour a week for it."]];
const sub=(t:number)=>{const a=Phrases.find(([s,e])=>t>=s&&t<e);if(!a)return "";const words=a[2].split(" "),chunks:string[]=[];for(let i=0;i<words.length;i+=3)chunks.push(words.slice(i,i+3).join(" "));return chunks[Math.min(chunks.length-1,Math.floor((t-a[0])/(a[1]-a[0])*chunks.length))];};
type Shot={s:number;scene:string;target:V;cam:V;hud:string;tag:string;fx:string};
const S:Shot[]=[
{s:0,scene:"desk",target:[0,1.45,.2],cam:[2.0,1.4,4.7],hud:"END OF WORKDAY",tag:"5 MINUTES LEFT",fx:"gold"},
{s:1.75,scene:"desk",target:[.6,1.65,.0],cam:[.4,.5,4.1],hud:"NEW QUEST",tag:"GOT A MINUTE?",fx:"gold"},
{s:3.1,scene:"desk",target:[1.35,2.35,-.3],cam:[.2,.1,2.8],hud:"MANAGER REQUEST",tag:"",fx:"spark"},
{s:4.19,scene:"desk",target:[0,2.3,-.25],cam:[.25,.2,2.5],hud:"TIME UNIT",tag:"1 MINUTE",fx:"spark"},
{s:4.77,scene:"desk",target:[2.6,3,-2.2],cam:[.1,.1,2.1],hud:"60 SECONDS?",tag:"",fx:"gold"},
{s:6.96,scene:"desk",target:[2.6,3,-2.2],cam:[.25,.3,2.55],hud:"OUTSIDE THE OFFICE",tag:"00:60",fx:"none"},
{s:8.2,scene:"desk",target:[0,2.3,-.25],cam:[.2,.1,2.55],hud:"",tag:"",fx:"none"},
{s:9.84,scene:"desk",target:[1.35,2.35,-.3],cam:[.3,.15,2.5],hud:"OFFICE TIME",tag:"VARIABLE",fx:"red"},
{s:11.67,scene:"walk",target:[0,1.45,.1],cam:[2.2,1.1,5.3],hud:"QUEST UPDATED",tag:"MEETING ROOM",fx:"gold"},
{s:12.74,scene:"meeting",target:[0,1.5,.4],cam:[.3,1.35,6.2],hud:"AGENDA",tag:"EFFICIENCY",fx:"spark"},
{s:14.41,scene:"meeting",target:[1.2,2.05,-.48],cam:[.2,.2,3.0],hud:"",tag:"",fx:"none"},
{s:15.17,scene:"meeting",target:[0,2.8,-2.1],cam:[.1,.2,3.4],hud:"20 MINUTES",tag:"MEETING ABOUT MEETINGS",fx:"gold"},
{s:16.5,scene:"meeting",target:[-1.2,1.98,-.48],cam:[.25,.15,2.8],hud:"FOCUS",tag:"86%",fx:"spark"},
{s:17.65,scene:"meeting",target:[0,1.4,.4],cam:[-2.0,2.0,5.8],hud:"TIME SPENT",tag:"+20 MIN",fx:"red"},
{s:18.75,scene:"meeting",target:[-1.2,1.98,-.48],cam:[.15,.1,2.55],hud:"FOCUS",tag:"12%",fx:"red"},
{s:19.79,scene:"meeting",target:[1.2,1.98,-.48],cam:[.3,.3,2.8],hud:"PROBLEM FOUND",tag:"TOO MANY MEETINGS",fx:"gold"},
{s:20.4,scene:"meeting",target:[0,1.5,.3],cam:[.2,1.2,5.8],hud:"CONSENSUS",tag:"100%",fx:"gold"},
{s:21.5,scene:"meeting",target:[0,1.98,-.48],cam:[.3,.15,2.65],hud:"",tag:"",fx:"none"},
{s:22.97,scene:"meeting",target:[1.2,1.98,-.48],cam:[.15,.3,2.65],hud:"SOLUTION",tag:"ANOTHER MEETING",fx:"red"},
{s:24.04,scene:"meeting",target:[0,1.5,.3],cam:[1.5,1.5,5.8],hud:"REPEAT EVERY WEEK",tag:"CONFIRMED",fx:"gold"},
{s:24.81,scene:"walk",target:[0,1.35,.1],cam:[-1.7,1.2,5.1],hud:"QUEST COMPLETE?",tag:"",fx:"spark"},
{s:25.82,scene:"desk",target:[2.6,3,-2.2],cam:[.15,.2,2.6],hud:"6:15 PM",tag:"",fx:"red"},
{s:26.81,scene:"desk",target:[0,1.45,.2],cam:[1.8,1.15,4.6],hud:"RETURN TO DESK",tag:"",fx:"none"},
{s:28.3,scene:"desk",target:[0,1.95,-.2],cam:[.2,.1,2.9],hud:"NEW EVENT",tag:"",fx:"spark"},
{s:29.04,scene:"calendar",target:[0,1.5,.2],cam:[1.2,1.1,4.9],hud:"TIME MANAGEMENT",tag:"",fx:"gold"},
{s:30.3,scene:"calendar",target:[0,1.5,.2],cam:[1.2,1.1,4.9],hud:"RECURRING EVENT",tag:"EVERY TUESDAY",fx:"gold"},
{s:32.23,scene:"calendar",target:[0,1.5,.2],cam:[1.2,1.1,4.9],hud:"TIME SAVED",tag:"−1 HOUR / WEEK",fx:"red"},
{s:34.62,scene:"desk",target:[0,2.0,-.25],cam:[.25,.2,2.8],hud:"ACHIEVEMENT UNLOCKED",tag:"MORE MEETINGS",fx:"red"}
];
const Camera=({shot,u}:{shot:Shot,u:number})=>{const {camera}=useThree();useLayoutEffect(()=>{const q=ease(u),a=shot.cam;camera.position.set(shot.target[0]+a[0]*(1-.10*q)+.07*Math.sin(u*2.7),shot.target[1]+a[1]+.06*Math.sin(u*3.1),shot.target[2]+a[2]*(1-.10*q));camera.lookAt(...shot.target);camera.updateProjectionMatrix();},[camera,shot,u]);return null};
const Calendar=({t,cover=0}:{t:number,cover?:number})=><div style={{position:"absolute",top:cover?650:510,left:cover?95:110,right:cover?95:110,background:"#f8f2e5",border:"8px solid #26444c",borderRadius:28,padding:30,color:"#203f49",boxShadow:"0 20px 35px #182e4080",transform:cover?"rotate(-3deg)":"scale("+(.88+.12*ease((t-28.3)/.45))+")"}}>
<div style={{fontWeight:900,fontSize:46,letterSpacing:2}}>CALENDAR <span style={{float:"right"}}>↻</span></div>
<div style={{display:"flex",gap:9,marginTop:24}}>{["MON","TUE","WED","THU","FRI"].map((x,i)=><div key={x} style={{flex:1,padding:"13px 0",fontWeight:800,fontSize:28,textAlign:"center",background:i===1?"#c95145":"#dce4da",color:i===1?"white":"#29464b",borderRadius:10}}>{x}</div>)}</div>
<div style={{background:"#294f59",marginTop:22,borderRadius:18,padding:25,color:"white",fontSize:47,fontWeight:900}}>TIME MANAGEMENT<div style={{fontSize:35,marginTop:10,color:"#f5d485"}}>EVERY TUESDAY · 1 HOUR</div></div></div>;
const Motion=({cover=0}:{cover?:number})=>{const f=useCurrentFrame(),{fps,width,height}=useVideoConfig(),t=cover===1?2.5:cover===2?18.9:cover===3?33.2:f/fps;
const k=Math.max(0,S.findLastIndex(a=>a.s<=t)),s=S[k],end=S[k+1]?.s??36,u=clamp((t-s.s)/(end-s.s)),inTime=t-s.s,meeting=s.scene==="meeting",walking=s.scene==="walk",calendar=s.scene==="calendar";
const shot:Shot=cover===1?{...s,target:[.55,1.65,-.1],cam:[.35,.9,5.9]}:cover===2?{...s,target:[-1.2,1.88,-.48],cam:[.2,.5,3.8]}:cover===3?{...s,target:[0,1.4,.2],cam:[1,1.1,5.0]}:s;
const benFace=t>15?1:t>4.1?.5:0, clockTime=t<12.74?295: t<25.82?295+80*clamp((t-12.74)/13.08):375;
const fade=ease(inTime/.15),line=sub(t),flash=(1-clamp(inTime/.15))*(s.fx==="red"?.13:.06);
return <AbsoluteFill style={{background:"#e7e5d8",fontFamily:"Arial,sans-serif"}}>
<ThreeCanvas width={width} height={height} camera={{position:[2,3,7],fov:38}}>
<Camera shot={shot} u={u}/><color attach="background" args={["#e7e5d8"]}/><ambientLight intensity={1.5}/><directionalLight position={[3,7,5]} intensity={2.2}/><directionalLight position={[-4,3,-4]} intensity={.7} color="#c6e7ff"/>
<Office meeting={meeting} m={clockTime} t={t}/>
{meeting?<><Table/><Ben t={t} x={-1.2} z={-.48} seated face={benFace} gesture={.08*Math.sin(t*5)}/><Ben t={t+.4} x={0} z={-.48} seated jacket="#9b7667" skinTone="#93684e" hairTone="#252d30" gesture={.24*Math.abs(Math.sin(t*3))}/><Manager t={t} x={1.2} z={-.48} seated gesture={.55*Math.abs(Math.sin(t*4.8))}/></>:walking?<Ben t={t} x={-1.4+2.8*ease(u)} z={-.05} turn={.8} walk={1} face={benFace}/>:<><Desk t={t}/><Ben t={t} x={0} z={-.35} seated={t<1.75||t>=25.82} gesture={t<1.75?.36:0} face={benFace}/>{t>=1.75&&t<11.67&&<Manager t={t} x={1.35} z={-.3} turn={-.15} gesture={.48+.23*Math.sin(t*4)}/>}</>}
</ThreeCanvas>
{!cover&&flash>0&&<AbsoluteFill style={{background:s.fx==="red"?"#c84638":"#fff7dd",opacity:flash,pointerEvents:"none"}}/>}
<div style={{position:"absolute",top:135,left:65,right:65,fontSize:32,fontWeight:900,letterSpacing:1.4,color:"#23434b",textShadow:"0 1px 3px #fff"}}>IF REAL LIFE WAS ROBLOX <span style={{float:"right"}}>03</span></div>
{!cover?<>{s.hud&&<div style={{position:"absolute",top:222,left:65,right:65,transform:"translateY("+((1-fade)*-27)+"px)",opacity:fade,borderRadius:22,background:s.fx==="red"?"#a23c34":"#173e48",padding:"18px 26px",color:"#fff",fontWeight:900,fontSize:s.hud.length>20?38:49,boxShadow:"0 10px 24px #0004"}}>{s.hud}{s.tag&&<div style={{fontSize:36,marginTop:8,color:s.fx==="red"?"#ffd1bc":"#ffe095"}}>{s.tag}</div>}</div>}
{calendar&&<Calendar t={t}/>}
{s.fx!=="none"&&inTime<.68&&<div style={{position:"absolute",right:75,top:425+85*ease(inTime/.68),fontSize:72,fontWeight:900,color:s.fx==="red"?"#ff795f":"#ffdc6b",textShadow:"0 4px 5px #192e35",opacity:1-ease(inTime/.68)}}>{s.fx==="red"?"!":"✦"}</div>}
{line&&<div style={{position:"absolute",bottom:255,left:75,right:75,textAlign:"center",fontSize:66,fontWeight:900,color:"#fff",WebkitTextStroke:"1px #192e35",textShadow:"0 4px 6px #000e",lineHeight:1.06}}>{line.split(" ").map((w,i,a)=><span key={i} style={{color:i===a.length-1?"#ffdf75":"white"}}>{w}{i<a.length-1?" ":""}</span>)}</div>}</>:<>
<div style={{position:"absolute",top:225,left:70,right:70,background:cover===2?"#a43d35":"#173d47",borderRadius:24,padding:24,color:"#fff",fontWeight:900,fontSize:cover===2?90:96,lineHeight:1.0,textAlign:"center"}}>{cover===1?"GOT A MINUTE?":cover===2?"STILL IN THE MEETING":"TIME MANAGEMENT"}</div>
{cover===3&&<Calendar t={t} cover={cover}/>}
<div style={{position:"absolute",bottom:270,left:70,right:70,padding:24,background:"#f5e5c4",borderRadius:18,color:"#173d47",fontSize:55,fontWeight:900,textAlign:"center"}}>{cover===1?"5 MINUTES TO GO":cover===2?"80 MINUTES LATER":"−1 HOUR EVERY WEEK"}</div></>}
</AbsoluteFill>};
const Root=()=> <><Composition id="GotAMinute" component={Motion} durationInFrames={1080} fps={30} width={1080} height={1920} defaultProps={{cover:0}}/>{[1,2,3].map(i=><Composition key={i} id={"GotAMinuteCover"+i} component={Motion} durationInFrames={1} fps={30} width={1080} height={1920} defaultProps={{cover:i}}/>)}</>;
registerRoot(Root);
