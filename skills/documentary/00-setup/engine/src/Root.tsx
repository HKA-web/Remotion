import React from "react";
import { Composition } from "remotion";
import { SelfTest } from "./selftest/SelfTest";
import { Constantinople1453 } from "./videos/constantinople1453/Video";
// VIDEO-REGISTRY: Claude adds one <Composition> per video below (id = slug in PascalCase, duration from timeline.json).
export const Root: React.FC = () => <>
  <Composition id="SelfTest" component={SelfTest} width={1920} height={1080} fps={30} durationInFrames={120} />
  <Composition id="Constantinople1453" component={Constantinople1453} width={1920} height={1080} fps={30} durationInFrames={31140} />
</>;
