import React from "react";
import { Composition } from "remotion";
import { Film } from "./Film";
import { CoverLoop } from "./CoverLoop";
import { FPS, TOTAL } from "./theme";
export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="OmegaFilm" component={Film} durationInFrames={TOTAL * FPS} fps={FPS} width={1920} height={1080} />
    <Composition id="CoverLoop" component={CoverLoop} durationInFrames={300} fps={FPS} width={1920} height={808} />
  </>
);
