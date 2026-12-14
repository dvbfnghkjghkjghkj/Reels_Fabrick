import React from 'react';
import {AbsoluteFill, Composition, OffthreadVideo, Audio, Img, staticFile, registerRoot, useCurrentFrame, interpolate} from 'remotion';
const bg='#050d1c',font='Arial, sans-serif',cyan='#79f4ff';
const Film=()=>{const f=useCurrentFrame();return <AbsoluteFill style={{backgroundColor:bg,fontFamily:font,color:'white'}}>
<OffthreadVideo src={staticFile('birth-ai.mp4')} style={{width:'100%',height:'100%',objectFit:'cover'}} muted/>
<Audio src={staticFile('birth-sound.wav')}/>
<AbsoluteFill style={{background:'linear-gradient(180deg,rgba(0,0,0,.4),transparent 25%,transparent 75%,rgba(0,0,0,.65))'}}/>
<div style={{position:'absolute',top:110,left:76,fontSize:36,letterSpacing:5,color:cyan}}>REELS FABRIK / 3D LAB</div>
<div style={{position:'absolute',bottom:230,left:80,right:80,fontWeight:900,fontSize:96,lineHeight:1.05,opacity:interpolate(f,[0,12,65,84,219,240,290,299],[0,1,1,0,0,1,1,0],{extrapolateRight:'clamp'})}}>{f<100?'ИЗ КРЕМНИЯ':'РОЖДЕНИЕ ИИ'}</div>
</AbsoluteFill>};
const Cover=({variant=1}:{variant:number})=><AbsoluteFill style={{backgroundColor:bg,color:'#fff',fontFamily:font}}>
<Img src={staticFile('birth-cover-'+variant+'.png')} style={{position:'absolute',width:'100%',height:'100%',objectFit:'cover'}}/>
<AbsoluteFill style={{background:'linear-gradient(180deg,#050d1ccc,transparent 35%,transparent 62%,#050d1cee)'}}/>
<div style={{position:'absolute',top:105,left:80,fontSize:39,letterSpacing:4,color:cyan}}>REELS FABRIK / 3D LAB</div>
{variant===1?<div style={{position:'absolute',bottom:220,left:80,right:80,fontSize:121,fontWeight:900,lineHeight:.98}}>РОЖДЕНИЕ<br/><span style={{color:cyan}}>ИИ</span></div>:variant===2?<div style={{position:'absolute',top:230,left:75,right:75,fontSize:98,fontWeight:900,lineHeight:1.03}}>ИЗ<br/>КРЕМНИЯ<br/>В СЕТЬ</div>:<><div style={{position:'absolute',top:255,left:80,fontSize:150,fontWeight:900,color:cyan}}>C++</div><div style={{position:'absolute',bottom:230,left:80,right:80,fontSize:88,fontWeight:900}}>3D ИЗ КОДА</div></>}
</AbsoluteFill>;
const Root=()=> <><Composition id="CppHybrid" component={Film} width={1080} height={1920} fps={30} durationInFrames={300}/>{[1,2,3].map(variant=><Composition key={variant} id={'CppCover'+variant} component={Cover} defaultProps={{variant}} width={1080} height={1920} fps={30} durationInFrames={1}/>)}</>;
registerRoot(Root);