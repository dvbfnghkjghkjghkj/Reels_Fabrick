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
const burst=(x:number,y:number,u:number,c=Y)=><g opacity={1-cap(u)}>{Array.from({length:9},(_,j)=><g key={j} transform={tr(x,y,1,j*40)}>{rect(-3,30+55*e(u),6,17,3,c)}</g>)}</g>
function mark(x:number,y:number,u:number,ok=false,s=1){return <g transform={tr(x,y,pop(u)*s,-13+e(u)*10)}>{dot(0,4,36)}{dot(0,0,35,ok?G:R)}{path(ok?'M-16 0 l11 11 22 -24':'M-12 -12L12 12M-12 12L12 -12',W,8)}{burst(0,0,u*.68,ok?G:R)}</g>}
function mascot(t:number,x:number,y:number,s:number,m:string,a:number[],b:number[],angle=0,feet=true){
const sleep=m==='rest',bad=m==='bad',eff=m==='push',wow=m==='wow',happy=m==='joy',blink=t%2.87<.11&&t>.3,dx=m==='look'?8:bad?-5:0
return <g transform={tr(x,y,s,angle)}>
{feet&&[-1,1].map(j=><g key={j}>{path('M'+j*30+' 41 l'+j*7+' 35',I,14)}{rect(j*41-21,68,42,19,10,I)}</g>)}
{[a,b].map(([X,H],k)=><g key={k}>{path('M'+(k?57:-57)+' 10 Q'+(k?105:-105)+' '+(H>0?H*.65:-4)+' '+X+' '+H,I,14)}</g>)}
{path('M0 -48 q0 -24 '+(8*Math.sin(5*t))+' -30',I,6)}
{dot(8*Math.sin(5*t),-80,12)}{dot(8*Math.sin(5*t),-80,8,eff?R:Y)}
{rect(-74,-57,148,121,42,'#e28b21',5)}{rect(-72,-55,144,108,39,Y)}
{path('M-54 -29 Q-49 -43 -30 -43','#ffe3a2',6)}
<g transform={tr(dx*.6,eff?6:0)}>{rect(-59,-32,118,76,29,I)}
{[-1,1].map(j=><g key={j} transform={tr(j*26+dx,0)}>{blink||sleep?path('M-9 1q9 8 18 0',W,5):eff?path(j===1?'M9 -8L-7 0 9 5':'M-9 -8L7 0 -9 5',W,5):happy?path('M-9 3q9 -17 18 0',W,5):rect(-6,-11,12,wow?29:22,6,W)}{bad&&path('M-9 '+(-17+j*4)+'L9 '+(-17-j*4),W,4)}{rect(-8,17,16,5,3,'#ec8e66')}</g>)}
{wow?dot(0,22,8,W):path(bad||eff?'M-8 25q8 -9 16 0':'M-9 19q9 11 18 0',W,4)}</g>
{[a,b].map(([X,H],k)=><g key={k}>{dot(X,H,20)}{dot(X,H,15,Y)}{path('M'+(X-7)+' '+(H-5)+'l4 -3','#ffe8aa',4)}</g>)}</g>}
function key(x:number,y:number,s:number,p:number){return <g transform={tr(x,y,s)}>
{rect(-161,28,322,67,30,I)}{rect(-155,24,310,61,24,'#484f59')}
<g transform={tr(0,p*28)}>{rect(-152,-58,304,112,29,'#ccd3d9',5)}{rect(-150,-57,300,98,27,W,4)}{txt(0,21,'F5',80)}{path('M-118 -29h18 M100 -29h18','#c1cacc',5)}</g></g>}
function card(x:number,y:number,s:number,rot:number,clr:string,j=0){return <g transform={tr(x,y,s,rot)}>{rect(-108,-39,216,88,17,I)}{rect(-108,-44,216,88,17,W,3)}{rect(-96,-29,58,58,13,clr)}{j%2?path('M-84 10l13 -18 9 12 7 -6 7 12z',I,4):path('M-75 -10l-11 10 11 10M-60 -10l11 10 -11 10M-64 -16l-7 32',I,4)}{rect(-23,-19,101,10,5,I)}{rect(-23,2,114,7,3,'#bfc9ce')}{rect(-23,17,62,7,3,'#bfc9ce')}</g>}
function funnel(y:number,p:number){
return <g transform={tr(270,y)}>{[0,1,2].map(j=><g key={j} transform={tr(0,(j-1)*(40+13*p),1,(1-p)*(j-1)*-4)}>{rect(-150+j*48*p,-22,300-j*96*p,44,14,[Y,'#ffd57b',L][j],4)}{j===1&&path('M-18 -7L0 6 18 -7')}</g>)}</g>}
function laptop(t:number,x:number,y:number,s:number,look=false){return <g transform={tr(x,y,s)}>
{mascot(t,-28,-82,1.35,look?'wow':'focus',[-86,66+5*Math.sin(t*23)],[88,60],look?-16:0)}
{rect(-111,-39,249,144,16,I)}{rect(-106,-35,239,130,13,'#343b47')}{spark(14,32,1.25,Y)}{rect(-157,98,308,15,7,I)}</g>}
const pic=(name:string,x:number,y:number,w:number,h:number)=><foreignObject x={x} y={y} width={w} height={h}><Img src={staticFile(name+'.png')} style={{width:w,display:'block'}}/></foreignObject>
const Video=()=>{
const {fps}=useVideoConfig(), t=useCurrentFrame()/fps
const [handle]=React.useState(()=>delayRender('Inter'))
React.useEffect(()=>{const f=new FontFace('Inter','url('+staticFile('Inter.ttf')+')',{weight:'700'});f.load().then(a=>{document.fonts.add(a);continueRender(handle)})},[])
let top='',title='',color=I,at=0,body:React.ReactNode=null
const head=(a:string,b:string,c=I,h=0)=>{top=a;title=b;color=c;at=h}
const bob=4*Math.sin(t*5),hit=(a:number)=>e((t-a)/.14)-e((t-a-.2)/.28)
if(t<2.34){
const p=hit(1.48),s=1.08+.16*e(t/1.6),y=611
head(t<.86?'Ты':'Ты фрилансер или',t<.86?'ФРИЛАНСЕР?':'ОПЕРАТОР F5?',t<.86?I:R,t<.86?-.16:.86)
body=<>{key(270,y,s,p)}{mascot(t,270,y+(-57+p*28)*s-105,1.62,t<.85?'look':'push',[-65,64],[65,64],0,false)}{t>=1.55&&burst(159,557,(t-1.55)*2.2,R)}{t>.85&&<g transform={tr(422,395,pop((t-.85)*4))}>{path('M0 0l17 -12M-12 -13l8 -19M5 15l21 -1',R,6)}</g>}</>
}else if(t<7.785){
let q=t<5.96?3.54:5.96,p=hit(q-.1),u=e((t-q)/.45),j=t<5.96?0:1
head('Открываешь Кворк',t<3.54?'ЛЕНТА':t<4.8?'ОБНОВИТЬ':t<5.96?'НЕ ТВОЙ ЗАКАЗ':t<6.78?'ЕЩЁ РАЗ':'ОПЯТЬ НЕ ТО',t>=4.8?R:I,t<3.54?2.34:t<4.8?3.54:t<5.96?4.8:t<6.78?5.96:6.78)
body=<>{rect(68,321,387,208,23,I)}{rect(68,314,387,207,23,N,3)}{[0,1,2].map(j=>dot(93+j*17,335,5))}<clipPath id="feed"><rect x="73" y="350" width="377" height="166" rx="18"/></clipPath><g clipPath="url(#feed)">{card(260,432-200*u,1.45,0,j?'#bcd0fe':Y,j)}{card(260,632-200*u,1.45,0,j?'#f7b7cc':'#bcd0fe',j+1)}</g>
{mark(391,444,(t-(j?6.78:4.8))*5)}
{key(336,672,.67,p)}{mascot(t,147,645+18*p,1.1,t>6.78?'bad':p>.4?'push':t>4.8?'wow':'look',[-77,42],[99,-12-23*(1-p)],0)}</>
}else if(t<11.19){
let u=cap((t-8.8)/1.53)
head('Пока ты работаешь',t<9.76?'НОВЫЙ ПРОЕКТ':'ПРОПУСТИЛ?',t<9.76?I:R,t<9.76?7.785:9.76)
body=<>{card(-180+900*u,403-38*Math.sin(u*3.14),1.2,-11+20*u,L,1)}{laptop(t,277,590,1.16,t>10)}{t>10&&txt(411,460,'?',68*pop((t-10)*4),R)}</>
}else if(t<16.07){
let p=e((t-13.35)/.7),v=e((t-13.18)/.21)
head(t<13.45?'Зачем искать заказы':t<15.05?'Поиск берёт на себя':'Знакомься',t<13.45?'ВРУЧНУЮ?':t<15.05?'ПРОГРАММА':'Kwork PARS',I,t<13.45?11.19:t<15.05?13.45:15.05)
body=<><g opacity={1-v}>{key(270,431,1.12,0)}</g><g opacity={v}>{funnel(450,p)}{card(270,330+30*bob/4*.2,.58*p,0,L)}</g>
{mascot(t,266,654+bob,1.22,p>.5?'joy':'wow',[-97,-35-p*29],[96,-35-p*29],p>0?0:-7)}
{p>.9&&spark(431,547,.92)}{p>.9&&spark(116,543,.67)}</>
}else if(t<19.55){
let j=t<17.42?0:t<18.42?1:2,u=[16.07,17.42,18.42][j],w=[247,227,289][j],k=402/w
head('Твои условия',['КАТЕГОРИИ','КЛЮЧЕВЫЕ СЛОВА','БЮДЖЕТ'][j],I,u)
body=<>{rect(43,338,454,201,23,I)}{pic('4',58,350,346,48)}{pic(''+j,69,403,402,63*k+1)}<rect x="65" y="400" width="410" height={63*k+6} fill="none" stroke={Y} strokeWidth="3" rx="9"/>
{mascot(t,179,652,1.15,'look',[-84,44],[88,-88+bob],0)}<g transform={tr(308,535+15*(1-pop((t-u)*5)),1,-9)}>{path('M0 0l5 43 10 -11 11 17 10 -6 -11 -17 15 -3Z',I,6)}<path d="M0 0l5 43 10 -11 11 17 10 -6 -11 -17 15 -3Z" fill={Y}/></g></>
}else if(t<24.33){
let u=t-19.55,p=e((t-21.58)/.68),v=e((t-22.66)/.38)
head(t<21.58?'Программа отслеживает':t<22.66?'Лишнее уходит':'В ленте остаются',t<21.58?'НОВЫЕ ПРОЕКТЫ':t<22.66?'В СТОРОНУ':'ПОДХОДЯЩИЕ ЗАКАЗЫ',t<21.58?I:t<22.66?R:G,t<21.58?19.55:t<22.66?21.58:22.66)
body=<><g opacity={1-v}>{[0,1,2].map(j=><g key={j}>{card(270+(j-1)*(130+48*p),292+e((u-j*.3)/1.25)*117+137*p,.57,(j-1)*(9+p*19),j===1?L:'#ffc5bc',j)}</g>)}{funnel(512,1)}{[-1,1].map(j=><g key={j}>{mark(270+170*j,562,(t-21.81)*4,false,.68)}</g>)}{card(270,540+132*p,.88*p,0,L,1)}</g>
{v>0&&<g transform={tr(0,100*(1-v))} opacity={v}>{rect(53,327,434,336,19,I)}{pic('4',63,337,346,48)}{pic('feed',61,389,418,262)}{mark(401,422,(t-23.12)*5,true)}</g>}</>
}else if(t<31.15){
let u=e((t-27.91)/.47),p=e((t-26.35)/.38)
head(t<28.13?'Для отклика':'Перед отправкой',t<28.13?'ИИ ПОМОГАЕТ':'ПРОВЕРЬ ТЕКСТ',I,t<28.13?24.33:28.13)
body=<><g opacity={1-u} transform={tr(-350*u,0)}>{rect(51,310,430,330,19,I)}{pic('3',63,322,406,301)}<rect x={p>.5?77:75} y={p>.5?453:331} width={p>.5?377:62} height={p>.5?131:44} rx="9" stroke={Y} strokeWidth="4" fill="none"/>{txt(270,697,'Нужен свой ключ нейросети',23)}</g>
{u>0&&<g transform={tr(540*(1-u),0)}>{rect(96,334,330,241,24,W,4)}{txt(260,386,'Черновик',29)}{[0,1,2,3].map(j=><g key={j}>{rect(129,417+32*j,(j===3?155:254)*e((t-28.04-j*.12)*3),10,5,'#a8b2bc')}</g>)}{mascot(t,176,655+bob,1.12,t<29.55?'look':'joy',[-81,38],[91,-60],-5)}{mark(381,550,(t-29.48)*4,true,1.16)}</g>}</>
}else if(t<34.34){
let u=e((t-32.66)/.49)
head(t<32.66?'Меньше времени':'Больше времени',t<32.66?'НА ПОИСКИ':'НА РАБОТУ',t<32.66?R:G,t<32.66?31.15:32.66)
body=<>{key(364+39*u,408+237*u,.64-.23*u,0)}{laptop(t,182+23*u,582-14*u,.84+.15*u)}{u>.9&&spark(358,420,1.1)}</>
}else{
let p=e((t-37.64)/.72),q=hit(37.95)
head('Попробуй','Kwork PARS',I,34.34)
body=<><g transform={tr(267,324,pop((t-35.53)*3.8))}>{rect(-173,-35,346,70,35,I)}{txt(-13,9,'Ссылка в описании',26,W)}{path('M133 -12v25m-10 -10l10 10 10 -10',Y,4)}</g>
{key(270,643,1.17,q*.38)}
{mascot(t,265+13*p,485+16*p+12*q-54*Math.sin(p*3.14)+bob*.43,1.08,t<37.73?'joy':'rest',[-68,45-70*p],[91,-49+56*p],-4-85*p,p<.46)}
{p>.9&&[0,1,2].map(j=><g key={j}>{txt(367+j*23,448-j*30+bob,'z',19+j*6,'#626b76')}</g>)}</>}
const size=Math.min(64,630/title.length)
return <svg width="1080" height="1920" viewBox="0 0 540 960" style={{background:'#f8faf8',fontFamily:'Inter'}}><defs><pattern id="grid" width="26" height="26" patternUnits="userSpaceOnUse">{dot(13,13,1.05,'#e0e5e2')}</pattern></defs>{rect(0,0,540,960,0,'url(#grid)')}
<ellipse cx="267" cy="750" rx="182" ry="12" fill="#e1e6e3"/>
{txt(266,170,top,27,'#49515a',700)}<g transform={tr(266,230,.86+.14*pop((t-at)*4))}>{title==='Kwork PARS'&&rect(7,-36,181,59,12,Y)}{txt(0,15,title,size,color)}</g>{body}</svg>
}
registerRoot(()=> <Composition id="ArtemFast" component={Video} fps={30} durationInFrames={1215} width={1080} height={1920}/>)
