import React from 'react';
import {AbsoluteFill,Composition,registerRoot,useCurrentFrame,interpolate} from 'remotion';
import {loadFont} from '@remotion/google-fonts/Nunito';
const {fontFamily}=loadFont('normal',{weights:['800'],subsets:['cyrillic','latin']});
const words=[['Что',0],['подарить',.3],['бабушке',.8],['на',1.3],['Новый',1.4],['год,',1.8],['если',2.1],['ей,',2.4],['как',2.6],['всегда,',2.9],['ничего',3.4],['не',4.2],['нужно?',5.1]] as const;
const Captions=({f}:{f:number})=>{const t=f/30;let idx=0;words.forEach((w,i)=>{if(t>=w[1])idx=i});const u=Math.min(1,Math.max(0,(t-words[idx][1])/.16));const smooth=u*u*(3-2*u);const pos=idx-1+smooth;return <g fontFamily={fontFamily} fontWeight={800} textAnchor="middle" stroke="#151515" strokeWidth="2" strokeLinejoin="round" paintOrder="stroke fill">{words.map(([word],i)=>{const a=(i-pos)*1.05;return {word,i,a,z:Math.cos(a)}}).filter(w=>Math.abs(w.a)<1.55).sort((a,b)=>a.z-b.z).map(({word,i,a,z})=><text key={i} x={270+Math.sin(a)*178} y={790} fontSize={Math.min(46,390/word.length)*(.65+.35*z)} opacity={Math.min(1,z*2)} fill={['бабушке','Новый','год,','ничего'].includes(word)?'#FFDF00':'white'}>{word}</text>)}</g>};
const shadow={filter:'drop-shadow(3px 5px 3px #442b3044)'};
const Person=({grandma=false,x,y,f}:{grandma?:boolean,x:number,y:number,f:number})=>{
const nod=grandma?Math.sin(f*.14)*7:Math.sin(f*.07)*4;
const arm=Math.sin(f*.1)*15;
return <g transform={`translate(${x} ${y})`} style={shadow}>
<path d="M-65 115 Q-90 155 -70 260 L70 260 Q90 155 65 115Z" fill={grandma?'#9c5365':'#3e817c'}/>
<g transform={`rotate(${arm} -55 140)`}><path d="M-55 130 Q-85 130 -95 195 L-73 205 -35 155Z" fill={grandma?'#b46d7d':'#65a69a'}/><circle cx="-85" cy="204" r="13" fill="#eac09a"/></g>
<g transform={`rotate(${-arm-20} 55 140)`}><path d="M55 130 Q85 130 95 195 L73 205 35 155Z" fill={grandma?'#b46d7d':'#65a69a'}/><circle cx="85" cy="204" r="13" fill="#eac09a"/></g>
<g transform={`rotate(${nod} 0 90)`}>
<ellipse cy="43" rx="64" ry="76" fill={grandma?'#d5d0c6':'#704535'}/>
{grandma&&<circle cx="0" cy="-34" r="29" fill="#e4dfd4"/>}
<ellipse cy="53" rx="49" ry="58" fill="#f2c9a4"/>
<path d="M-49 32 Q-40 -30 0 -12 Q35 -24 49 32 Q10 15 -4 0 Q-20 23 -49 32" fill={grandma?'#e4dfd4':'#704535'}/>
{[-19,19].map(a=><g key={a}><ellipse cx={a} cy="48" rx="4" ry={f%79<4?1:6} fill="#493b39"/>{grandma&&<circle cx={a} cy="48" r="15" fill="none" stroke="#674a42" strokeWidth="3"/>}<ellipse cx={a*1.6} cy="67" rx="9" ry="5" fill="#d98f85"/></g>)}
{grandma&&<path d="M-4 48 H4" stroke="#674a42" strokeWidth="3"/>}
<path d={grandma?'M-13 79 Q0 93 13 79':'M-9 82 Q0 77 9 82'} stroke="#a65c59" strokeWidth="3" fill="none" strokeLinecap="round"/>
</g></g>};
const Gift=({x,y,f,i}:{x:number,y:number,f:number,i:number})=>{const s=interpolate(f,[i*12+10,i*12+24],[0,1],{extrapolateLeft:'clamp',extrapolateRight:'clamp'});return <g transform={`translate(${x} ${y+Math.sin(f*.08+i)*5}) scale(${s}) rotate(${Math.sin(f*.05+i)*5})`} style={shadow}><rect x="-32" y="-25" width="64" height="55" rx="2" fill={['#b95d55','#d8a84f','#568f85'][i]}/><rect x="-5" y="-29" width="10" height="59" fill="#f5dfb1"/><rect x="-36" y="-28" width="72" height="12" fill="#e7c889"/><path d="M0 -28 Q-38 -55 -24 -60 Q-8 -65 0 -28 Q38 -55 24 -60 Q8 -65 0 -28" fill="none" stroke="#f5dfb1" strokeWidth="7"/></g>};
const Scene=()=>{const f=useCurrentFrame();return <AbsoluteFill style={{background:'#e7d3b4'}}><svg viewBox="0 0 540 960" width="100%" height="100%"><defs><pattern id="grain" width="13" height="17" patternUnits="userSpaceOnUse"><path d="M1 3l2 1m5 9l2 -1" stroke="#77543d" opacity=".12" strokeWidth=".7"/></pattern></defs><g transform={`translate(${-f*.035} ${-f*.025}) scale(${1+f*.00022})`}><rect width="560" height="980" fill="#e7d3b4"/><rect y="680" width="560" height="300" fill="#b68b6c"/><rect x="45" y="95" width="180" height="235" rx="5" fill="#9cbbc0" stroke="#f5e4c8" strokeWidth="15" style={shadow}/><path d="M135 100V325M50 210H220" stroke="#f5e4c8" strokeWidth="9"/>{Array.from({length:18},(_,i)=><circle key={i} cx={58+(i*37)%150} cy={110+(i*51+f*.6)%200} r="2.5" fill="#fff5e3"/>)}<g style={shadow}><rect x="420" y="565" width="24" height="120" fill="#86604c"/>{[0,1,2].map(i=><path key={i} d={`M432 ${300+i*90} L${350-i*16} ${480+i*70} Q432 ${500+i*70} ${514+i*16} ${480+i*70}Z`} fill={['#638b70','#507c63','#3f6c55'][i]}/>)}<path d="M432 278l8 17 19 3-14 13 3 19-16-9-17 9 3-19-14-13 19-3Z" fill="#e6b75a"/>{Array.from({length:12},(_,i)=><circle key={i} cx={395+(i*31)%78} cy={420+i*17} r="6" fill={i%2?'#e6b75a':'#b95d55'} opacity={.75+.25*Math.sin(f*.08+i)}/>)}</g><ellipse cx="268" cy="818" rx="222" ry="70" fill="#c69d8a" style={shadow}/><rect x="284" y="550" width="190" height="235" rx="45" fill="#b98c65" style={shadow}/><Person x={170} y={510} f={f}/><Person grandma x={365} y={495} f={f}/><Gift x={110} y={390} f={f} i={0}/><Gift x={235} y={335} f={f} i={1}/><Gift x={350} y={390} f={f} i={2}/><rect width="560" height="980" fill="url(#grain)" pointerEvents="none"/></g><Captions f={f}/></svg></AbsoluteFill>};
const Root=()=> <Composition id="PaperFast" component={Scene} durationInFrames={165} fps={30} width={1080} height={1920}/>;
registerRoot(Root);
