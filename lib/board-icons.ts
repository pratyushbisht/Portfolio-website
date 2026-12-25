import { iconFacts } from "@/lib/board-copy";

/** Places a jump icon can lead to. A page says which of these it has (see useDockPage). */
export type JumpTarget = "work" | "skills" | "about" | "contact";

export type IconId =
  | "mouse"
  | "pencil"
  | "controller"
  | "chelsea"
  | "football"
  | "lego"
  | "puzzle"
  | "figma"
  | "claude"
  | "purdue"
  | "coffee";

export type DockIcon = {
  id: IconId;
  src: string;
  label: string;
  /** Where the icon floats during the Home intro, in % of the viewport. */
  float: [number, number];
} & (
  | { kind: "tool" }
  | { kind: "fun"; fact: string }
  | { kind: "jump"; to: JumpTarget; fallback: string }
);

export const dockIcons: DockIcon[] = [
  { id: "mouse", kind: "tool", src: "/icons/mouse.svg", label: "Mouse: back to normal", float: [88.5, 45] },
  { id: "pencil", kind: "tool", src: "/icons/pencil.svg", label: "Pencil: draw on the page", float: [86, 24] },
  { id: "controller", kind: "fun", src: "/icons/controller.svg", label: "Controller", float: [12, 15], fact: iconFacts.controller },
  { id: "chelsea", kind: "fun", src: "/icons/chelsea.svg", label: "Chelsea", float: [11.5, 32], fact: iconFacts.chelsea },
  { id: "football", kind: "fun", src: "/icons/football.svg", label: "Football", float: [10, 93], fact: iconFacts.football },
  { id: "lego", kind: "fun", src: "/icons/lego.svg", label: "Lego", float: [80, 89], fact: iconFacts.lego },
  { id: "puzzle", kind: "jump", src: "/icons/puzzle.svg", label: "Puzzle: see my work", float: [7.4, 49], to: "work", fallback: "/work" },
  { id: "figma", kind: "jump", src: "/icons/figma.svg", label: "Figma: what I do", float: [73, 12], to: "skills", fallback: "/about" },
  { id: "claude", kind: "jump", src: "/icons/claude.svg", label: "Claude: what I do", float: [89, 8], to: "skills", fallback: "/about" },
  { id: "purdue", kind: "jump", src: "/logos/purdue.svg", label: "Purdue: about me", float: [10, 60], to: "about", fallback: "/about" },
  { id: "coffee", kind: "jump", src: "/icons/coffee.svg", label: "Coffee: let's chat", float: [87, 67], to: "contact", fallback: "/contact" },
];

export const iconById = Object.fromEntries(dockIcons.map((i) => [i.id, i])) as Record<IconId, DockIcon>;

export const STICKY = {
  yellow: "#ffd966",
  blue: "#a8daff",
  pink: "#ffb8a8",
  green: "#c7f0b4",
} as const;
