import { Analytics } from "@vercel/analytics/next";
import type { Metadata, Viewport } from "next";
import { Sora } from "next/font/google";
import { Dock } from "@/components/dock/Dock";
import { DockProvider } from "@/components/dock/DockContext";
import { Header } from "@/components/Header";
import { MotionProvider } from "@/components/motion/MotionProvider";
import { BOOT_SCRIPT } from "@/lib/media";
import "./globals.css";

const sora = Sora({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-sora",
});

const SITE_TITLE = "Pratyush Bisht | UX Designer and Researcher";
const SITE_DESCRIPTION =
  "UX designer and researcher pursuing a Master's in UX Design at Purdue University, exploring how design can make technology more meaningful and accessible.";

/**
 * Absolute base for share-image URLs (relative ones are ignored by most platforms).
 * Vercel sets VERCEL_PROJECT_PRODUCTION_URL at build time; localhost is the dev fallback.
 * TODO: switch to final domain
 */
const SITE_URL = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: SITE_TITLE, template: "%s | Pratyush Bisht" },
  description: SITE_DESCRIPTION,
  openGraph: {
    type: "website",
    siteName: "Pratyush Bisht",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    url: "/",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "Pratyush Bisht, UX Designer and Researcher" }],
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: ["/og.png"],
  },
};

export const viewport: Viewport = {
  themeColor: "#0C0C0C",
  colorScheme: "dark",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // The boot script sets a style and an attribute on <html> before React starts.
    <html lang="en" className={sora.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: BOOT_SCRIPT }} />
      </head>
      <body>
        <MotionProvider>
          <DockProvider>
            <Header />
            {children}
            <Dock />
          </DockProvider>
        </MotionProvider>
        {/* Cookie-free page views on Vercel; sends nothing in local dev. */}
        <Analytics />
      </body>
    </html>
  );
}
