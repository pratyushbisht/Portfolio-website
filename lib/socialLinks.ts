import { links } from "@/lib/site";

export const contactEmail = "bishtpratyush01@gmail.com";

export type SocialLink = {
  label: string;
  href: string;
  /** Fill on hover, focus and press. Dark enough for white text. */
  hoverColor: string;
};

/** Adding a platform = adding one object here. */
export const socialLinks: SocialLink[] = [
  { label: "Resume", href: links.resume, hoverColor: "#3b6fd1" },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/bishtpratyush/", hoverColor: "#0a66c2" },
  { label: "Behance", href: "https://www.behance.net/pratyushbisht1", hoverColor: "#1769ff" },
  { label: "GitHub", href: "https://github.com/pratyushbisht?tab=repositories", hoverColor: "#57606a" },
];
