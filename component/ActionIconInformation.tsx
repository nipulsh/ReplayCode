"use client";
import useActionBarStore from "@/Store/actionbar";

import Explorer from "./actionBar/ExploreContainer";
import SearchContainer from "./actionBar/SearchContainer";

const ActionIconInformation = () => {
  const { state } = useActionBarStore();

  return (
    <div
      className={`h-screen  ${state === 1 || state === 2 ? "block" : "hidden"}`}
    >
      {state === 1 && <Explorer />}

      {state === 2 && <SearchContainer />}
    </div>
  );
};

export default ActionIconInformation;
