export type MenuItem =
  | {
      type: "item";
      id: string;
      label: string;
      shortcut?: string;
      disabled?: boolean;
      onClick: () => void;
    }
  | { type: "separator"; id: string };
