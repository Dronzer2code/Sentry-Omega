import React from "react";
import { Composition, Series } from "remotion";
import { Hook, Real, Setup } from "../ScenesP1";

const P1: React.FC = () => (
  <Series>
    <Series.Sequence durationInFrames={270}><Hook /></Series.Sequence>
    <Series.Sequence durationInFrames={210}><Real /></Series.Sequence>
    <Series.Sequence durationInFrames={315}><Setup /></Series.Sequence>
  </Series>
);

export const PreviewRoot: React.FC = () => (
  <Composition id="P1" component={P1} durationInFrames={795} fps={30} width={1920} height={1080} />
);
