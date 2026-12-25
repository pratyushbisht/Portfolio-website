"use client";

import { createContext, useContext, useState } from "react";
import type { JumpTarget } from "@/lib/board-icons";

/** What the current page offers the dock. Pages register this while they are mounted. */
export type DockPage = {
  /** Sections this page has. Anything missing falls back to a link to another page. */
  jumps: Partial<Record<JumpTarget, () => void>>;
  /** Board pages: stamps and drawings live in the board's own coordinates. */
  board?: {
    layer: HTMLElement;
    toLocal: (clientX: number, clientY: number) => [number, number];
    scale: () => number;
  };
};

const DockContext = createContext<{ page: DockPage | null; setPage: (p: DockPage | null) => void }>({
  page: null,
  setPage: () => {},
});

export function DockProvider({ children }: { children: React.ReactNode }) {
  const [page, setPage] = useState<DockPage | null>(null);
  return <DockContext.Provider value={{ page, setPage }}>{children}</DockContext.Provider>;
}

export const useDock = () => useContext(DockContext);
