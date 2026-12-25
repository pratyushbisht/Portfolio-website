import { Footer } from "@/components/Footer";

/** Case studies: leave room for the floating header, and close with the site footer. */
export default function CaseStudyLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <div className="pt-[56px]">{children}</div>
      <Footer />
    </>
  );
}
