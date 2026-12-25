import type { Metadata } from "next";
import { Caveat } from "next/font/google";
import { ContactDock } from "@/components/contact/ContactDock";
import { CopyEmail } from "@/components/contact/CopyEmail";
import { LicenseBadge } from "@/components/contact/LicenseBadge";
import { contactSticky } from "@/lib/board-copy";
import { STICKY } from "@/lib/board-icons";
import { socialLinks } from "@/lib/socialLinks";
import "@/components/contact/contact.css";

/** Only for the signature on the badge. */
const caveat = Caveat({ subsets: ["latin"], weight: "600", display: "swap", variable: "--font-signature" });

export const metadata: Metadata = {
  title: "Contact",
  description: "Open to UX and Product Design roles for Summer 2027. Always happy to talk shop.",
};

export default function ContactPage() {
  return (
    <main className={`contact ${caveat.variable}`}>
      <ContactDock />
      <div className="contact-grid">
        <section className="contact-text" aria-labelledby="contact-title">
          <h1 id="contact-title">Let&apos;s build something worth using</h1>
          <p className="contact-lead">
            Open to UX and Product Design roles for Summer 2027. Always happy to talk shop.
          </p>
          <CopyEmail />
          <ul className="contact-links">
            {socialLinks.map((l) => (
              <li key={l.label}>
                <a
                  href={l.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ "--brand": l.hoverColor } as React.CSSProperties}
                >
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
          <div
            className="sticky-note contact-note"
            data-free=""
            style={{ "--c": STICKY.yellow } as React.CSSProperties}
          >
            {contactSticky}
          </div>
        </section>
        <LicenseBadge />
      </div>
    </main>
  );
}
