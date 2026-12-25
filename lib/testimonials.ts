export const testimonials = [
  {
    quote:
      "His ability to grasp complex concepts quickly has been impressive, allowing him to adapt seamlessly.",
    name: "Pratheep Chandramouli",
    role: "Manager, EY",
  },
  {
    quote:
      "A true team player and great problem-solver who would never let you worry in case a problem arises.",
    name: "Tanvi Kapoor",
    role: "UX Designer",
  },
];

export const initials = (name: string) =>
  name
    .split(" ")
    .map((n) => n[0])
    .slice(0, 2)
    .join("");
