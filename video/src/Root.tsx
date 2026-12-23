import React from "react";
import { Composition } from "remotion";
import { Film } from "./Film";
import { FPS, TOTAL } from "./theme";
export const RemotionRoot: React.FC = () => (
  <Composition id="OmegaFilm" component={Film} durationInFrames={TOTAL * FPS} fps={FPS} width={1920} height={1080} />
);
