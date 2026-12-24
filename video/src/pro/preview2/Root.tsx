import React from "react";
import { Composition, Series } from "remotion";
import { Invisible, Payoff, Twist } from "../ScenesP2";

const P2: React.FC = () => (
  <Series>
    <Series.Sequence durationInFrames={165}><Payoff /></Series.Sequence>
    <Series.Sequence durationInFrames={270}><Twist /></Series.Sequence>
    <Series.Sequence durationInFrames={204}><Invisible /></Series.Sequence>
  </Series>
);

export const P2Root: React.FC = () => (
  <Composition id="P2" component={P2} durationInFrames={639} fps={30} width={1920} height={1080} />
);
