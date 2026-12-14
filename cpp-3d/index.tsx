import React from 'react';
import {AbsoluteFill, Composition, OffthreadVideo, Img, staticFile, registerRoot, useCurrentFrame, interpolate} from 'remotion';
const bg='#081523';
const font='Arial, sans-serif';
const words=['СВЕТ В ДВИЖЕНИИ','3D БЕЗ ВИДЕОГЕНЕРАЦИИ','КОД ПРЕВРАЩАЕТСЯ В КИНО'];
const Film=()=>{const f=useCurrentFrame();return <AbsoluteFill style={{backgroundColor:bg,fontFamily:font,color:'white'}}>
<OffthreadVideo src={staticFile('cpp-lamp.mp4')} style={{width:'100%',height:'100%',objectFit:'cover'}} muted/>
<AbsoluteFill style={{background:'linear-gradient(180deg,rgba(0,0,0,.65),transparent 30%,transparent 65%,rgba(0,0,0,.85))'}}/>
<div style={{position:'absolute',top:110,left:75,fontSize:42,letterSpacing:6,color:'#ffca85'}}>REELS FABRIK / 3D LAB</div>
<div style={{position:'absolute',bottom:210,left:80,right:80,fontWeight:900,fontSize:78,lineHeight:1.04,opacity:interpolate(f%60,[0,8,52,59],[0,1,1,0],{extrapolateRight:'clamp'})}}>{words[Math.min(2,Math.floor(f/60))]}</div>
<div style={{position:'absolute',bottom:115,left:80,right:80,height:9,background:'#345',borderRadius:10}}><div style={{width:(f+1)/180*100+'%',height:'100%',background:'#ffb45f'}}/></div>
</AbsoluteFill>};
const Cover=({variant=1}:{variant:number})=><AbsoluteFill style={{backgroundColor:bg,color:'#fff',fontFamily:font}}>
<Img src={staticFile('cpp-cover-'+variant+'.png')} style={{position:'absolute',width:'100%',height:'100%',objectFit:'cover',opacity:variant===2?.66:1}}/>
<AbsoluteFill style={{background:variant===2?'linear-gradient(135deg,#102338bb,transparent,#100a05ee)':'linear-gradient(180deg,#07111bdd,transparent 45%,#07111bee)'}}/>
<div style={{position:'absolute',top:110,left:80,fontSize:42,letterSpacing:5,color:'#ffbd75'}}>3D LAB / 0{variant}</div>
{variant===1?<div style={{position:'absolute',bottom:230,left:75,right:75,fontSize:128,fontWeight:900,lineHeight:.98}}>КОД<br/>СТАЛ<br/><span style={{color:'#ffb45f'}}>КИНО</span></div>:variant===2?<div style={{position:'absolute',left:65,right:65,top:520,fontSize:116,fontWeight:900,lineHeight:1,borderLeft:'16px solid #ffb45f',paddingLeft:35}}>ЭТО<br/>НЕ<br/>НЕЙРОВИДЕО</div>:<><div style={{position:'absolute',top:270,left:80,fontSize:170,fontWeight:900,color:'#ffb45f'}}>C++</div><div style={{position:'absolute',bottom:200,left:80,right:80,fontSize:85,fontWeight:900,lineHeight:1.05}}>3D СЦЕНА<br/>ИЗ КОДА</div></>}
</AbsoluteFill>;
const Root=()=> <><Composition id="CppHybrid" component={Film} width={1080} height={1920} fps={30} durationInFrames={180}/>{[1,2,3].map(variant=><Composition key={variant} id={'CppCover'+variant} component={Cover} defaultProps={{variant}} width={1080} height={1920} fps={30} durationInFrames={1}/>)}</>;
registerRoot(Root);
