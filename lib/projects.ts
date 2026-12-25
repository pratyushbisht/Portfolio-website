export type ProjectScene = "uline" | "curl" | "planit" | "starship" | "facelock";

export type Cover = {
  src: string;
  alt: string;
  /** object-position for the cover crop */
  position?: string;
};

export type Project = {
  slug: string;
  title: string;
  meta: string;
  caption: string;
  image: string;
  imageAlt: string;
  imagePosition?: string;
};

/** The four case studies on the Home board. */
export const projects: Project[] = [
  {
    slug: "favorite-items-list-redesign",
    title: "Uline Favorite Items & Shopping Lists",
    meta: "2026 · UX Research · E-commerce",
    caption: "Partnering with Uline to redesign how users save and organize products, tested with real users.",
    image: "/projects/uline.webp",
    imageAlt: "Uline box logo beside the title “UX Redesign: Uline Favorite Items and Shopping Lists”",
  },
  {
    slug: "curl-commander",
    title: "Smartwatch Exercise Form Coach",
    meta: "2026 · Wearable UX · UX Research",
    caption: "A real-time rep counter and form coach for bicep curls, right on the wrist.",
    image: "/projects/smartwatch.png",
    imageAlt: "Line illustration of a person wearing a smartwatch in a gym",
    imagePosition: "center 62%",
  },
  {
    slug: "plan-it",
    title: "Plan-It: Group Planning in WhatsApp",
    meta: "2025 · UX Research · UI Design",
    caption:
      "Reducing chaos, decision loss, and ambiguity in group chats by meeting users where they already are.",
    image: "/projects/plan-it.png",
    imageAlt: "Illustration of four friends planning together in a living room",
    imagePosition: "center 62%",
  },
  {
    slug: "starship-weather-alerts",
    title: "Starship Weather Alerts",
    meta: "2025 · Human-Robot Interaction · Safety",
    caption: "Turning campus delivery robots into a second channel for severe weather alerts.",
    image: "/case-studies/starship-weather-alerts/hero.jpg",
    imageAlt:
      "Illustration of a student waving at a Starship delivery robot under the Purdue University gateway arch at sunset",
    imagePosition: "center 62%",
  },
];

/** Which 3D object stands for a project on /work (see components/work/projectRing.ts). */
export type RingModel = "watch" | "box" | "phone" | "robot" | "kiosk";

export type WorkCard = {
  slug: string;
  title: string;
  meta: string;
  caption: string;
  /** Only for Work-only projects (not on Home). Others reuse the Home cover. */
  image?: Cover;
  ring: { model: RingModel; label: string; color: string };
};

/** /work: its own copy, sharing slugs (and so covers) with the Home cards. */
export const workCards: WorkCard[] = [
  {
    slug: "curl-commander",
    title: "Curl Commander",
    meta: "2026 · Wearable UX",
    caption: "Real-time rep counting and form feedback on a wrist-worn device.",
    ring: { model: "watch", label: "Smartwatch", color: "#26304f" },
  },
  {
    slug: "favorite-items-list-redesign",
    title: "Favorite Items List Redesign",
    meta: "2026 · E-commerce",
    caption: "Untangling two overlapping features on a B2B e-commerce platform.",
    ring: { model: "box", label: "Shipping box", color: "#123a6b" },
  },
  {
    slug: "plan-it",
    title: "Plan-It: Group Planning Inside WhatsApp",
    meta: "2025 · Mobile App",
    caption: "Bringing structure to group plans without leaving the chat.",
    ring: { model: "phone", label: "Phone", color: "#17463a" },
  },
  {
    slug: "starship-weather-alerts",
    title: "Starship Weather Alerts",
    meta: "2025 · Human-Robot Interaction",
    caption: "Turning campus delivery robots into a second channel for severe weather alerts.",
    ring: { model: "robot", label: "Delivery robot", color: "#5a2a1c" },
  },
  {
    // Work page only: deliberately not on the Home board.
    slug: "facelock-kiosk-privacy",
    title: "FaceLock",
    meta: "2025 · Kiosk UX · Privacy",
    caption: "Making self-order kiosks feel private in a crowded boba shop.",
    image: {
      src: "/projects/facelock/hero.jpg",
      alt: "Illustration of a worried customer at a self-order kiosk while another customer stands close behind him",
      position: "center 40%",
    },
    ring: { model: "kiosk", label: "Kiosk", color: "#43285a" },
  },
];

export const projectBySlug = (slug: string) => projects.find((p) => p.slug === slug);

export function coverFor(card: WorkCard): Cover {
  if (card.image) return card.image;
  const project = projectBySlug(card.slug);
  if (!project) throw new Error(`No cover image for ${card.slug}`);
  return { src: project.image, alt: project.imageAlt, position: project.imagePosition };
}
