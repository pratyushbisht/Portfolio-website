/** Roles, degrees and skills. Used by the About page and the Home "About me" section. */

export type Entry = {
  dates: string;
  title: string;
  org: string;
  description: string;
};

export const experience: Entry[] = [
  {
    dates: "Aug 2026 to present",
    title: "Teaching Assistant and Project Owner",
    org: "Purdue Polytechnic",
    description:
      "Supporting students through the full design process on client-sponsored projects, from research plans to design rationale.",
  },
  {
    dates: "Dec 2023 to May 2025",
    title: "Technology Consultant",
    org: "Ernst and Young",
    description:
      "Evaluated product workflows across a banking platform, surfacing 100+ usability and functional issues in multi-step journeys.",
  },
  {
    dates: "Mar to Sep 2023",
    title: "UX/UI Intern",
    org: "EmployWise",
    description:
      "Owned end-to-end design for HR product features and built a 40+ component Figma design system from scratch.",
  },
  {
    dates: "Feb to Mar 2023",
    title: "UI Designer Intern",
    org: "Texla Culture",
    description: "Ideation, wireframes, and prototypes for HRMS and LMS products at an early stage startup.",
  },
  {
    dates: "Oct to Dec 2022",
    title: "UI Designer Intern",
    org: "KonnectNXT",
    description: "UIs for HR tech microservices, plus work on the company website.",
  },
];

export const education: Entry[] = [
  {
    dates: "Aug 2025 to present",
    title: "MS, Computer Graphics Technology",
    org: "Purdue University",
    description: "Concentration in UX Design. Current GPA 3.95 out of 4.",
  },
  {
    dates: "2019 to 2023",
    title: "BTech, Computer Science Engineering",
    org: "SRM Institute of Science and Technology",
    description: "Specialization in Information Technology. GPA 3.644 out of 4.",
  },
];

export const skills = [
  "User Research",
  "Interaction and Visual Design",
  "High-Fidelity Prototyping",
  "Design Systems",
];
