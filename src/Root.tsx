import React from "react";
import { Composition } from "remotion";
import { Video, TOTAL } from "./Video";
import { RenderProfileContext } from "./kit";
const Balanced: React.FC = () => <RenderProfileContext.Provider value="balanced"><Video/></RenderProfileContext.Provider>;
const Fast: React.FC = () => <RenderProfileContext.Provider value="fast"><Video/></RenderProfileContext.Provider>;
export const Root: React.FC = () => <>
  <Composition id="Video" component={Video} durationInFrames={TOTAL} fps={30} width={1080} height={1920} />
  <Composition id="VideoBalanced" component={Balanced} durationInFrames={TOTAL} fps={30} width={1080} height={1920} />
  <Composition id="VideoFast" component={Fast} durationInFrames={TOTAL} fps={30} width={1080} height={1920} />
</>;
