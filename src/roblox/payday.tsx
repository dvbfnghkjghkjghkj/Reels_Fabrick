import React from "react";
import {AbsoluteFill, Composition, registerRoot, useCurrentFrame, useVideoConfig} from "remotion";
import {ThreeCanvas} from "@remotion/three";
const clamp=(v:number)=>Math.max(0,Math.min(1,v));
const ease=(v:number)=>{const a=clamp(v);return a*a*(3-2*a);};
type V=[number,number,number];
const Box=({p,s,c}:{p:V,s:V,c:string})=><mesh position={p}><boxGeometry args={s}/><meshStandardMaterial color={c} roughness={.85}/></mesh>;
const skin="#B9825D",shirt="#284D56",pants="#39404D",hair="#352B27",accent="#D9C6A7";
const Cup=()=> <group><mesh><cylinderGeometry args={[.15,.105,.27,24]}/><meshStandardMaterial color="#f5eee2"/></mesh><mesh position={[0,.135,0]}><cylinderGeometry args={[.155,.155,.035,24]}/><meshStandardMaterial color="#343238"/></mesh><mesh position={[0,0,0]}><cylinderGeometry args={[.14,.12,.12,24]}/><meshStandardMaterial color="#a66b3f"/></mesh></group>;
const Ben=({t,walk=0,hold=0,face=0,x=0,z=0,turn=0}:{t:number,walk?:number,hold?:number,face?:number,x?:number,z?:number,turn?:number})=>{
 const walking=Math.sin(t*2*Math.PI*1.45)*walk*.48;
 const reach=hold, lift=hold*.65, react=face;
 const a=-.80*reach-.62*lift, b=-.35*reach-.68*lift;
 return <group position={[x,.05*Math.abs(walking),z]} rotation={[0,turn,0]}>
  <Box p={[0,1.69,0]} s={[.78,.78,.44]} c={shirt}/>
  <Box p={[0,2.13,0]} s={[.30,.15,.29]} c={skin}/>
  <Box p={[0,1.88,.226]} s={[.08,.32,.017]} c={accent}/><Box p={[-.22,1.76,.229]} s={[.16,.16,.022]} c="#38636B"/>
  <group position={[0,2.49,.015]} rotation={[0,0,-.08*react]}>
   <Box p={[0,0,0]} s={[.69,.66,.61]} c={skin}/><Box p={[0,.34,-.03]} s={[.75,.16,.65]} c={hair}/><Box p={[0,.10,-.255]} s={[.71,.43,.16]} c={hair}/><Box p={[-.18,.25,.25]} s={[.38,.15,.15]} c={hair}/>
   {[-.17,.17].map((e,i)=><group key={i}><Box p={[e,.03,.311]} s={[.069,.095*(1-.45*react),.018]} c="#272524"/><group position={[e,.16+.035*react,.311]} rotation={[0,0,(i?-.22:.22)*react]}><Box p={[0,0,0]} s={[.12,.03,.018]} c={hair}/></group></group>)}
   <Box p={[0,-.14,.312]} s={[.16,.035+.025*react,.018]} c="#694631"/><Box p={[.075,-.12-.04*react,.312]} s={[.035,.053,.018]} c="#694631"/>
  </group>
  {[-1,1].map((side,i)=><group key={side} position={[side*.205,1.215,0]} rotation={[side*walking,0,0]}><Box p={[0,-.425,0]} s={[.36,.85,.39]} c={pants}/><Box p={[0,-.945,.08]} s={[.40,.22,.58]} c="#25272B"/><Box p={[0,-1.07,.08]} s={[.40,.045,.59]} c={accent}/></group>)}
  <group position={[-.55,2.05,0]} rotation={[-walking,0,0]}><Box p={[0,-.26,0]} s={[.28,.52,.36]} c={shirt}/><Box p={[0,-.65,0]} s={[.26,.27,.32]} c={shirt}/><Box p={[0,-.87,.01]} s={[.27,.19,.34]} c={skin}/></group>
  <group position={[.55,2.05,0]} rotation={[a+walking,0,0]}>
    <Box p={[0,-.26,0]} s={[.28,.52,.36]} c={shirt}/>
    <group position={[0,-.52,0]} rotation={[b,0,0]}><Box p={[0,-.135,0]} s={[.26,.27,.32]} c={shirt}/><Box p={[0,-.35,.01]} s={[.27,.19,.34]} c={skin}/>
    {hold>.65&&<group position={[.14,-.35,.05]} rotation={[-a-b-walking,0,0]}><Cup/></group>}</group>
  </group>
 </group>;
};

const Machine=({p=[0,0,0]}:{p?:V})=><group position={p}><Box p={[0,.52,0]} s={[.82,1.02,.58]} c="#253b40"/><Box p={[0,.91,.32]} s={[.80,.23,.22]} c="#bdc9c7"/><Box p={[0,.50,.30]} s={[.52,.47,.12]} c="#1a282b"/><Box p={[0,.15,.36]} s={[.87,.15,.64]} c="#b9c9c4"/><Box p={[.26,.91,.445]} s={[.10,.08,.02]} c="#a7e6ac"/><Box p={[-.20,.91,.45]} s={[.13,.09,.025]} c="#44565b"/><group position={[0,.31,.51]} scale={.65}><Cup/></group></group>;
const Coins=({n,t}:{n:number,t:number})=><group>{Array.from({length:10},(_,i)=>i<n?<group key={i} position={[-1.42+(i%5)*.24,.19+Math.floor(i/5)*.10,.70]} rotation={[0,t*.7+i,Math.PI/2]}><mesh><cylinderGeometry args={[.105,.105,.055,20]}/><meshStandardMaterial color="#e7b54b" metalness={.22} roughness={.38}/></mesh></group>:null)}</group>;
const Car=()=> <group position={[.5,0,.1]}><Box p={[0,.49,0]} s={[2.0,.62,1.07]} c="#567b8a"/><Box p={[-.18,.92,0]} s={[1.02,.47,.94]} c="#b4d5dc"/><Box p={[-.18,1.18,0]} s={[1.07,.10,.98]} c="#567b8a"/>{[-.66,.66].flatMap(x=>[-.55,.55].map(z=><mesh key={x+":"+z} position={[x,.28,z]} rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[.31,.31,.19,20]}/><meshStandardMaterial color="#222b30"/></mesh>))}</group>;
const House=()=> <group position={[.1,0,0]}><Box p={[0,1.10,0]} s={[2.40,2.2,1.36]} c="#d9c6a7"/><Box p={[0,2.25,0]} s={[2.65,.18,1.55]} c="#784d45"/><Box p={[.42,.55,.72]} s={[.56,1.1,.10]} c="#56716e"/><Box p={[-.59,1.37,.72]} s={[.69,.67,.10]} c="#9bc6d1"/><Box p={[-.59,1.37,.79]} s={[.06,.67,.06]} c="#ede5d7"/><Box p={[-.59,1.37,.79]} s={[.69,.06,.06]} c="#ede5d7"/></group>;
const Phrases:[number,number,string][]=[[0,1.81,"Ben had one plan for payday."],[2.35,3.34,"Buy a coffee maker."],[3.90,5.79,"He'd been looking at the same one all month."],[6.48,8.88,"Today, finally, his inventory was full."],[9.91,11.26,"Then the landlord joined the server."],[11.87,13.20,"So did the electric company."],[13.69,14.59,"And his car insurance."],[15.29,19.03,"By the time Ben got to the store, he could afford exactly one thing."],[19.76,20.36,"A cup of coffee."],[21.28,22.31,"He opened his achievements."],[23.07,27.53,"Apparently, he'd unlocked thirty more days in his own apartment and the ability to drive to work."],[28.23,29.50,"Not bad for a month of work."],[30.22,32.26,"The coffee maker was still a locked item."]];
const sub=(t:number)=>{const a=Phrases.find(([s,e])=>t>=s&&t<e);if(!a)return "";const words=a[2].split(" "), chunks=[];for(let i=0;i<words.length;i+=3)chunks.push(words.slice(i,i+3).join(" "));return chunks[Math.min(chunks.length-1,Math.floor((t-a[0])/(a[1]-a[0])*chunks.length))];};
const Pilot=({cover=0}:{cover?:number})=>{const f=useCurrentFrame(),{fps,width,height}=useVideoConfig(),t=cover===1?2.8:cover===2?14.8:cover===3?31.7:f/fps;
const scene=t<3.90?"shop":t<15.29?"home":t<21.28?"store":t<23.07?"store":t<25.5?"house":t<28.23?"car":"end";
const home=scene==="home",store=scene==="store",end=scene==="end",shop=scene==="shop",house=scene==="house",car=scene==="car";
const bought=t>=19.76;const move=store&&t<17.0;const face=home&&t>=9.91?ease((t-9.91)/.45):end?1:0;
const amount=t<6.48?1:t<9.91?10:t<11.87?5:t<13.69?3:1;
const hud=t<3.9?"QUEST: COFFEE MAKER":t<6.48?"WISHLIST":t<9.91?"PAYDAY!":t<11.87?"RENT":t<13.69?"ELECTRIC BILL":t<15.29?"CAR INSURANCE":t<19.76?"INSUFFICIENT FUNDS":t<21.28?"ITEM PURCHASED":t<23.07?"ACHIEVEMENTS":t<25.5?"30 MORE DAYS AT HOME":t<28.23?"COMMUTE UNLOCKED":t<30.22?"MONTH COMPLETE":"LOCKED";
const title=cover===1?"PAYDAY!":cover===2?"WHERE DID IT GO?":"30 MORE DAYS…";
const title2=cover===1?"ONE SIMPLE QUEST":cover===2?"SALARY VS. REAL LIFE":"COFFEE MAKER: LOCKED";
return <AbsoluteFill style={{background:"#dce9ec",fontFamily:"Arial,sans-serif"}}>
<ThreeCanvas width={width} height={height} camera={{position:[3.9,3.6,8.7],fov:36}} onCreated={({camera})=>camera.lookAt(0,1.35,0)}>
<color attach="background" args={[home?"#e6e1d7":"#dce9ec"]}/><ambientLight intensity={1.4}/><directionalLight position={[3,7,5]} intensity={2.2}/><directionalLight position={[-4,3,-4]} intensity={.7}/>
<Box p={[0,-.13,0]} s={[14,.22,10]} c={house||car?"#a4b8aa":home?"#bea88a":"#b9c9c4"}/>
{!house&&!car&&<><Box p={[0,2,-2.7]} s={[13,4,.2]} c={home?"#e8dfcd":"#dedbd0"}/><Box p={[-2.2,2,-2.55]} s={[2.1,1.4,.15]} c="#8eb8c9"/><Box p={[-2.2,2,-2.43]} s={[.08,1.4,.12]} c="#eae6d9"/></>}
{home&&<><Box p={[1.3,.57,-.6]} s={[1.30,1.12,.65]} c="#b69870"/><Box p={[1.3,1.17,-.6]} s={[1.45,.12,.75]} c="#745c48"/><Box p={[1.3,1.48,-.63]} s={[.52,.46,.12]} c="#273e47"/><Box p={[1.3,1.48,-.55]} s={[.44,.37,.025]} c="#9ed4d6"/><Coins n={amount} t={t}/></>}
{(shop||store||end)&&<><Box p={[1.10,.58,.24]} s={[1.18,1.13,.86]} c="#b79873"/><Box p={[1.10,1.17,.24]} s={[1.32,.12,1.02]} c="#6d6151"/><Machine p={[1.10,1.23,.24]}/>{store&&!bought&&<group position={[.67,1.41,.7]}><Cup/></group>}{shop&&<><Box p={[1.10,2.38,-.20]} s={[1.25,.12,.12]} c="#b4c6c3"/><Box p={[1.70,1.78,-.20]} s={[.08,1.23,.08]} c="#b4c6c3"/></>}</>}
{house&&<House/>}{car&&<Car/>}
{!house&&!car&&<Ben t={t} x={move?-.84-.42*(1-ease((t-15.29)/1.71)):-.84} z={move?-.65*(1-ease((t-15.29)/1.71)):0} walk={move?1:0} hold={(store&&bought)||end?ease((t-19.76)/.55):0} face={face} turn={(shop||end)? .16:0}/>}
</ThreeCanvas>
<div style={{position:"absolute",top:146,left:65,right:65,fontSize:32,fontWeight:800,letterSpacing:2,color:"#284D56"}}>IF REAL LIFE WAS ROBLOX <span style={{float:"right"}}>01</span></div>
{cover===0?<><div style={{position:"absolute",top:250,left:70,right:70,borderRadius:24,background:"#183840",padding:"25px 32px",color:"#fff",fontWeight:900,fontSize:46,boxShadow:"0 10px 24px #0003"}}>{hud}{home&&<div style={{display:"flex",gap:12,marginTop:16}}>{Array.from({length:10},(_,i)=><div key={i} style={{width:52,height:26,borderRadius:7,background:i<amount?"#f3bd56":"#47656b"}}/>)}</div>}</div><div style={{position:"absolute",bottom:260,left:75,right:75,textAlign:"center",fontSize:66,fontWeight:900,color:"white",WebkitTextStroke:"1px #192e35",textShadow:"0 4px 6px #000d",lineHeight:1.04}}>{sub(t)}</div></>:<><div style={{position:"absolute",top:255,left:60,right:60,background:cover===2?"#b84637":"#173d47",borderRadius:24,padding:35,color:"#fff",fontWeight:900,fontSize:112,lineHeight:.98,textAlign:"center"}}>{title}</div><div style={{position:"absolute",bottom:310,left:70,right:70,padding:24,background:"#f5e5c4",borderRadius:18,color:"#173d47",fontSize:60,fontWeight:900,textAlign:"center"}}>{title2}</div>{cover===2&&<div style={{position:"absolute",top:630,right:100,fontSize:76,fontWeight:900,color:"#bb4b39"}}>1 COIN LEFT</div>}</>}
</AbsoluteFill>};
const Root=()=> <><Composition id="PaydayFast" component={Pilot} durationInFrames={1005} fps={30} width={1080} height={1920} defaultProps={{cover:0}}/>{[1,2,3].map(i=><Composition key={i} id={"PaydayCover"+i} component={Pilot} durationInFrames={1} fps={30} width={1080} height={1920} defaultProps={{cover:i}}/>)}</>;
registerRoot(Root);
