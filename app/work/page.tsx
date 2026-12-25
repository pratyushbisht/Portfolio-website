import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { WorkStage } from "@/components/work/WorkStage";
import { coverFor, workCards } from "@/lib/projects";
import "@/components/work/work.css";

const INTRO = "Thoughtful digital experiences grounded in research and human-centered design.";

export const metadata: Metadata = {
  title: "Work",
  description: INTRO,
};

export default function WorkPage() {
  return (
    <main>
      <WorkStage />
      <section id="all-projects" className="work-list" aria-labelledby="all-projects-title">
        <h2 id="all-projects-title">All projects</h2>
        <p>{INTRO}</p>
        <ul>
          {workCards.map((card) => {
            const cover = coverFor(card);
            return (
              <li key={card.slug}>
                <Link href={`/work/${card.slug}`}>
                  <Image
                    src={cover.src}
                    alt=""
                    width={300}
                    height={160}
                    quality={90}
                    sizes="150px"
                    style={{ objectPosition: cover.position }}
                  />
                  <div>
                    <small>{card.meta}</small>
                    <h3>{card.title}</h3>
                  </div>
                  <p>{card.caption}</p>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M7 17 17 7M9 7h8v8" />
                  </svg>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>
    </main>
  );
}
