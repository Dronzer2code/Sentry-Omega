import React from "react";
import { Composition } from "remotion";
import { Film } from "./Film";
import { CoverLoop } from "./CoverLoop";
import { Thumbnail } from "./Thumbnail";
import { Film3 } from "./pro/Film3";
import { TOTAL3 } from "./pro/timeline";
import { FPS, TOTAL } from "./theme";
export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="OmegaFilm" component={Film} durationInFrames={TOTAL * FPS} fps={FPS} width={1920} height={1080} />
    <Composition id="OmegaFilm3" component={Film3} durationInFrames={TOTAL3 * FPS} fps={FPS} width={1920} height={1080} />
    <Composition id="Thumbnail" component={Thumbnail} durationInFrames={1} fps={FPS} width={1280} height={720} />
    <Composition id="CoverLoop" component={CoverLoop} durationInFrames={300} fps={FPS} width={1920} height={808} />
  </>
);
