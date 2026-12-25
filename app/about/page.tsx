import type { Metadata } from "next";
import Image from "next/image";
import { Board } from "@/components/board/Board";
import { Dog } from "@/components/board/Dog";
import { Closing, EntryCard, Section, Sticky, Wires, at } from "@/components/board/parts";
import { Stamp } from "@/components/dock/Dock";
import { education, experience, skills } from "@/lib/about";
import { aboutStickies, offTheClockStickies } from "@/lib/board-copy";
import { STICKY } from "@/lib/board-icons";
import { links } from "@/lib/site";

export const metadata: Metadata = {
  title: "About",
  description: "Designer by day, gamer by night, dog lover always. Pratyush Bisht's background and experience.",
};

/* Positions are in board units, with (0, 0) at the centre of the hero. */

const STOPS = [
  [0, 10], // intro
  [1500, 165], // work experience
  [1500, 935], // education and skills
  [-25, 935], // off the clock
  [-1610, 930], // contact
] as const;

const PURDUE_GOLD = "#ceb888";
const EXPERIENCE_SPOTS = [
  { x: 870, y: -65, color: STICKY.yellow },
  { x: 1300, y: -65, color: STICKY.blue },
  { x: 1730, y: -65, color: STICKY.pink },
  { x: 1090, y: 215, color: STICKY.green },
  { x: 1520, y: 215, color: STICKY.yellow },
];
const INTRO_SPOTS = [
  { x: 455, y: -215, r: 2, color: STICKY.yellow },
  { x: 480, y: -55, r: -2, color: STICKY.blue },
  { x: 450, y: 105, r: 3, color: STICKY.green },
];
const SKILL_SPOTS = [
  { x: 1370, y: 750, r: -2, color: STICKY.blue, icon: "/icons/puzzle.svg" },
  { x: 1565, y: 765, r: 2, color: STICKY.yellow, icon: "/icons/pencil.svg" },
  { x: 1760, y: 745, r: -1, color: STICKY.pink, icon: "/icons/figma.svg" },
  { x: 1955, y: 765, r: 2, color: STICKY.green, icon: "/icons/lego.svg" },
];
const OFF_CLOCK_SPOTS = [
  { x: -120, y: 750, r: -2, color: STICKY.yellow, icon: "/icons/football.svg" },
  { x: 110, y: 765, r: 2, color: STICKY.blue },
  { x: 345, y: 745, r: -2, color: STICKY.pink, icon: "/icons/coffee.svg" },
  { x: -110, y: 955, r: 3, color: STICKY.green, icon: "/icons/controller.svg" },
  { x: 120, y: 970, r: -3, color: STICKY.yellow },
  { x: 350, y: 955, r: 2, color: STICKY.blue },
];
const WIRES = [
  "M660 0C740 0 740 180 812 180m-20-15 22 15-22 15",
  "M1500 475V640m-15-20 15 22 15-22",
  "M815 950H660m20-15-22 15 22 15",
  "M-705 950C-850 950-900 900-1130 900m20-15-22 15 22 15",
];

export default function AboutPage() {
  return (
    <Board
      stops={[...STOPS]}
      overview={[50, 520]}
      anchors={{ intro: 0, experience: 1, education: 2, "off-the-clock": 3, contact: 4 }}
      jumps={{ work: "experience", skills: "education", about: "education", contact: "contact" }}
    >
      <Wires paths={WIRES} />

      <Image
        className="bd-item bd-photo is-about"
        data-free=""
        src="/about/golden-gate.jpg"
        alt="Pratyush in front of the Golden Gate Bridge"
        width={1500}
        height={2000}
        sizes="(min-width: 1024px) 22vw, 240px"
        priority
        draggable={false}
        style={at(-640, -225, 300, -3)}
      />
      <section id="intro" className="bd-item bd-hero is-left" style={at(-280, -215, 680)}>
        <h1>
          Designer by day, gamer by night,{" "}
          <em>
            <em>dog lover always</em>
          </em>
        </h1>
        <p>
          I&apos;m curious about new technologies and love shaping them into thoughtful, user-centered
          experiences.
        </p>
        <div className="bd-buttons">
          <a className="bd-btn is-primary" href="#experience">
            See my experience
          </a>
          <a className="bd-btn" href={links.resume} target="_blank" rel="noopener noreferrer">
            Resume
          </a>
        </div>
      </section>
      <div className="bd-group">
        {aboutStickies.map((note, i) => (
          <Sticky key={note} w={165} {...INTRO_SPOTS[i]}>
            {note}
          </Sticky>
        ))}
      </div>

      <Section
        id="experience"
        title="Work experience"
        box={[830, -100, 1340, 560]}
        color="#6ea8fe"
        tint="rgba(110,168,254,.05)"
      />
      {experience.map((entry, i) => (
        <EntryCard key={entry.org} entry={entry} w={400} {...EXPERIENCE_SPOTS[i]} />
      ))}

      <Section
        id="education"
        title="Education and skills"
        box={[830, 700, 1340, 500]}
        color={PURDUE_GOLD}
        tint="rgba(206,184,136,.06)"
      />
      <EntryCard entry={education[0]} x={870} y={745} w={440} color={PURDUE_GOLD} />
      <EntryCard entry={education[1]} x={870} y={965} w={440} color={STICKY.blue} />
      <div className="bd-group">
        {skills.map((skill, i) => (
          <Sticky key={skill} w={175} {...SKILL_SPOTS[i]}>
            {skill}
          </Sticky>
        ))}
      </div>
      <div className="bd-item bd-text is-small" style={at(1370, 970, 740)}>
        <h3>From understanding code to understanding people</h3>
        <p>
          I began as a Computer Science undergrad, but my strengths leaned more toward understanding
          people than writing code.
        </p>
      </div>

      <Section
        id="off-the-clock"
        title="Off the clock"
        box={[-690, 700, 1330, 500]}
        color={STICKY.pink}
        tint="rgba(255,184,168,.05)"
      />
      <div className="bd-item bd-text" style={at(-645, 750, 470)}>
        <h3>When I&apos;m not pushing pixels</h3>
        <p>Pick an icon below and stamp the board.</p>
        <Dog />
      </div>
      <div className="bd-group">
        {offTheClockStickies.map((note, i) => (
          <Sticky key={note} w={200} {...OFF_CLOCK_SPOTS[i]}>
            {note}
          </Sticky>
        ))}
      </div>

      <Closing y={720}>
        Whether it&apos;s an internship, a full-time role, or a freelance project, I&apos;d love to chat.
      </Closing>

      <Stamp icon="purdue" x={2120} y={1190} r={-8} />
      <Stamp icon="coffee" x={-1230} y={740} r={8} />
      <Stamp icon="figma" x={2130} y={-80} r={9} />
      <Stamp icon="chelsea" x={600} y={1190} r={9} />
    </Board>
  );
}
