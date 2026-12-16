export type Item = Record<string, string>;
export type Profile = { info: Item; rows: Record<string, Item[]> };
export const sections: Record<string, string[]> = {
  Experience: ["Job title", "Company", "Location", "From", "To", "Highlights"],
  Education: ["Degree", "Institution", "From", "To", "Details"],
  Skills: ["Category", "Skills"],
  Projects: ["Project", "URL", "Technologies", "Description"],
  Certifications: ["Certificate", "Issuer", "Date", "URL"],
  Awards: ["Award", "Organisation", "Date", "Details"],
  Languages: ["Language", "Proficiency"],
  Additional: ["Title", "Details"],
};
export const fields = [
  "Full name",
  "Headline",
  "Email address",
  "Phone number",
  "Location",
  "Website",
  "LinkedIn",
  "GitHub",
  "Professional summary",
];
export const blank = (): Profile => ({
  info: {},
  rows: Object.fromEntries(Object.keys(sections).map((k) => [k, []])),
});
export const build = (keys: string[], arr: string[]) =>
  Object.fromEntries(keys.map((k, i) => [k, arr[i] || ""]));
export function sample() {
  const p = blank();
  p.info = build(fields, [
    "Aarav Shah",
    "Product Designer",
    "aarav@example.com",
    "+91 00000 00000",
    "Bengaluru, India",
    "aarav.example.com",
    "",
    "",
    "Product designer with 5 years of experience turning complex workflows into simple, accessible digital products. I build design systems and work closely with engineering teams.",
  ]);
  const items: Record<string, string[][]> = {
    Experience: [
      [
        "Senior Product Designer",
        "Orbit Studio",
        "Bengaluru",
        "2023",
        "Present",
        "Led the redesign of a payments dashboard used by 12,000 merchants.\nBuilt a shared library of 80 accessible components in Figma.",
      ],
      [
        "Product Designer",
        "Fieldwork Labs",
        "Pune",
        "2021",
        "2023",
        "Mapped customer journeys and tested mobile onboarding with 30 participants.\nPartnered with engineers to improve checkout completion by 18%.",
      ],
    ],
    Education: [
      ["B.Des. in Interaction Design", "School of Design", "2017", "2021"],
    ],
    Skills: [
      ["Design", "Figma, Prototyping, Design systems, Interaction design"],
      ["Research", "User interviews, Usability testing, Analytics"],
    ],
    Projects: [
      [
        "Atlas",
        "",
        "Figma, React",
        "A visual workspace for mapping customer journeys.",
      ],
      [
        "Forma",
        "",
        "Tokens, CSS",
        "An accessible design system for small teams.",
      ],
    ],
    Certifications: [["UX Research Fundamentals", "Design School", "2022"]],
    Languages: [
      ["English", "Fluent"],
      ["Hindi", "Native"],
    ],
  };
  for (const k in items) p.rows[k] = items[k].map((x) => build(sections[k], x));
  return p;
}
export const themes = [
  "Classic",
  "Modern",
  "Minimal",
  "Executive",
  "Technical",
  "Academic",
  "Ribbon",
  "Cobalt",
  "Ledger",
  "Mono",
  "Orchid",
  "Terra",
  "Mariner",
  "Vermilion",
  "Sage",
  "Bauhaus",
  "Iris",
  "Gazette",
  "Clinic",
  "Studio",
  "Circuit",
  "Diplomat",
  "Column",
  "Runway",
];
export const sites = [
  "Minimal",
  "Developer",
  "Gallery",
  "Corporate",
  "Career World",
  "Workspace",
  "Atelier",
  "Neon Vault",
  "Courtyard",
  "Orrery",
  "Bento",
  "Editorial",
  "Blueprint",
  "Sunset",
  "Noir",
  "Botanical",
  "Hi-Fi",
  "Alpine",
  "Prism",
  "Pressroom",
  "Meridian",
  "Breakwater",
  "Moonbase",
  "Stardust",
  "Pulsar",
  "Contour",
  "Sonata",
  "Citrus",
  "Darkroom",
  "Trackside",
  "Flux",
  "Bloom",
];
export const order = [
  "Experience",
  "Skills",
  "Projects",
  "Education",
  "Certifications",
  "Awards",
  "Languages",
  "Additional",
];
export const populated = (r: Item) => Object.values(r).some((v) => v.trim());
export const combine = (a: (string | undefined)[], sep = " · ") =>
  a.filter(Boolean).join(sep);
export function lines(k: string, r: Item) {
  let [a, b] = sections[k].map((x) => r[x]);
  if (k === "Languages" || k === "Skills")
    return [combine([a, b], ": "), "", ""];
  if (k === "Projects") return [a, combine([r.Technologies, b]), r.Description];
  if (k === "Additional") return [a, "", b];
  return [
    combine([a, b]),
    combine([r.Location, combine([r.From, r.To], " – "), r.Date, r.URL]),
    r.Highlights || r.Details,
  ];
}
const ignore = new Set(
  "the and for with from our that you your this are have will has job role who work years experience hiring team able skills knowledge looking working required requirements candidate good strong using responsibilities about within into such must should their can all also more ability other including minimum preferred build what new join".split(
    " ",
  ),
);
export function terms(s: string) {
  return [
    ...new Set(
      (s.toLowerCase().match(/[a-z0-9][a-z0-9+#.-]*/g) || [])
        .map((x) => x.replace(/[.-]+$/, ""))
        .filter(
          (x) =>
            (x.length > 2 ||
              ["ui", "ux", "ai", "ml", "go", "c", "js"].includes(x)) &&
            !ignore.has(x) &&
            !/^\d+$/.test(x),
        ),
    ),
  ];
}
export function tailor(p: Profile, jd: string) {
  const keys = terms(jd);
  const rank = (s: string) => terms(s).filter((t) => keys.includes(t)).length;
  const sort = (s: string[], sep: string) =>
    s.sort((a, b) => rank(b) - rank(a)).join(sep);
  const next = structuredClone(p);
  for (const [k, rows] of Object.entries(next.rows)) {
    if (!["Experience", "Education"].includes(k))
      rows.sort(
        (a, b) =>
          rank(Object.values(b).join(" ")) - rank(Object.values(a).join(" ")),
      );
    for (const r of rows) {
      if (r.Highlights) r.Highlights = sort(r.Highlights.split("\n"), "\n");
      if (r.Skills)
        r.Skills = sort(
          r.Skills.split(",").map((x) => x.trim()),
          ", ",
        );
    }
  }
  const skills = next.rows.Skills.flatMap((r) => r.Skills?.split(",") || [])
    .map((s) => s.trim())
    .filter((s) => rank(s))
    .slice(0, 5);
  if (skills.length)
    next.info[fields[8]] = combine(
      [p.info[fields[8]], "Relevant skills: " + skills.join(", ") + "."],
      " ",
    );
  return next;
}

export const spatial = (n: number) =>
  (n >= 4 && n <= 9) || n === 16 || n === 17 || (n >= 20 && n <= 23);
export const design = {
  resumePhoto: false,
  webPhoto: true,
  photoSize: 66,
  round: true,
  spacing: 1.15,
  websiteAccent: "",
  font: "Template",
  layout: "Template",
  tagline: "",
  contact: "Get in touch",
  email: true,
  city: true,
  movement: "Signature",
  radius: -1,
  spacingWeb: 100,
  typeScale: 100,
  heroAlign: "Template",
  first: "Template",
  sectionOrder: [] as string[],
  sceneScale: 100,
  light: 100,
  angle: 0,
  finish: "Original",
  mirrored: false,
  backdrop: "Template",
  numbers: true,
  webDark: false,
  cursor: "Orbit",
  particles: "Template",
};
export type Design = typeof design;
export const picks = [
  20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 16, 17, 6, 8, 7, 9, 5, 4, 18,
  19, 10, 11, 12, 13, 14, 15, 0, 1, 2, 3,
];
export const niches = [
  "Art and design \u00b7 walk through a modern sculpture museum",
  "Marine and travel \u00b7 explore a sunset pier",
  "Aerospace \u00b7 traverse a lunar research station",
  "Data science \u00b7 rotate a living 3D constellation",
  "Software \u00b7 a responsive star network",
  "Landscape design \u00b7 animated topographic lines",
  "Music \u00b7 layered sound waves",
  "Food and hospitality \u00b7 citrus cross sections",
  "Photography \u00b7 film strips and a sliding aperture",
  "Sports \u00b7 kinetic racing stripes",
  "Finance \u00b7 a flowing field of data points",
  "Wellness \u00b7 unfurling floral curves",
];
