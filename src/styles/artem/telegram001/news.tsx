import React from 'react'
import {Composition, registerRoot,useCurrentFrame, useVideoConfig, Img,staticFile,delayRender,continueRender} from 'remotion'
const I='#171b22',G='#44801e',L='#b8eb72',R='#d53e50',Y='#ffbb38',W='#fff',N='#e3e8e7'
const cap=(x:number)=>Math.min(1,Math.max(0,x)),e=(x:number)=>1-(1-cap(x))**3, pop=(x:number)=>1+2.6*(cap(x)-1)**3+1.6*(cap(x)-1)**2
const tr=(x:number,y:number,s=1,r=0)=>'translate('+x+' '+y+') rotate('+r+') scale('+s+')'
const rect=(x:number,y:number,w:number,h:number,r:number,c:string,b=0)=><rect x={x} y={y} width={w} height={h} rx={r} fill={c} stroke={I} strokeWidth={b}/>
const dot=(x:number,y:number,r:number,c=I)=><circle cx={x} cy={y} r={r} fill={c}/>
const path=(d:string,c=I,b=4)=><path d={d} fill="none" stroke={c} strokeWidth={b} strokeLinecap="round" strokeLinejoin="round"/>
const txt=(x:number,y:number,a:string,h=32,c=I,w=800)=><text x={x} y={y} textAnchor="middle" fill={c} fontSize={h} fontWeight={w} letterSpacing={-h*.045}>{a}</text>
const spark=(x:number,y:number,z:number,c=Y)=><path transform={tr(x,y,z)} fill={c} d="M0 -20 Q2 -2 17 0 Q2 2 0 20 Q-2 2 -17 0 Q-2 -2 0 -20"/>
const burst=(x:number,y:number,u:number,c=Y)=><g opacity={u<0?0:1-cap(u)}>{Array.from({length:9},(_,j)=><g key={j} transform={tr(x,y,1,j*40)}>{rect(-3,30+55*e(u),6,17,3,c)}</g>)}</g>
function mark(x:number,y:number,u:number,ok=false,s=1){return <g transform={tr(x,y,pop(u)*s,-13+e(u)*10)}>{dot(0,4,36)}{dot(0,0,35,ok?G:R)}{path(ok?'M-16 0 l11 11 22 -24':'M-12 -12L12 12M-12 12L12 -12',W,8)}{burst(0,0,u*.68,ok?G:R)}</g>}
function mascot(t:number,x:number,y:number,s:number,m:string,a:number[],b:number[],angle=0,feet=true,step=0){
const sleep=m==='rest',bad=m==='bad',eff=m==='push',wow=m==='wow',happy=m==='joy',blink=t%2.87<.11&&t>.3,dx=m==='look'?8:bad?-5:0
return <g transform={tr(x,y,s,angle)}>
{feet&&[-1,1].map(j=><g key={j}>{path('M'+j*30+' 41 l'+j*(7+step)+' 35',I,14)}{rect(j*(41+step)-21,68,42,19,10,I)}</g>)}
{[a,b].map(([X,H],k)=><g key={k}>{path('M'+(k?57:-57)+' 10 Q'+(k?105:-105)+' '+(H>0?H*.65:-4)+' '+X+' '+H,I,14)}</g>)}
{path('M0 -48 q0 -24 '+(8*Math.sin(5*t))+' -30',I,6)}
{dot(8*Math.sin(5*t),-80,12)}{dot(8*Math.sin(5*t),-80,8,eff?R:Y)}
{rect(-74,-57,148,121,42,'#e28b21',5)}{rect(-72,-55,144,108,39,Y)}
{path('M-54 -29 Q-49 -43 -30 -43','#ffe3a2',6)}
<g transform={tr(dx*.6,eff?6:0)}>{rect(-59,-32,118,76,29,I)}
{[-1,1].map(j=><g key={j} transform={tr(j*26+dx,0)}>{blink||sleep?path('M-9 1q9 8 18 0',W,5):eff?path(j===1?'M9 -8L-7 0 9 5':'M-9 -8L7 0 -9 5',W,5):happy?path('M-9 3q9 -17 18 0',W,5):rect(-6,-11,12,wow?29:22,6,W)}{bad&&path('M-9 '+(-17+j*4)+'L9 '+(-17-j*4),W,4)}{rect(-8,17,16,5,3,'#ec8e66')}</g>)}
{wow?dot(0,22,8,W):path(bad||eff?'M-8 25q8 -9 16 0':'M-9 19q9 11 18 0',W,4)}</g>
{[a,b].map(([X,H],k)=><g key={k}>{dot(X,H,20)}{dot(X,H,15,Y)}{path('M'+(X-7)+' '+(H-5)+'l4 -3','#ffe8aa',4)}</g>)}</g>}
import {cues} from './timing'
const B='#168aca',P='#c9edff',D='#263746'
function sky(x:number,y:number,s:number){
return <g transform={tr(x,y,s)}><path d="M-105 70 A59 59 0 0 1 -99 -48 A84 84 0 0 1 62 -64 A53 53 0 0 1 125 -20 A48 48 0 0 1 111 70Z" fill={B} stroke={I} strokeWidth="5"/>
<path d="M-63 -16 L62 -69 35 33 0 7 -21 27 -17 -7 33 -43 -28 -13Z" fill={W}/></g>}
function suitcase(x:number,y:number,s:number,a=0){return <g transform={tr(x,y,s,a)}>{rect(-20,0,40,41,7,W,6)}{rect(-60,19,120,82,16,'#bd663f',5)}{rect(-56,22,112,69,12,'#fc9261')}{[-1,1].map(j=><g key={j}>{rect(j*37-5,21,10,77,2,I)}{dot(j*41,104,6)}</g>)}<g transform={tr(0,59,1,-9)}>{rect(-24,-15,48,30,4,W)}{txt(0,7,'JS',20)}</g></g>}
function rack(t:number,x:number,y:number,s:number,sign:number,angle=0){return <g transform={tr(x,y,s)}>
{rect(-91,-146,182,292,18,D,5)}{[-1,1].map(j=><g key={j}>{rect(j*65-13,142,26,13,4,I)}</g>)}
{[0,1,2,3,4].map(j=><g key={j} transform={tr(0,-111+55*j)}>{rect(-80,-22,160,44,7,'#485d72',3)}{[0,1,2,3,4].map(k=><g key={k}>{rect(-65+12*k,-10,5,20,2,I)}</g>)}{dot(37,0,5,Y)}{dot(58,0,6,Math.sin(t*7+j)>.1?L:'#788795')}</g>)}
<g transform={tr(0,-144,sign,angle)}>{path('M-65 59L0 0 65 59',I,4)}{rect(-103,44,206,62,7,W,5)}{txt(0,85,'В АРЕНДУ',32,R)}{dot(0,0,7)}</g></g>}
function watch(x:number,y:number,s:number,p:number){return <g transform={tr(x,y,s)}>{dot(0,2,70)}{dot(0,0,65,W)}{[0,90,180,270].map(j=><g key={j} transform={tr(0,0,1,j)}>{rect(-3,-59,6,12,3,I)}</g>)}{path('M-32 0 H0',I,8)}<g transform={tr(0,0,1,-116*(1-p))}>{path('M0 0V-45',R,6)}</g>{dot(0,0,7)}</g>}
function glass(x:number,y:number,s:number){return <g transform={tr(x,y,s)}><path d="M-48 -60H48L35 60H-35Z" fill={W} stroke={I} strokeWidth="5"/><path d="M-39 -14Q-19 -28 0 -15T39 -15L31 54H-31Z" fill="#57c6fb"/>{path('M-27 -5l4 40',W,6)}</g>}
function mobile(x:number,y:number,s:number){return <g transform={tr(x,y,s)}>{rect(-101,-173,202,346,28,I)}{rect(-93,-165,186,329,21,P)}{rect(-38,-157,76,15,8,I)}{rect(-40,143,80,6,3,I)}</g>}
function bubble(x:number,y:number,s:number){return <g transform={tr(x,y,s)}>{rect(-134,-37,268,75,21,I)}{rect(-134,-42,268,75,21,W,4)}{txt(0,5,'Пора пить воду!',30)}</g>}
const walk=(t:number,x:number,y:number,s:number,u:number)=>{
const a=Math.sin(u*Math.PI*6),v=y-7*Math.abs(a)*s
return <>{suitcase(x+94*s,v+13*s,.65*s,a*9)}{mascot(t,x,v,s,'look',[-91,25+a*21],[94,13],0,true,14*a)}</>}
const bin=(x:number,y:number,s:number)=><g transform={tr(x,y,s)}><path d="M-70 0H70L52 89H-52Z" fill={P} stroke={I} strokeWidth="5"/>{rect(-77,-8,154,21,8,B,4)}{path('M-64 23Q0 104 64 23',I,4)}</g>
function coin(x:number,y:number,s:number,p:number){return <g transform={tr(x,y,s)}><g transform={'scale('+(0.4+0.6*Math.abs(Math.cos(p*6.28)))+' 1)'}>{dot(0,0,24)}{dot(0,0,20,Y)}{dot(0,0,14,'#e48617')}{dot(-1,-1,12,Y)}</g></g>}
function mapTime(a:number){
let j=cues.findIndex(c=>c[1]>a)
if(j<0)return 45
if(!j)return 0
let [x,y]=cues[j-1],[X,Z]=cues[j]
return x+(a-y)/(Z-y)*(X-x)}
const News=()=>{
const {fps}=useVideoConfig(),real=useCurrentFrame()/fps,t=mapTime(real)
const [handle]=React.useState(()=>delayRender('Inter'))
React.useEffect(()=>{const f=new FontFace('Inter','url('+staticFile('Inter.ttf')+')',{weight:'700'});f.load().then(a=>{document.fonts.add(a);continueRender(handle)})},[])
const q=(a:number,d=.45)=>e((t-a)/d),z=(a:number,d=.35)=>pop((t-a)/d),b=3*Math.sin(real*5)
let top='',title='',col=I,at=0,body:React.ReactNode=null,note=''
function h(a:string,f:string,c=I,u=0){top=a;title=f;col=c;at=u}
if(t<3.5){
h('Telegram','БОТ ПЕРЕЕЗЖАЕТ',I,-.3)
let u=cap((t-.12)/2.83),p=q(3.21,.38)
body=<g transform={tr(0,-18*p)}>{rack(t,161-33*u,524,1.18,1,Math.sin((t-2.37)*11)*14*q(2.37))}{walk(real,210+131*u,605,1.09,u)}{path('M288 399h92l-17 -17M380 399l-17 17',B,8)}</g>
}else if(t<11.5){
let j=t<6.9?0:t<8.39?1:t<9.5?2:3,p=q(6.78),u=q(10.98)
h(j?'Для одного напоминания':'Бот напоминает',['ПИТЬ ВОДУ','АРЕНДУЙ','НАСТРОЙ','СЛЕДИ'][j],j?R:B,[3.5,6.9,8.39,9.5][j])
body=<>{mobile(201-p*388,531,1)}{bubble(208-p*388,461,z(4.66))}{glass(188-p*388,590,z(6.1))}
{rack(t,680-524*p,530-112*u,.85-.18*u,1-u)}
<g transform={tr(349,373,z(8.39)*(1-u))}>{rect(-99,-63,198,126,19,W,4)}{[-1,1].map(j=><g key={j}>{path('M-69 '+j*22+'h138',I,6)}{dot(j*(33-72*q(8.61,.83)),j*22,14,B)}</g>)}</g>
<g transform={tr(356,470,z(9.5)*(1-u))}>{rect(-92,-26,184,52,25,D)}{dot(-63,0,9,L)}{path('M-39 0h24l10 -14 14 29 9 -15H65',L,4)}</g>
{mascot(real,378-16*p,610+b,1.12,j>=2?'bad':'look',[-87,-32],[87,28],j>=2?6:-4)}</>
}else if(t<16){
let k=t>=13.45
h(k?'А аренда':'Список задач пуст',k?'УЖЕ КАПАЕТ':'БОТ НЕ РАБОТАЕТ',k?R:I,k?13.45:11.5)
body=<>{rack(t,156,418,.67,0)}
<g transform={tr(358,417,z(11.62))}>{rect(-92,-43,184,86,17,W,4)}{rect(-73,-9,146,18,9,N,2)}{txt(0,-17,'ЗАДАЧИ',16)}</g>
{[13.54,14.18,14.82,15.46].map((a,j)=>{let p=cap((t-a)/.49);return <g key={j}>{p>0&&p<1&&coin(156,521+142*p*p,.92,p)}{burst(156,639,(t-a-.49)*3,Y)}</g>})}
{bin(156,637,z(12.81))}{mascot(real,358,612+b,1.14,k?'wow':'rest',[-91,k?-48:21],[84,29],k?-8:1)}</>
}else if(t<19.5){
h('2 ДЕКАБРЯ 2026',t<17.78?'ПРЕЗЕНТАЦИЯ':'Telegram Serverless',B,t<17.78?16:17.78)
body=<>{sky(270,450,z(16.1)*1.13)}{mascot(real,268,657+b,1.03,'wow',[-92,-40],[92,-40],-5)}{spark(424,342,z(17.82))}{spark(93,497,z(18.31)*.72,B)}</>
}else if(t<25.5){
let p=cap((t-20.15)/3.3),a=q(23.46,.75),r=q(22.64,.76)
h(t<23.46?'Код бота работает':'за отдельный VPS',t<23.46?'В TELEGRAM':'БЕЗ АРЕНДНОЙ ПЛАТЫ',t<23.46?I:G,t<23.46?19.5:23.46)
body=<>{rack(t,120-250*a,442,.74,1-a,a*25)}{sky(359-90*a,458+80*a,.83+.4*a)}
{coin(120,563+80*((t-19.5)% .73/.73)**2,.77*(1-a),t)}{bin(120-250*a,630,.87)}
<g transform={tr(220+132*p-71*a,359-43*Math.sin(Math.PI*p)+70*a,z(19.99),-8*(1-p))}>{rect(-55,-35,110,70,12,Y,4)}{txt(0,14,'JS',41)}</g>
<g opacity={1-r*r}>{walk(real,244+102*p,653-196*r,.8,p)}</g>{mark(367,625,(t-24.25)*3,true,1.12)}</>
}else if(t<29.5){
h('8 ДЕКАБРЯ 2026','ЗАДАЧИ ПО РАСПИСАНИЮ',B,25.5)
body=<><g transform={tr(228,472,z(25.46))}>{rect(-144,-127,288,254,26,W,5)}{rect(-144,-127,288,65,21,B,5)}{[-1,1].map(j=><g key={j}>{rect(87*j-9,-150,18,46,9,I)}</g>)}
{Array.from({length:12},(_,i)=><g key={i}>{rect(-115+i%4*63,-40+Math.floor(i/4)*51,40,35,7,i===5?Y:N)}</g>)}{mark(-31,28,(t-27.99)*4,true,.74)}</g>
{watch(364,549,z(26.65)*1.35,q(28,.98))}{mascot(real,178,673,.83,'look',[-84,11],[104,-74-14*q(27.5)],4)}{burst(364,549,(t-28.93)*2,B)}</>
}else if(t<34){
h('Если функция доступна','Serverless включён',G,29.5)
let p=q(32.62,.92)
body=<>{[2,1,0].map(j=><g key={j} transform={tr(359,529+j*50,z(30.58+j*.12))}>{rect(-96,-22,192,60,26,j===1?'#83cdf4':P,4)}{dot(62,8,7,B)}</g>)}
{mascot(real,145,596+b,1.03,p>.55?'joy':'look',[-79,21],[100,-43],0)}
<g transform={tr(234+124*p,402+133*p-50*Math.sin(p*3.14),z(30.15)*(1-.35*p))}>{rect(-127,-51,254,102,19,D)}{txt(0,-12,'НАПОМИНАНИЕ',20,P)}{txt(0,32,'09:00',46,W)}</g>{mark(403,456,(t-33.44)*4,true,.75)}</>
}else if(t<39){
let p=q(34.15,1.03),v=q(35.32,1.1)
h('Пример работы',t<36.58?'ПО РАСПИСАНИЮ':'БЕЗ НОВОЙ КОМАНДЫ',I,t<36.58?34:36.58)
body=<>{mobile(332,528,1.05)}{watch(132,410,1.08,p)}{txt(330,407,p<1?'08:59':'09:00',28)}
{mascot(real,124,633+b,.88,p<1?'rest':'joy',[-78,15],[87,-48*p],-5)}
{bubble(143+166*v,562-70*v-50*Math.sin(Math.PI*v),z(35.26)*.96)}{glass(330,607,.77*z(36.56))}{burst(433,470,(t-36.3)*2,B)}</>
}else if(t<41){
h('Но у бота есть условие','КОД НУЖЕН',I,39)
body=<>{mascot(real,270,472,1.47,'focus',[-92,44+b],[92,44-b])}<g transform={tr(270,665,1)}><g transform={'scale(1 '+z(38.96,.52)+')'}>{rect(-147,-151,294,151,20,D,5)}{txt(0,-53,'</>'.slice(0,Math.floor((t-39)*4)),64,P)}</g>{rect(-173,-8,346,24,12,I)}</g></>
}else{
h('Свой VPS','НЕ ВСЕГДА НУЖЕН',G,41)
let p=q(42.54,.9)
body=<>{sky(265,418,1.05)}{watch(405,497,.74,1)}{glass(94,669,.8)}{suitcase(357+27*p,577+42*p,.89,-12+12*p)}{mascot(real,242,615+b,1.19,t>43.34?'joy':'look',[-92,-12-44*q(43.6)],[96,-28+38*p],-6)}{spark(128,363,z(43.43),Y)}{spark(422,334,.67*z(43.71),B)}</>}
return <svg width="1080" height="1920" viewBox="0 0 540 960" style={{background:'#f8faf8',fontFamily:'Inter'}}><defs><pattern id="grid" width="25" height="25" patternUnits="userSpaceOnUse">{dot(12,12,1,'#dae3e8')}</pattern></defs>{rect(0,0,540,960,0,'url(#grid)')}
<ellipse cx="265" cy="742" rx="183" ry="12" fill="#e1e6e3"/>{body}
{txt(265,162,top,29,'#425463')}<g transform={tr(265,225,.91+.09*z(at))}>{txt(0,10,title,Math.min(59,656/title.length),col)}</g></svg>}
registerRoot(()=> <Composition id="TelegramNewsFast" component={News} fps={30} durationInFrames={Math.ceil(cues[cues.length-1][1]*30)} width={1080} height={1920}/>)
