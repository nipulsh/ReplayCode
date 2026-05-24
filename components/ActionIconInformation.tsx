"use client";

import type { ComponentType } from "react";
import useActionBarStore from "@/Store/actionbar";
import Explorer from "./actionBar/ExploreContainer";
import SearchContainer from "./actionBar/SearchContainer";
import SessionContainer from "./session/SessionContainer";

const SIDE_PANELS: Record<number, ComponentType> = {
  1: Explorer,
  2: SearchContainer,
  4: SessionContainer,
};

const ActionIconInformation = () => {
  const { state } = useActionBarStore();
  const Panel = SIDE_PANELS[state];

  if (!Panel) {
    return null;
  }

  return (
    <aside className="h-full shrink-0">
      <Panel />
    </aside>
  );
};

export default ActionIconInformation;
