import React from "react";
import { Composition } from "remotion";
import { FPS, Story, STORY_FRAMES } from "./StoryVideo";

export const RemotionRoot: React.FC = () => (
  <Composition id="Story" component={Story} durationInFrames={STORY_FRAMES} fps={FPS} width={1920} height={1080} />
);
