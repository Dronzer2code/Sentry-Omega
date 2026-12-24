import React from "react";
import { Composition, Series } from "remotion";
import { Investigate, Fix, Proof, Close } from "../ScenesP3";

const P3: React.FC = () => (
  <Series>
    <Series.Sequence durationInFrames={381}><Investigate /></Series.Sequence>
    <Series.Sequence durationInFrames={270}><Fix /></Series.Sequence>
    <Series.Sequence durationInFrames={225}><Proof /></Series.Sequence>
    <Series.Sequence durationInFrames={270}><Close /></Series.Sequence>
  </Series>
);

export const P3Root: React.FC = () => (
  <Composition id="P3" component={P3} durationInFrames={1146} fps={30} width={1920} height={1080} />
);
