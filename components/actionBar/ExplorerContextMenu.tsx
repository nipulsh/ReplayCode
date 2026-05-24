"use client";

import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import type { FileNode } from "@/Store/files.store";
import type { MenuItem } from "@/components/actionBar/build-explorer-menu";

export type { MenuItem };

export type ExplorerContextMenuState = {
  x: number;
  y: number;
  node: FileNode;
  isFolder: boolean;
};

function ContextMenuItem({
  label,
  shortcut,
  disabled,
  onClick,
}: {
  label: string;
  shortcut?: string;
  disabled?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className="flex w-full items-center justify-between gap-6 px-6 py-1 text-left text-[13px] text-[#cccccc] hover:bg-[#094771] hover:text-white disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-transparent disabled:hover:text-[#cccccc]"
    >
      <span>{label}</span>
      {shortcut ? (
        <span className="text-[12px] text-[#858585]">{shortcut}</span>
      ) : null}
    </button>
  );
}

export default function ExplorerContextMenu({
  menu,
  items,
  onClose,
}: {
  menu: ExplorerContextMenuState;
  items: MenuItem[];
  onClose: () => void;
}) {
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handlePointerDown = (event: MouseEvent) => {
      if (menuRef.current?.contains(event.target as Node)) return;
      onClose();
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };

    window.addEventListener("mousedown", handlePointerDown);
    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("scroll", onClose, true);

    return () => {
      window.removeEventListener("mousedown", handlePointerDown);
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("scroll", onClose, true);
    };
  }, [onClose]);

  useEffect(() => {
    const el = menuRef.current;
    if (!el) return;

    const rect = el.getBoundingClientRect();
    const padding = 8;
    let left = menu.x;
    let top = menu.y;

    if (left + rect.width > window.innerWidth - padding) {
      left = Math.max(padding, window.innerWidth - rect.width - padding);
    }

    if (top + rect.height > window.innerHeight - padding) {
      top = Math.max(padding, window.innerHeight - rect.height - padding);
    }

    el.style.left = `${left}px`;
    el.style.top = `${top}px`;
  }, [menu.x, menu.y, items]);

  return createPortal(
    <div
      ref={menuRef}
      style={{ left: menu.x, top: menu.y }}
      className="fixed z-[100] min-w-56 border border-[#454545] bg-[#1f1f1f] py-1 shadow-lg"
      onContextMenu={(e) => e.preventDefault()}
    >
      {items.map((item) =>
        item.type === "separator" ? (
          <div
            key={item.id}
            className="my-1 border-t border-[#454545]"
          />
        ) : (
          <ContextMenuItem
            key={item.id}
            label={item.label}
            shortcut={item.shortcut}
            disabled={item.disabled}
            onClick={() => {
              item.onClick();
              onClose();
            }}
          />
        ),
      )}
    </div>,
    document.body,
  );
}
