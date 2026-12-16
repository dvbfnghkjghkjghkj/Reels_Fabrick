import React from "react";
import {AbsoluteFill,Audio,Composition,Easing,OffthreadVideo,interpolate,registerRoot,staticFile,useCurrentFrame} from "remotion";
const clamp=(v)=>Math.max(0,Math.min(1,v));
const fade=(f,a,b)=>interpolate(f,[a,a+7,b-7,b],[0,1,1,0],{extrapolateLeft:"clamp",extrapolateRight:"clamp",easing:Easing.out(Easing.cubic)});
const beats=[
 {from:7,to:62,text:"ЛАСТИК ВНУТРИ",size:33,top:84},
 {from:62,to:143,text:"КАРАНДАША",size:35,top:84},
 {from:153,to:190,text:"2 СМЕННЫХ",size:34,top:84},
 {from:190,to:230,text:"НАКОНЕЧНИКА",size:32,top:84},
 {from:230,to:270,text:"В КОМПЛЕКТЕ",size:34,top:84},
 {from:282,to:356,text:"ВЕЧНЫЙ КАРАНДАШ",size:34,top:745}
];
const Caption=({frame,beat})=>{
 const opacity=fade(frame,beat.from,beat.to);
 const y=interpolate(frame,[beat.from,beat.from+8],[14,0],{extrapolateLeft:"clamp",extrapolateRight:"clamp",easing:Easing.out(Easing.cubic)});
 return <div style={{position:"absolute",top:beat.top,left:22,right:22,display:"flex",justifyContent:"center",opacity,transform:"translateY("+y+"px)"}}>
  <div style={{padding:"12px 19px",borderRadius:13,background:"rgba(250,250,248,.88)",border:"1px solid rgba(12,28,44,.16)",boxShadow:"0 8px 26px rgba(0,0,0,.13)",color:"#0b1a2c",fontFamily:"Arial,sans-serif",fontSize:beat.size,lineHeight:1.08,fontWeight:900,letterSpacing:".25px",textAlign:"center",maxWidth:"100%"}}>{beat.text}</div>
 </div>;
};
const Movie=()=>{
 const frame=useCurrentFrame(),active=beats.find(b=>frame>=b.from&&frame<b.to);
 return <AbsoluteFill style={{backgroundColor:"#f6f6f3"}}>
  <OffthreadVideo src={staticFile("native.mp4")} style={{width:"100%",height:"100%",objectFit:"cover"}}/>
  <Audio src={staticFile("sound.wav")} volume={0.92}/>
  {active&&<Caption frame={frame} beat={active}/>}
  <div style={{position:"absolute",left:22,right:22,bottom:34,height:2,background:"rgba(12,28,44,.13)",borderRadius:2}}>
   <div style={{width:(clamp(frame/359)*100)+"%",height:2,background:"#162d45",borderRadius:2}}/>
  </div>
 </AbsoluteFill>;
};
const Cover=({startFrame,title,subtitle="",fontSize=100})=><AbsoluteFill style={{background:"#f3f4f4"}}>
 <OffthreadVideo src={staticFile("native.mp4")} startFrom={startFrame} style={{width:"100%",height:"100%",objectFit:"cover"}}/>
 <AbsoluteFill style={{background:"linear-gradient(180deg,rgba(5,14,25,.03) 0%,rgba(5,14,25,0) 38%,rgba(5,14,25,.52) 100%)"}}/>
 <div style={{position:"absolute",left:64,right:64,bottom:190,padding:"42px 32px 38px",borderRadius:34,background:"rgba(249,250,250,.94)",border:"2px solid rgba(14,32,49,.16)",boxShadow:"0 20px 70px rgba(0,0,0,.22)",color:"#0b1a2c",fontFamily:"Arial,sans-serif",fontSize:fontSize,fontWeight:900,lineHeight:1.02,letterSpacing:"-1.8px",textAlign:"center"}}>
  {title}
  {subtitle&&<div style={{fontSize:42,fontWeight:700,letterSpacing:0,marginTop:20,color:"#34475a"}}>{subtitle}</div>}
 </div>
 <div style={{position:"absolute",top:70,left:70,color:"rgba(10,25,40,.75)",fontSize:24,fontWeight:800,letterSpacing:4,fontFamily:"Arial,sans-serif"}}>ETERNAL PENCIL</div>
</AbsoluteFill>;
const Root=()=><>
 <Composition id="EternalPencilFast" component={Movie} width={540} height={960} fps={30} durationInFrames={360}/>
 <Composition id="CoverEraser" component={Cover} width={1080} height={1920} fps={30} durationInFrames={1} defaultProps={{startFrame:74,title:"ЛАСТИК ВНУТРИ\nКАРАНДАША",subtitle:"",fontSize:96}}/>
 <Composition id="CoverTips" component={Cover} width={1080} height={1920} fps={30} durationInFrames={1} defaultProps={{startFrame:194,title:"2 СМЕННЫХ\nНАКОНЕЧНИКА",subtitle:"В КОМПЛЕКТЕ",fontSize:88}}/>
 <Composition id="CoverHero" component={Cover} width={1080} height={1920} fps={30} durationInFrames={1} defaultProps={{startFrame:318,title:"ВЕЧНЫЙ\nКАРАНДАШ",subtitle:"",fontSize:112}}/>
</>;
registerRoot(Root);
