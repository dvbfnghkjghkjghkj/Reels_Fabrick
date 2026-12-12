import React from "react";
import {AbsoluteFill, Composition, registerRoot, useCurrentFrame, useVideoConfig} from "remotion";
import {ThreeCanvas} from "@remotion/three";
const clamp=(v:number)=>Math.max(0,Math.min(1,v));
const ease=(v:number)=>{const a=clamp(v);return a*a*(3-2*a);};
type V=[number,number,number];
const Box=({p,s,c}:{p:V,s:V,c:string})=><mesh position={p}><boxGeometry args={s}/><meshStandardMaterial color={c} roughness={.85}/></mesh>;
const skin="#B9825D",shirt="#284D56",pants="#39404D",hair="#352B27",accent="#D9C6A7";
const Cup=()=> <group><mesh><cylinderGeometry args={[.15,.105,.27,24]}/><meshStandardMaterial color="#f5eee2"/></mesh><mesh position={[0,.135,0]}><cylinderGeometry args={[.155,.155,.035,24]}/><meshStandardMaterial color="#343238"/></mesh><mesh position={[0,0,0]}><cylinderGeometry args={[.14,.12,.12,24]}/><meshStandardMaterial color="#a66b3f"/></mesh></group>;
const Ben=({t}:{t:number})=>{
 const x=-1.7+1.7*ease(t/3); const walking=t<3?Math.sin(t*2*Math.PI*1.35)*Math.sin(Math.PI*clamp(t/3))*.60:0;
 const reach=ease((t-3)/1.8),lift=ease((t-5)/1.5),react=ease((t-7)/.5);
 const a=-.80*reach-.62*lift, b=-.35*reach-.68*lift;
 return <group position={[x,.08*Math.abs(walking),0]}>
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
    {t>=5&&<group position={[.14,-.35,.05]} rotation={[-a-b-walking,0,0]}><Cup/></group>}</group>
  </group>
 </group>;
};
const Test=()=>{const f=useCurrentFrame(),{fps,width,height}=useVideoConfig(),t=f/fps;return <AbsoluteFill style={{background:"#dce9ec",fontFamily:"Arial,sans-serif"}}>
 <ThreeCanvas width={width} height={height} camera={{position:[4.2,3.8,8.5],fov:36}} onCreated={({camera})=>camera.lookAt(-.35,1.35,0)}>
  <color attach="background" args={["#dce9ec"]}/><ambientLight intensity={1.35}/><directionalLight position={[3,7,5]} intensity={2.2}/><directionalLight position={[-4,3,-4]} intensity={.7}/>
  <group position={[0,-.14,0]}><Box p={[0,0,0]} s={[13,.22,10]} c="#b9c9c4"/><Box p={[0,2,-2.7]} s={[13,4,.2]} c="#e5dfd1"/><Box p={[-2.2,2,-2.55]} s={[2.1,1.4,.15]} c="#8eb8c9"/><Box p={[-2.2,2,-2.43]} s={[.08,1.4,.12]} c="#eae6d9"/></group>
  <Box p={[1.03,1.366,.78]} s={[1.04,.18,.95]} c="#ad835a"/><Box p={[1.03,.638,.78]} s={[.18,1.276,.18]} c="#695340"/>
  {t<5&&<group position={[.69,1.591,.712]}><Cup/></group>}
  <Ben t={t}/>
 </ThreeCanvas>
 <div style={{position:"absolute",top:150,left:64,right:64,color:"#173d47",fontSize:42,fontWeight:800,letterSpacing:2}}>BEN / MOTION TEST</div>
 {t>=7&&<div style={{position:"absolute",top:320,left:64,right:64,background:"#183840",color:"#fff",padding:30,borderRadius:24,fontSize:46,fontWeight:800,opacity:ease((t-7)/.25)}}>ACHIEVEMENT UNLOCKED<div style={{fontSize:35,marginTop:12,color:"#a6f1c1"}}>COFFEE ACQUIRED</div></div>}
 </AbsoluteFill>};
const Root=()=> <Composition id="BenMotionTest" component={Test} durationInFrames={300} fps={30} width={1080} height={1920}/>;
registerRoot(Root);
