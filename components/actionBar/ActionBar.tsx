"use client";

import { School, Search, StickyNote } from "lucide-react";
import React from "react";
import useActionBarStore from "../../Store/actionbar";

interface IconItem {
  id: number;
  icon: React.ReactNode;
}

const ActionBar = () => {
  const { state, setState } = useActionBarStore();
  const icons: IconItem[] = [
    { id: 1, icon: <StickyNote /> },
    { id: 2, icon: <Search /> },
    { id: 3, icon: <School /> },
  ];

  function handleButtonSwitch(key: number) {
    return () => {
      setState(key);
    };
  }

  return (
    <div>
      <div className="h-screen w-15 px-2 py-5 border-r flex flex-col justify-start items-center">
        <ul className="">
          {icons.map((item) => {
            return (
              <li
                onClick={handleButtonSwitch(item.id)}
                className={`mb-7 scale-120 cursor-pointer ${state == item.id ? "text-blue-500" : ""}`}
                key={item.id}
              >
                {item.icon}
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
};

export default ActionBar;
