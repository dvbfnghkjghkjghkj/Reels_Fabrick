// РОЛИК: шоты по таймингам голоса + голос + музыка + субтитры. Всё время — в секундах ГОЛОСА.
// Для нового ролика меняется только массив SHOTS (и сами шоты ниже).
import React from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { loadFont } from "@remotion/google-fonts/Montserrat";
import plan from "./plan.json";
import { FPS, Scene3D, Room, Box, Sign, Clock, Mirror, Bench, Plant, Lamp, Desk, Monitor, Doodle, Actor, pointKeys, bonkAt, useSec, HIP } from "./kit";

const { fontFamily } = loadFont("normal", { weights: ["900"], subsets: ["latin", "cyrillic"] });


const start = (prefix: string, fallback: number) => {
  const g = plan.groups.find(x => x.text.toLowerCase().startsWith(prefix));
  return g ? g.start/FPS : fallback;
};
const t2 = Math.min(4, Math.max(0.8, start("при турбулентности",2.0)));
const t3 = Math.min(8, Math.max(t2+1, start("пристегнись",5.2)));
const phoneT = start("включи",t3+1.3);
const crewT = start("слушай",t3+2.6);
const Seat: React.FC<{x:number,z:number}> = ({x,z}) => <group position={[x,0,z]}>
  <Box p={[0,.22,0]} s={[.52,.40,.48]} c="#798b9d"/>
  <Box p={[0,.45,0]} s={[.62,.12,.58]} c="#356993"/>
  <Box p={[0,.88,-.28]} s={[.64,.88,.15]} c="#356993"/>
  <Box p={[0,1.26,-.19]} s={[.45,.21,.08]} c="#e1e9ee"/>
  {[-1,1].map(side=><Box key={side} p={[side*.34,.57,0]} s={[.08,.12,.55]} c="#506679"/>)}
</group>;
const Cabin: React.FC = () => <>
  <Room w={4.5} d={5} h={2.7} wall="#b8c5d0" floor="#526679" wain="#7e98ae" ceil="#e8e4de" window={false}/>
  {[-1.28,-.48,.32,1.12].map(x=><group key={x} position={[x,1.61,-2.43]}>
    <mesh><circleGeometry args={[.31,48]}/><meshStandardMaterial color="#f0f4f4"/></mesh>
    <mesh position={[0,0,.015]} scale={[.82,1,1]}><circleGeometry args={[.26,48]}/><meshBasicMaterial color="#83c9f1"/></mesh>
    <mesh position={[.06,-.07,.025]} scale={[1,.35,1]}><circleGeometry args={[.17,32]}/><meshBasicMaterial color="#f6fbff"/></mesh>
  </group>)}
  <Box p={[0,2.38,-2.1]} s={[3.9,.45,.6]} c="#dce4e8"/>
  {[-1.3,0,1.3].map(x=><Box key={x} p={[x,2.18,-1.78]} s={[1.18,.025,.04]} c="#8e9ba8"/>)}
  <Seat x={-.43} z={-.58}/><Seat x={-1.23} z={-.58}/><Seat x={1.4} z={-1.2}/>
  <Sign p={[.65,2.03,-2.4]} w={.62} h={.18} text="ВЫХОД" bg="#237353" fg="#ffffff"/>
  <Lamp p={[0,2.63,-.75]} len={1.6} glow={.85}/>
</>;
const Passenger: Actor = {pos:[-.43,0,-.22],seed:11,look:{body:"#ed9b47",hair:"spiky"},
  expr:[[0,"smug"],[Math.max(.4,t2-.4),"grin"],[t2,"shock"],[t2+.8,"nervous"],[t3,"realize"],[phoneT,"proud"],[crewT,"grin"]].sort((a,b)=>Number(a[0])-Number(b[0])) as Actor["expr"],
  handF:[[0,-.22,.46],[t2,-.32,.62],[t2+.7,-.31,.53],[t3,-.17,.43],[t3+.45,-.08,.43],[phoneT,-.19,.47]],
  handB:[[0,.22,.46],[t2,.32,.6],[t2+.7,.30,.53],[t3,.18,.43],[t3+.45,.08,.43],[phoneT,.28,.66],[crewT,.22,.46]]};
const Crew: Actor = {pos:[.58,0,-.18],seed:7,look:{body:"#284b79",hair:"long",tie:"#d95e59"},
  expr:[[0,"neutral"],[t2,"stern"],[t3,"realize"],[crewT,"grin"]],handF:pointKeys(crewT,-.65,.3,.6,"f")};
const Belt: React.FC = () => {
  const sec=useSec();
  const k=Math.max(0,Math.min(1,(sec-t3)/.45));
  return <group position={[-.43,.43,.005]}>
    <Box p={[-.16+k*.10,0,0]} s={[.22,.06,.035]} c="#26394d"/>
    <Box p={[.16-k*.10,0,0]} s={[.22,.06,.035]} c="#26394d"/>
    {k>.8&&<Box p={[0,0,.025]} s={[.12,.08,.045]} c="#c8d4de" metal={.5}/>}
  </group>;
};
const Phone: React.FC = () => {
  const sec=useSec();
  if(sec<phoneT-.25 || sec>crewT+.1)return null;
  return <group position={[-.15,.66,.05]} rotation={[0,0,-.12]}>
    <Box p={[0,0,0]} s={[.17,.28,.035]} c="#17273a"/>
    <Sign p={[0,0,.022]} w={.14} h={.24} text={sec<phoneT+.25?"LTE":"✈"} bg={sec<phoneT+.25?"#405e78":"#238c73"} fg="#ffffff"/>
  </group>;
};
const Flight: React.FC = () => <><Cabin/><Doodle a={Passenger}/><Doodle a={Crew}/><Belt/><Phone/></>;
const SHOTS: {t0:number;t1:number;el:React.ReactNode}[] = [
  {t0:0,t1:t2,el:<Scene3D t0={0} cam={[[0,[.4,1.23,1.85],[0,.86,-.25],76],[t2,[.23,1.22,1.65],[0,.86,-.25],76]]} focus={[-.43,.85,-.22]}><Flight/></Scene3D>},
  {t0:t2,t1:t3,el:<Scene3D t0={t2} cam={[[t2,[-.5,1.2,1.77],[-.08,.83,-.25],76],[t3,[-.28,1.24,1.65],[-.08,.83,-.25],76]]} focus={[-.43,.85,-.22]}><Flight/></Scene3D>},
  {t0:t3,t1:10,el:<Scene3D t0={t3} cam={[[t3,[.28,1.16,1.78],[.03,.82,-.25],76],[10,[.48,1.23,1.95],[.03,.86,-.25],76]]} focus={[0,.84,-.22]}><Flight/></Scene3D>}
];
// ===================================================================== субтитры (как в эталоне)
const Caption: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const g = plan.groups.find((x) => f >= x.start && f < Math.max(x.end, x.start + 6));
  if (!g) return null;
  const s = spring({ frame: f - g.start, fps, config: { damping: 11, stiffness: 240, mass: 0.55 } });
  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 600 }}>
      <div style={{ fontFamily, fontWeight: 900, fontSize: 92, lineHeight: 1.05, color: "white", textAlign: "center", maxWidth: 920,
        transform: `scale(${interpolate(s, [0, 1], [0.72, 1])})`, WebkitTextStroke: "16px black", paintOrder: "stroke fill",
        textShadow: "0 6px 0 rgba(0,0,0,0.55)" }}>{g.text}</div>
    </AbsoluteFill>
  );
};

export const TOTAL = Math.round(SHOTS[SHOTS.length - 1].t1 * FPS);
export const Video: React.FC = () => {
  const { durationInFrames } = useVideoConfig();
  return (
    <AbsoluteFill style={{ backgroundColor: "black" }}>
      {SHOTS.map((s, i) => (
        <Sequence key={i} from={Math.round(s.t0 * FPS)} durationInFrames={Math.round((s.t1 - s.t0) * FPS)}>{s.el}</Sequence>
      ))}
      <Audio src={staticFile(plan.voice)} />
      <Audio src={staticFile("music.wav")} loop
        volume={(f) => interpolate(f, [0, 20, durationInFrames - 45, durationInFrames], [0, 0.11, 0.11, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
      <Caption />
    </AbsoluteFill>
  );
};
