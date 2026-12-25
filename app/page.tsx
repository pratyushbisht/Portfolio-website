import Image from "next/image";
import Link from "next/link";
import { Board } from "@/components/board/Board";
import { Closing, Section, Sticky, Wires, at } from "@/components/board/parts";
import { Stamp } from "@/components/dock/Dock";
import { skills } from "@/lib/about";
import { homeHeroStickies, mascotGreeting, researchStickies } from "@/lib/board-copy";
import { STICKY } from "@/lib/board-icons";
import { projects } from "@/lib/projects";
import { links } from "@/lib/site";
import { initials, testimonials } from "@/lib/testimonials";

/* Positions are in board units, with (0, 0) at the centre of the hero. */

const STOPS = [
  [0, 10], // hero
  [1510, 160], // case studies, first row
  [1510, 865], // case studies, second row
  [-25, 990], // about
  [-1615, 895], // testimonials
  [-1610, -10], // contact
] as const;

const CARD_SPOTS = [
  [880, -20],
  [1530, -20],
  [880, 650],
  [1530, 650],
];
const NOTE_COLORS = [STICKY.yellow, STICKY.pink, STICKY.green];
const NOTE_TILT = [2, -2, 1.5];
const SKILL_COLORS = [STICKY.blue, STICKY.yellow, STICKY.pink, STICKY.green];
const SKILL_TILT = [-2, 2, 1, -3];
const QUOTE_SPOTS = [
  { x: -2180, y: 690, color: STICKY.yellow },
  { x: -1700, y: 905, color: STICKY.blue },
];
const WIRES = [
  "M640 0C720 0 720 200 812 200m-20-15 22 15-22 15",
  "M820 1000C740 1000 740 960 660 960m20-15-22 15 22 15",
  "M-705 940C-800 940-880 900-984 900m20-15-22 15 22 15",
  "M-1600 575C-1600 480-1610 420-1610 250m-15 20 15-22 15 22",
];

export default function Home() {
  return (
    <Board
      stops={[...STOPS]}
      overview={[-30, 520]}
      anchors={{ home: 0, work: 1, about: 3, testimonials: 4, contact: 5 }}
      jumps={{ work: "work", skills: "about", about: "about", contact: "contact" }}
    >
      <Wires paths={WIRES} />

      <section id="home" className="bd-item bd-hero" style={at(-440, -255, 880)}>
        <p className="bd-tag">UX Designer · Purdue University</p>
        <h1>
          I design experiences that make technology feel{" "}
          <em>
            a little more <em>human.</em>
          </em>
        </h1>
        <p>
          I&apos;m Pratyush, a UX designer who swapped debugging for design thinking, now crafting
          intuitive experiences grounded in real research at Purdue.
        </p>
        <div className="bd-buttons">
          <a className="bd-btn is-primary" href="#work">
            Explore Projects
          </a>
          <a className="bd-btn" href="#contact">
            Get in touch
          </a>
        </div>
      </section>
      <div className="bd-item bd-mascot" style={at(-640, -160, 172)}>
        <Image
          src="/mascot/wave-a.png"
          alt="Illustration of Pratyush waving"
          width={510}
          height={1040}
          sizes="(min-width: 1024px) 14vw, 104px"
          priority
          draggable={false}
        />
        <span>{mascotGreeting}</span>
      </div>
      <div className="bd-group">
        <Sticky x={478} y={-225} w={152} r={3} color={STICKY.blue}>
          {homeHeroStickies[0]}
        </Sticky>
        <Sticky x={496} y={70} w={152} r={-3} color={STICKY.yellow}>
          {homeHeroStickies[1]}
        </Sticky>
      </div>

      <Section id="work" title="Case studies" box={[830, -90, 1340, 1300]} color="#6ea8fe" tint="rgba(110,168,254,.05)" />
      {projects.map((p, i) => {
        const [x, y] = CARD_SPOTS[i];
        return (
          <div key={p.slug} className="contents">
            <Link className="bd-item bd-card" href={`/work/${p.slug}`} draggable={false} style={at(x, y, 415)}>
              <Image
                src={p.image}
                alt=""
                width={830}
                height={426}
                quality={90}
                sizes="(min-width: 1024px) 30vw, (min-width: 680px) 648px, calc(100vw - 32px)"
                style={{ objectPosition: p.imagePosition }}
                draggable={false}
              />
              <div>
                <small>{p.meta}</small>
                <h3>{p.title}</h3>
                <p>{p.caption}</p>
                <span>Read case study</span>
              </div>
            </Link>
            <div className="bd-group">
              {researchStickies[p.slug].map((note, j) => (
                <Sticky
                  key={note}
                  x={x + 430 + (j % 2) * 8}
                  y={y + 8 + j * 150}
                  w={145}
                  r={NOTE_TILT[j]}
                  color={NOTE_COLORS[j]}
                >
                  {note}
                </Sticky>
              ))}
            </div>
          </div>
        );
      })}

      <Section id="about" title="About me" box={[-690, 720, 1330, 540]} color="#ffd966" tint="rgba(255,217,102,.045)" />
      <Image
        className="bd-item bd-photo"
        data-free=""
        src="/about/golden-gate.jpg"
        alt="Pratyush in front of the Golden Gate Bridge"
        width={1500}
        height={2000}
        sizes="(min-width: 1024px) 21vw, 320px"
        draggable={false}
        style={at(-650, 775, 285, -2)}
      />
      <div className="bd-item bd-text" style={at(-320, 770, 460)}>
        <h3>CS grad turned UX designer, now at Purdue.</h3>
        <p>
          I started writing code, but found my real strength in understanding the people using it. I
          craft experiences that blend logic, empathy, and a bit of personality.
        </p>
        <p>
          Off the clock: debating FIFA formations, rewatching The Office for the 7th time, and
          adjusting to Indiana winters.
        </p>
        <div className="bd-buttons">
          <Link className="bd-btn is-primary" href={links.moreAboutMe}>
            More about me
          </Link>
        </div>
      </div>
      <div className="bd-group">
        {skills.map((skill, j) => (
          <Sticky
            key={skill}
            x={200 + (j % 2) * 190}
            y={775 + (j >> 1) * 175}
            w={168}
            r={SKILL_TILT[j]}
            color={SKILL_COLORS[j]}
          >
            {skill}
          </Sticky>
        ))}
      </div>

      <Section
        id="testimonials"
        title="What people say"
        box={[-2230, 640, 1230, 510]}
        color="#c7f0b4"
        tint="rgba(199,240,180,.04)"
      />
      {testimonials.map((t, i) => {
        const { x, y, color } = QUOTE_SPOTS[i];
        return (
          <figure key={t.name} className="bd-item bd-quote" data-free="" style={at(x, y, 640, 0, { "--c": color })}>
            <span aria-hidden="true">{initials(t.name)}</span>
            <div>
              <blockquote>{t.quote}</blockquote>
              <figcaption>
                {t.name}, {t.role}
              </figcaption>
            </div>
          </figure>
        );
      })}

      <Closing y={-230}>
        Whether it&apos;s an internship, a full-time role, or a freelance project, I&apos;d love to
        chat about how I can contribute to your team.
      </Closing>

      <Stamp icon="puzzle" x={2120} y={-78} r={12} />
      <Stamp icon="purdue" x={110} y={1200} r={-8} />
      <Stamp icon="coffee" x={-1230} y={-190} r={8} />
      <Stamp icon="figma" x={600} y={1215} r={9} />
      <Stamp icon="claude" x={420} y={1215} r={-9} />
      <Stamp icon="football" x={-660} y={1235} r={-14} />
    </Board>
  );
}
