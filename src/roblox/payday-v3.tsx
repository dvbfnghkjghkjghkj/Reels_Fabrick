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
const Ben=({t,walk=0,hold=0,face=0,x=0,z=0,turn=0,jump=0,gesture=0,phone=false}:{t:number,walk?:number,hold?:number,face?:number,x?:number,z?:number,turn?:number,jump?:number,gesture?:number,phone?:boolean})=>{
 const walking=Math.sin(t*2*Math.PI*1.45)*walk*.48;
 const reach=hold, lift=hold*.65, react=face;
 const a=-.80*reach-.62*lift-.6*gesture, b=-.35*reach-.68*lift-.4*gesture;
 return <group position={[x,jump+.05*Math.abs(walking),z]} rotation={[0,turn,0]}>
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
    {phone&&<group position={[.10,-.35,.17]} rotation={[-a-b-walking,0,0]}><Box p={[0,0,0]} s={[.20,.32,.045]} c="#223139"/><Box p={[0,0,.026]} s={[.17,.27,.01]} c="#81e4b7"/></group>}{hold>.65&&!phone&&<group position={[.14,-.35,.05]} rotation={[-a-b-walking,0,0]}><Cup/></group>}</group>
  </group>
 </group>;
};

const Machine=({p=[0,0,0]}:{p?:V})=><group position={p}><Box p={[0,.52,0]} s={[.82,1.02,.58]} c="#253b40"/><Box p={[0,.91,.32]} s={[.80,.23,.22]} c="#bdc9c7"/><Box p={[0,.50,.30]} s={[.52,.47,.12]} c="#1a282b"/><Box p={[0,.15,.36]} s={[.87,.15,.64]} c="#b9c9c4"/><Box p={[.26,.91,.445]} s={[.10,.08,.02]} c="#a7e6ac"/><Box p={[-.20,.91,.45]} s={[.13,.09,.025]} c="#44565b"/><group position={[0,.31,.51]} scale={.65}><Cup/></group></group>;
const Coins=({n,t}:{n:number,t:number})=><group>{Array.from({length:10},(_,i)=>i<n?<group key={i} position={[-1.42+(i%5)*.24,.19+Math.floor(i/5)*.10,.70]} rotation={[0,t*.7+i,Math.PI/2]}><mesh><cylinderGeometry args={[.105,.105,.055,20]}/><meshStandardMaterial color="#e7b54b" metalness={.22} roughness={.38}/></mesh></group>:null)}</group>;
const Car=()=> <group position={[.5,0,.1]}><Box p={[0,.49,0]} s={[2.0,.62,1.07]} c="#567b8a"/><Box p={[-.18,.92,0]} s={[1.02,.47,.94]} c="#b4d5dc"/><Box p={[-.18,1.18,0]} s={[1.07,.10,.98]} c="#567b8a"/>{[-.66,.66].flatMap(x=>[-.55,.55].map(z=><mesh key={x+":"+z} position={[x,.28,z]} rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[.31,.31,.19,20]}/><meshStandardMaterial color="#222b30"/></mesh>))}</group>;
const House=()=> <group position={[.1,0,0]}><Box p={[0,1.10,0]} s={[2.40,2.2,1.36]} c="#d9c6a7"/><Box p={[0,2.25,0]} s={[2.65,.18,1.55]} c="#784d45"/><Box p={[.42,.55,.72]} s={[.56,1.1,.10]} c="#56716e"/><Box p={[-.59,1.37,.72]} s={[.69,.67,.10]} c="#9bc6d1"/><Box p={[-.59,1.37,.79]} s={[.06,.67,.06]} c="#ede5d7"/><Box p={[-.59,1.37,.79]} s={[.69,.06,.06]} c="#ede5d7"/></group>;
const Phrases:[number,number,string][]=[[0.32,2.53,"Ben wasn't trying to change his life."],[2.96,4.21,"He just wanted a coffee maker."],[4.92,8.12,"Pretty modest ambitions for a man who'd worked all month."],[8.89,9.93,"His paycheck arrived."],[10.29,11.25,"So did the rent,"],[11.54,12.38,"the electric bill,"],[12.81,13.91,"and his car insurance."],[14.52,16.1,"Remarkably organized bunch."],[16.52,17.72,"Not one of them was late."],[18.68,20.52,"At the store, Ben bought coffee."],[21.25,22.06,"Not a coffee maker."],[22.79,23.14,"Coffee."],[24.18,25.28,"According to his achievements,"],[25.66,28.39,"Ben had earned the right to live another month."],[29.07,30.35,"And even drive to work..."],[30.99,31.66,"to earn another one."]];
const sub=(t:number)=>{const a=Phrases.find(([s,e])=>t>=s&&t<e);if(!a)return "";const words=a[2].split(" "), chunks=[];for(let i=0;i<words.length;i+=3)chunks.push(words.slice(i,i+3).join(" "));return chunks[Math.min(chunks.length-1,Math.floor((t-a[0])/(a[1]-a[0])*chunks.length))];};

type Shot={s:number;scene:string;target:V;cam:V;hud:string;tag:string;fx:string};
const S:Shot[]=[
{s:0,scene:"shop",target:[1.05,1.85,.1],cam:[2.0,.65,3.8],hud:"NEW QUEST",tag:"COFFEE MAKER",fx:"gold"},
{s:1.3,scene:"shop",target:[-.82,2.50,0],cam:[.4,.25,2.5],hud:"MISSION ACCEPTED",tag:"ONE SIMPLE PLAN",fx:"gold"},
{s:2.96,scene:"shop",target:[.25,1.65,0],cam:[3.4,1.2,5.4],hud:"WISHLIST",tag:"COFFEE MAKER",fx:"spark"},
{s:4.92,scene:"home",target:[-.80,1.95,.35],cam:[.65,.55,2.9],hud:"DAY 30",tag:"STILL ON THE WISHLIST",fx:"none"},
{s:6.55,scene:"home",target:[.3,1.45,0],cam:[-3.1,1.6,5.1],hud:"ONE MONTH LATER",tag:"",fx:"none"},
{s:8.89,scene:"home",target:[-.75,2.0,0],cam:[1.2,.3,3.4],hud:"PAYDAY!",tag:"+10 COINS",fx:"gold"},
{s:9.32,scene:"home",target:[-.75,1.6,0],cam:[-2.7,.7,4.7],hud:"INVENTORY FULL",tag:"10 / 10",fx:"gold"},
{s:9.8,scene:"home",target:[-.75,2.5,0],cam:[.1,.2,2.5],hud:"READY TO SHOP",tag:"",fx:"spark"},
{s:10.29,scene:"rent",target:[-.75,1.95,0],cam:[2.2,.75,4.5],hud:"LANDLORD JOINED",tag:"RENT  −5",fx:"red"},
{s:10.94,scene:"rent",target:[-.75,2.5,0],cam:[.3,.15,2.5],hud:"BALANCE: 5",tag:"",fx:"red"},
{s:11.54,scene:"electric",target:[.2,1.65,0],cam:[-2.8,.7,4.8],hud:"ELECTRIC BILL",tag:"−2 COINS",fx:"red"},
{s:12.1,scene:"electric",target:[-.75,2.45,0],cam:[.35,.1,2.5],hud:"BALANCE: 3",tag:"",fx:"red"},
{s:12.81,scene:"insurance",target:[.3,1.6,0],cam:[3.1,1.3,5.0],hud:"CAR INSURANCE",tag:"−2 COINS",fx:"red"},
{s:14.52,scene:"home",target:[-.75,2.5,0],cam:[.25,.25,2.65],hud:"BALANCE: 1",tag:"UH-OH.",fx:"red"},
{s:16.52,scene:"street",target:[0,1.45,0],cam:[3.1,1.4,5.4],hud:"TO THE STORE",tag:"",fx:"speed"},
{s:18.68,scene:"shop",target:[.4,1.5,0],cam:[-3.3,1.2,5.3],hud:"SHOP OPEN",tag:"",fx:"speed"},
{s:19.15,scene:"shop",target:[1.05,1.8,.1],cam:[1.6,.45,3.0],hud:"BUY?",tag:"COFFEE MAKER",fx:"none"},
{s:19.55,scene:"shop",target:[-.82,2.5,0],cam:[.2,.2,2.6],hud:"INSUFFICIENT FUNDS",tag:"",fx:"red"},
{s:20,scene:"cup",target:[-.48,1.9,.15],cam:[.8,.35,3.2],hud:"ITEM ACQUIRED",tag:"ONE CUP OF COFFEE",fx:"gold"},
{s:21.25,scene:"shop",target:[1.05,1.8,.1],cam:[1.6,.45,3.0],hud:"STILL LOCKED",tag:"COFFEE MAKER",fx:"red"},
{s:22.79,scene:"cup",target:[-.48,1.9,.15],cam:[.8,.35,3.2],hud:"ITEM ACQUIRED",tag:"ONE CUP OF COFFEE",fx:"gold"},
{s:24.18,scene:"cup",target:[-.5,2.0,0],cam:[-2.2,.5,4.5],hud:"ACHIEVEMENTS",tag:"2 NEW",fx:"spark"},
{s:25.66,scene:"house",target:[.1,1.05,0],cam:[3,2.2,4.8],hud:"ACHIEVEMENT UNLOCKED",tag:"30 MORE DAYS AT HOME",fx:"confetti"},
{s:29.07,scene:"car",target:[.35,.65,0],cam:[2.7,1.9,4.8],hud:"ACHIEVEMENT UNLOCKED",tag:"COMMUTE UNLOCKED",fx:"confetti"},
{s:30.35,scene:"cup",target:[-.5,2.45,0],cam:[.2,.2,2.7],hud:"MONTH COMPLETE",tag:"",fx:"none"},
{s:31,scene:"shop",target:[1.05,1.8,.1],cam:[1.5,.4,3.4],hud:"STILL LOCKED",tag:"COFFEE MAKER",fx:"red"}
];
const Camera=({shot,u}:{shot:Shot,u:number})=>{const {camera}=useThree();useLayoutEffect(()=>{const q=ease(u),a=shot.cam;camera.position.set(shot.target[0]+a[0]*(1-.13*q)+.17*Math.sin(u*2.7),shot.target[1]+a[1]+.08*Math.sin(u*3.1),shot.target[2]+a[2]*(1-.17*q));camera.lookAt(...shot.target);camera.updateProjectionMatrix();},[camera,shot,u]);return null};
const Plant=({p}:{p:V})=><group position={p}><Box p={[0,.22,0]} s={[.38,.44,.38]} c="#c78e69"/>{[-1,0,1].map(i=><group key={i} position={[i*.12,.65,0]} rotation={[0,0,i*.42]}><Box p={[0,.1,0]} s={[.18,.7,.13]} c={i===0?"#3f855c":"#62aa6e"}/></group>)}</group>;
const Shop=()=> <group><Box p={[0,2.2,-2.5]} s={[12,4.4,.24]} c="#e1d8c6"/><Box p={[0,3.6,-2.34]} s={[12,.25,.12]} c="#315a63"/><Box p={[1.10,.58,.24]} s={[1.18,1.13,.86]} c="#b79873"/><Box p={[1.10,1.17,.24]} s={[1.32,.12,1.02]} c="#6d6151"/><Machine p={[1.10,1.23,.24]}/>{[-3.4,-1.7,2.2,3.8].map((x,i)=><group key={x}><Box p={[x,.9,-1.75]} s={[1.35,1.8,.6]} c="#9d775b"/>{[.35,.95,1.55].map(y=><Box key={y} p={[x,y,-1.40]} s={[1.45,.09,.69]} c="#d3b18a"/>)}{[.5,1.1,1.7].map((y,j)=><Box key={y} p={[x-.33+(j%2)*.5,y,-1.39]} s={[.36,.26,.34]} c={["#77959d","#e9bc6d","#c57662"][(i+j)%3]}/>)}</group>)}<Plant p={[-2.8,0,.3]}/><Box p={[2.8,2,-2.34]} s={[1.4,1.65,.12]} c="#94bac9"/><Box p={[2.8,2,-2.24]} s={[.08,1.65,.08]} c="#f3e7d4"/></group>;
const Home=()=> <group><Box p={[0,2.2,-2.5]} s={[12,4.4,.24]} c="#e8dfcd"/><Box p={[-2.3,2.3,-2.35]} s={[2.0,1.55,.14]} c="#91bdcd"/><Box p={[-2.3,2.3,-2.25]} s={[.08,1.55,.09]} c="#f6eee0"/><Box p={[-2.3,2.3,-2.25]} s={[2,.08,.09]} c="#f6eee0"/><Box p={[1.3,.4,-1]} s={[2.2,.65,.95]} c="#79958e"/><Box p={[1.3,.94,-1.38]} s={[2.2,.6,.22]} c="#6c8c85"/>{[-.95,.95].map(x=><Box key={x} p={[1.3+x,.75,-1]} s={[.25,.45,.95]} c="#6c8c85"/>)}<Box p={[.5,.52,1.05]} s={[1.0,.12,.65]} c="#9d775b"/><Box p={[.5,.25,1.05]} s={[.13,.5,.13]} c="#6e5346"/><Plant p={[3,0,-1.4]}/><Box p={[1.4,2.3,-2.33]} s={[.8,.95,.08]} c="#b78c70"/><Box p={[1.4,2.3,-2.26]} s={[.64,.77,.03]} c="#c4d9d4"/></group>;
const Street=()=> <group>{[-4,-2,0,2,4].map((x,i)=><group key={x}><Box p={[x,1.6,-2.7]} s={[1.7,3.2,1.2]} c={["#c99a83","#9bb2b4","#e1cc9e"][i%3]}/>{[.8,1.8,2.7].map(y=><Box key={y} p={[x,y,-2.07]} s={[.85,.48,.06]} c="#5d8596"/>)}</group>)}<Box p={[0,.01,1.1]} s={[14,.04,1.6]} c="#75858d"/>{[-4,-2,0,2,4].map(x=><Box key={x} p={[x,.04,1.05]} s={[.7,.04,.05]} c="#f5d686"/>)}</group>;
const Burst=({t,kind}:{t:number,kind:string})=><>{Array.from({length:kind==="confetti"?28:kind==="gold"?18:kind==="red"?12:0},(_,i)=>{const a=i*2.39996,life=clamp(t),rad=(.15+life*2.0)*(1+(i%4)*.08),x=Math.cos(a)*rad,y=1.75+Math.sin(a)*rad*.65+life*.35,z=.2+Math.sin(a*2)*.55;return <group key={i} position={[x,y,z]} rotation={[t*5+i,t*4+i,t*3]} scale={Math.max(.05,1-life*.78)}>{kind==="gold"?<mesh><cylinderGeometry args={[.10,.10,.045,12]}/><meshStandardMaterial color="#f0c44f" emissive="#a66c14" emissiveIntensity={.18}/></mesh>:<Box p={[0,0,0]} s={[.11,.22,.07]} c={kind==="red"?"#dc5c4d":["#ffce5e","#66d7be","#d884a3","#79b1f1"][i%4]}/>}</group>})}</>;
const Icons=({scene,t}:{scene:string,t:number})=>{const y=1.55+.18*Math.sin(t*5);return <group position={[1.1,y,.05]} rotation={[0,t*.7,0]}>{scene==="rent"?<group scale={.65}><House/></group>:scene==="insurance"?<group scale={.75}><Car/></group>:<><Box p={[0,0,0]} s={[.44,.62,.22]} c="#ffcb64"/><Box p={[.10,-.37,0]} s={[.23,.25,.20]} c="#f5e1af"/></>}</group>};
const Motion=({cover=0}:{cover?:number})=>{const f=useCurrentFrame(),{fps,width,height}=useVideoConfig(),t=cover===1?2.75:cover===2?14.85:cover===3?31.5:f/fps;
const k=Math.max(0,S.findLastIndex(a=>a.s<=t)),s=S[k],end=S[k+1]?.s??33.5,u=clamp((t-s.s)/(end-s.s)),inTime=t-s.s,scene=s.scene,home=["home","rent","electric","insurance"].includes(scene),shop=["shop","cup"].includes(scene),outside=["street","house","car"].includes(scene),happy=t>=8.89&&t<10.29, upset=t>=10.29&&t<20.0,hold=scene==="cup"?1:0,amount=t<8.89?1:t<10.29?10:t<11.54?5:t<12.81?3:1;
const tx=scene==="street"?.95*Math.sin((t-16.52)*1.5):scene==="cup"?-.48:home?-.75:-.82;
const pop=1+.14*Math.sin(Math.PI*clamp(inTime/.28)),fade=ease(inTime/.16),flash=(1-clamp(inTime/.18))*(s.fx==="red"?.22:.11);
const line=sub(t);const capTitle=cover===1?"PAYDAY!":cover===2?"WHERE DID IT GO?":"STILL LOCKED";
return <AbsoluteFill style={{background:"#dce9ec",fontFamily:"Arial,sans-serif"}}>
<ThreeCanvas width={width} height={height} camera={{position:[2,3,7],fov:38}}>
<Camera shot={s} u={u}/><color attach="background" args={[outside?"#9dd2df":home?"#e6e1d7":"#c7e4e6"]}/><ambientLight intensity={1.4}/><directionalLight position={[3,7,5]} intensity={2.2}/><directionalLight position={[-4,3,-4]} intensity={.9} color="#b4e0ff"/>
<Box p={[0,-.13,0]} s={[14,.22,10]} c={outside?"#a4b8aa":home?"#bea88a":"#b9c9c4"}/>
{Array.from({length:9},(_,i)=><Box key={i} p={[-4+i,0.001,0]} s={[.017,.015,8]} c="#a7b2aa"/>)}
{home&&<Home/>}{shop&&<Shop/>}{scene==="street"&&<Street/>}{scene==="house"&&<><Street/><House/></>}{scene==="car"&&<><Street/><Car/></>}{["rent","electric","insurance"].includes(scene)&&<Icons scene={scene} t={inTime}/>}
{!["house","car"].includes(scene)&&<><mesh position={[tx,.012,0]} rotation={[-Math.PI/2,0,0]}><circleGeometry args={[.55,32]}/><meshBasicMaterial color="#273e42" transparent opacity={.16}/></mesh><Ben t={t} x={tx} z={0} turn={scene==="street"?.8:scene==="shop"?.16:0} walk={scene==="street"?1:scene==="shop"&&t>=18.68&&t<19.15?.65:0} hold={hold||((home&&t<10.29)? .45:0)} phone={home} face={upset||t>=30.35?1:0} jump={happy?.28*Math.abs(Math.sin(t*6)):0} gesture={happy?.9*Math.abs(Math.sin(t*5)):upset?.35*Math.sin(t*7):.2*Math.sin(t*4)}/></>}
{scene==="cup"&&<group position={[1.45,1.4,.1]}><Cup/></group>}{s.fx!=="none"&&<Burst t={clamp(inTime/.95)} kind={s.fx}/>}
</ThreeCanvas>
{flash>0&&<AbsoluteFill style={{background:s.fx==="red"?"#db4b36":"#fff7dc",opacity:flash,pointerEvents:"none"}}/>}
<div style={{position:"absolute",top:140,left:65,right:65,fontSize:32,fontWeight:800,letterSpacing:2,color:"#20434c",textShadow:"0 1px 3px #fff"}}>IF REAL LIFE WAS ROBLOX <span style={{float:"right"}}>01</span></div>
{cover===0?<><div style={{position:"absolute",top:225,left:65,right:65,transform:"translateY("+((1-fade)*-30)+"px) scale("+pop+")",opacity:fade,borderRadius:24,background:s.fx==="red"?"#9f3b35":"#183840",padding:"19px 26px",color:"#fff",fontWeight:900,fontSize:s.hud.length>21?38:49,boxShadow:"0 10px 24px #0004"}}>{s.hud}{s.tag&&<div style={{fontSize:35,marginTop:8,color:s.fx==="red"?"#ffd1bc":"#ffe095"}}>{s.tag}</div>}{home&&t>=8.89&&<div style={{display:"flex",gap:10,marginTop:12}}>{Array.from({length:10},(_,i)=><div key={i} style={{width:53,height:21,borderRadius:5,background:i<amount?"#f3bd56":"#8a9490"}}/>)}</div>}</div>
{(s.fx==="gold"||s.fx==="red"||s.fx==="confetti")&&inTime<.8&&<div style={{position:"absolute",right:75,top:460+85*ease(inTime/.8),fontSize:74,fontWeight:900,color:s.fx==="red"?"#ff7b5d":"#ffdc6b",textShadow:"0 4px 5px #192e35",opacity:1-ease(inTime/.8)}}>{s.fx==="red"?"!":s.fx==="confetti"?"★":"+"}</div>}
{line&&<div style={{position:"absolute",bottom:250,left:75,right:75,textAlign:"center",fontSize:64,fontWeight:900,color:"#fff",WebkitTextStroke:"1px #192e35",textShadow:"0 4px 6px #000e",lineHeight:1.04}}>{line.split(" ").map((w,i,a)=><span key={i} style={{color:i===a.length-1?"#ffdf75":"white"}}>{w}{i<a.length-1?" ":""}</span>)}</div>}</>:<><div style={{position:"absolute",top:225,left:65,right:65,background:cover===2?"#a94038":"#173d47",borderRadius:24,padding:23,color:"#fff",fontWeight:900,fontSize:cover===2?80:100,lineHeight:1.0,textAlign:"center"}}>{capTitle}</div><div style={{position:"absolute",bottom:260,left:65,right:65,padding:24,background:"#f5e5c4",borderRadius:18,color:"#173d47",fontSize:55,fontWeight:900,textAlign:"center"}}>{cover===1?"ONE SIMPLE QUEST":cover===2?"SALARY VS. REAL LIFE":"COFFEE MAKER"}</div></>}
</AbsoluteFill>};
const Root=()=> <><Composition id="PaydayV3" component={Motion} durationInFrames={1005} fps={30} width={1080} height={1920} defaultProps={{cover:0}}/>{[1,2,3].map(i=><Composition key={i} id={"PaydayV3Cover"+i} component={Motion} durationInFrames={1} fps={30} width={1080} height={1920} defaultProps={{cover:i}}/>)}</>;
registerRoot(Root);
