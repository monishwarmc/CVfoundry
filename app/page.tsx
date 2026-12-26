"use client";
import React, { useEffect, useState, useRef } from "react";
import {
  UserRound,
  FileText,
  PanelsTopLeft,
  Upload,
  Download,
  ArrowRight,
  ArrowLeft,
  Plus,
  Trash2,
  Check,
  BriefcaseBusiness,
  GraduationCap,
  CodeXml,
  FolderOpen,
  Award,
  Trophy,
  Languages,
  Layers,
  HardDrive,
  ChevronRight,
  Ellipsis,
  BookOpen,
  ImagePlus,
  X,
  RotateCcw,
  Maximize2,
  Eye,
  LockKeyhole,
  FileDown,
  SquareArrowOutUpRight,
  GripVertical,
  ArrowUp,
  ArrowDown,
  Copy,
  Box,
  Settings2,
  ChevronDown,
} from "lucide-react";
import {
  Profile,
  Item,
  sections,
  fields,
  order,
  niches,
  themes,
  blank,
  sample,
  tailor,
  sites,
  populated,
} from "./model";
import {
  storage,
  parse,
  save,
  blocks,
  accents,
  exportFile,
  validate,
} from "./io";
import { design, Design, spatial, picks } from "./model";
import Creative from "./Creative";
import { bundle, site } from "./site";
const pages = ["My profile", "Resumes", "Portfolios"];
const icons = [UserRound, FileText, PanelsTopLeft];
const tabs = ["Personal details", ...Object.keys(sections)];
const symbols = [
  UserRound,
  BriefcaseBusiness,
  GraduationCap,
  CodeXml,
  FolderOpen,
  Award,
  Trophy,
  Languages,
  Layers,
];
const hints = [
  "Your full name",
  "e.g. Product Designer",
  "you@example.com",
  "+91 98765 43210",
  "City, Country",
  "yourwebsite.com",
  "linkedin.com/in/username",
  "github.com/username",
  "Introduce yourself, your experience and what you do best…",
];
const example = sample();
const portraitExample = sample();
portraitExample.info.Photo = "/demo.png";
function Preview({
  p,
  keys,
  theme,
  size,
  color,
  letter,
  settings = design,
}: {
  p: Profile;
  keys: string[];
  theme: number;
  size: number;
  color: string;
  letter: boolean;
  settings?: Design;
}) {
  return (
    <article
      className={"paper t" + theme}
      style={
        {
          "--accent": color,
          "--size": size / 5.95 + "cqw",
          lineHeight: settings.spacing * 1.2,
          minHeight: letter ? "129cqw" : "141.4cqw",
        } as React.CSSProperties
      }
    >
      {theme >= 12 ? (
        <Creative
          p={p}
          keys={keys}
          settings={settings}
          color={color}
          theme={theme}
        />
      ) : (
        <>
          {settings.resumePhoto && p.info.Photo && (
            <img
              alt="Portrait"
              className="portrait"
              style={{
                width: settings.photoSize / 5.95 + "cqw",
                borderRadius: settings.round ? "50%" : 0,
              }}
              src={p.info.Photo}
            />
          )}
          {blocks(p, keys).map(({ type, s }, j) => (
            <div className={type} key={j}>
              {s}
            </div>
          ))}
        </>
      )}{" "}
    </article>
  );
}
export default function Studio() {
  const [page, P] = useState(4),
    [tab, T] = useState(0),
    [p, S] = useState<Profile>(blank),
    [theme, H] = useState(12),
    [web, W] = useState(20),
    [keys, K] = useState(order),
    [jd, J] = useState(""),
    [match, M] = useState(false),
    [size, F] = useState(11),
    [letter, L] = useState(false),
    [color, C] = useState(accents[12]),
    [dialog, D] = useState(""),
    [message, N] = useState(""),
    [text, Q] = useState(""),
    [busy, B] = useState(""),
    [ready, R] = useState(false),
    [saved, V] = useState("Local only"),
    [version, U] = useState<any[]>([]),
    [hide, A] = useState(true),
    [exclude, E] = useState<string[]>([]);
  const photo = useRef<HTMLInputElement>(null),
    restore = useRef<HTMLInputElement>(null);
  const [settings, setDesign] = useState(design);
  const [filter, show] = useState("3D");
  const patch = (v: Partial<Design>) => setDesign((old) => ({ ...old, ...v }));
  const updatePhoto = (value: string) => {
    S((prev) => ({ ...prev, info: { ...prev.info, Photo: value } }));
    if (page === 1 && value) patch({ resumePhoto: true });
  };
  function slider(
    name: string,
    key:
      "light" | "sceneScale" | "angle" | "typeScale" | "radius" | "spacingWeb",
    min: number,
    max: number,
    unit = "%",
  ) {
    return (
      <label className="dial">
        <span>
          {name}
          <output>
            {settings[key] < 0 && key === "radius"
              ? "Auto"
              : settings[key] + unit}
          </output>
        </span>
        <input
          type="range"
          min={min}
          max={max}
          value={settings[key]}
          onChange={(e) => patch({ [key]: +e.target.value })}
        />
      </label>
    );
  }
  function choice(
    name: string,
    key:
      "movement" | "finish" | "heroAlign" | "backdrop" | "cursor" | "particles",
    values: string[],
  ) {
    return (
      <label>
        {name}
        <select
          value={settings[key]}
          onChange={(e) => patch({ [key]: e.target.value })}
        >
          {values.map((v) => (
            <option key={v}>{v}</option>
          ))}
        </select>
      </label>
    );
  }
  const webOrder = settings.sectionOrder.length
    ? settings.sectionOrder
    : [
        "Projects",
        "Experience",
        "Skills",
        "Education",
        "Certifications",
        "Awards",
        "Languages",
        "Additional",
      ];
  function sortSection(j: number, d: number) {
    const a = [...webOrder];
    a.splice(j + d, 0, ...a.splice(j, 1));
    patch({ sectionOrder: a });
  }
  const photoControls = (
    <div className="photoControls">
      {page !== 0 && (
        <button onClick={() => photo.current?.click()}>
          <ImagePlus />
          {p.info.Photo ? "Change photo" : "Add photo"}
        </button>
      )}
      {page !== 2 && (
        <label>
          <input
            type="checkbox"
            checked={settings.resumePhoto}
            onChange={(e) => patch({ resumePhoto: e.target.checked })}
          />{" "}
          Show on resume
        </label>
      )}
      {page !== 1 && (
        <label>
          <input
            type="checkbox"
            checked={settings.webPhoto}
            onChange={(e) => patch({ webPhoto: e.target.checked })}
          />{" "}
          Show on website
        </label>
      )}
      {p.info.Photo && (
        <>
          <label>
            Photo size
            <input
              aria-label="Photo size"
              type="range"
              min="42"
              max="102"
              value={settings.photoSize}
              onChange={(e) => patch({ photoSize: +e.target.value })}
            />
          </label>
          <label>
            <input
              type="checkbox"
              checked={settings.round}
              onChange={(e) => patch({ round: e.target.checked })}
            />{" "}
            Circle crop
          </label>
        </>
      )}
    </div>
  );

  const state = {
    settings,
    p,
    theme,
    web,
    keys,
    jd,
    match,
    size,
    letter,
    color,
    version,
    hide,
    exclude,
  };
  function hydrate(a: any) {
    S(validate(a.p));
    setDesign({ ...design, ...a.settings });
    H(a.theme);
    W(a.web);
    K(a.keys);
    J(a.jd);
    M(a.match);
    F(a.size);
    L(a.letter);
    C(a.color);
    U(a.version || []);
    A(a.hide ?? true);
    E(a.exclude || []);
  }
  useEffect(() => {
    storage()
      .then((a) => {
        if (a) hydrate(a);
        const params = new URLSearchParams(location.search);
        if (
          params.has("resume") &&
          /^(?:[0-9]|1[0-9]|2[0-3])$/.test(params.get("resume") || "")
        ) {
          const n = Number(params.get("resume"));
          H(n);
          C(accents[n]);
          P(1);
          const x = n === 4 ? "Skills" : n === 5 ? "Education" : "";
          if (x) K([x, ...(a?.keys || order).filter((k: string) => k !== x)]);
        }
        if (
          params.has("portfolio") &&
          /^(?:[0-9]|[12][0-9]|3[01])$/.test(params.get("portfolio") || "")
        ) {
          W(Number(params.get("portfolio")));
          P(2);
        }
        if (params.has("resume") || params.has("portfolio"))
          history.replaceState(null, "", "/");
      })
      .catch(() => V("Session only"))
      .finally(() => R(true));
  }, []);
  useEffect(() => {
    if (!ready) return;
    const flush = () =>
      storage(state)
        .then(() => V("Saved locally"))
        .catch(() => V("Save failed · back up"));
    const t = setTimeout(flush, 180);
    window.addEventListener("pagehide", flush);
    return () => {
      clearTimeout(t);
      window.removeEventListener("pagehide", flush);
    };
  }, [
    p,
    theme,
    web,
    keys,
    jd,
    match,
    size,
    letter,
    color,
    version,
    hide,
    exclude,
    settings,
    ready,
  ]);
  useEffect(() => {
    if (message) {
      const t = setTimeout(() => N(""), 3800);
      return () => clearTimeout(t);
    }
  }, [message]);
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") D("");
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, []);
  const k = tabs[tab],
    complete = tabs.map((x, j) =>
      j ? p.rows[x].some(populated) : !!p.info["Full name"]?.trim(),
    ),
    empty = !populated(p.info) && !complete.some(Boolean);
  const source = empty ? example : p,
    profile = match ? tailor(source, jd) : source;
  const shared = structuredClone(source);
  if (hide) delete shared.info["Phone number"];
  for (const x of exclude) shared.rows[x] = [];
  const preview = (
    <Preview
      p={empty && theme >= 12 ? portraitExample : profile}
      settings={
        empty && theme >= 12 ? { ...settings, resumePhoto: true } : settings
      }
      keys={keys}
      theme={theme}
      size={size}
      color={color}
      letter={letter}
    />
  );
  function go(j: number) {
    P(j);
    D("");
    window.scrollTo(0, 0);
  }
  function edit(next: Profile) {
    S(next);
    V("Saving…");
  }
  function change(i: number, f: string, val: string) {
    const q = structuredClone(p);
    (tab ? q.rows[k][i] : q.info)[f] = val;
    edit(q);
  }
  function replace(q: Profile) {
    if (
      !empty &&
      !confirm(
        "Replace your current profile? Save a JSON backup first if you want to keep it.",
      )
    )
      return;
    edit(q);
    M(false);
    J("");
    K(order);
    T(0);
    go(0);
    N("Profile loaded. Review each section.");
  }
  function move(i: number, d: number) {
    const q = structuredClone(p),
      a = q.rows[k];
    if (!d) {
      if (populated(a[i]) && !confirm("Remove entry?")) return;
      a.splice(i, 1);
    } else a.splice(i + d, 0, ...a.splice(i, 1));
    edit(q);
  }
  async function run(label: string, fn: () => Promise<void>) {
    try {
      B(label);
      await fn();
    } catch (err) {
      N((err as Error).message || "Could not complete action");
    } finally {
      B("");
    }
  }
  function valid() {
    if (!p.info["Full name"]?.trim()) {
      N("Add your full name or load the example first.");
      return false;
    }
    return true;
  }
  function file(mode: string) {
    if (!valid()) return;
    run("Preparing " + mode + "…", () =>
      mode === "website"
        ? bundle(shared, web, settings)
        : exportFile(profile, keys, theme, mode, size, letter, color, settings),
    );
  }
  function choose(i: number) {
    H(i);
    C(accents[i]);
    if (i === 5) K(["Education", ...keys.filter((x) => x !== "Education")]);
    else if (i === 4) K(["Skills", ...keys.filter((x) => x !== "Skills")]);
  }
  function field(f: string, r: Item, i: number) {
    const long = /summary|Description|Details|Highlights|Skills/.test(f);
    const full = long || /Headline|Project|Certificate|Title/.test(f);
    const props = {
      value: r[f] || "",
      onChange: (
        e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
      ) => change(i, f, e.target.value),
      placeholder:
        hints[fields.indexOf(f)] ||
        (
          {
            Highlights: "One achievement per line",
            Skills: "Comma-separated skills",
            To: "2025 or Present",
            From: "2022",
            URL: "https://…",
          } as Item
        )[f] ||
        f,
    };
    return (
      <label key={f} className={full ? "wide" : ""}>
        {f}
        {f === "Full name" && <em> *</em>}
        {long ? <textarea {...props} rows={4} /> : <input {...props} />}
      </label>
    );
  }
  const live = (
    <div className="preview">
      <div className="bar">
        <span className="inline">
          <span className="dot" />
          {empty ? "Example resume" : "Live preview"}
        </span>
        <button
          className="bare"
          title="Expand resume"
          onClick={() => D("Resume preview")}
        >
          <Maximize2 />
        </button>
      </div>
      <div className="mat">{preview}</div>
      <div className="bar">
        <span>
          {themes[theme]} · {letter ? "US Letter" : "A4"}
        </span>
        {empty ? (
          <button className="link" onClick={() => replace(sample())}>
            Load example <ArrowRight />
          </button>
        ) : (
          <button
            className="link"
            onClick={() => (page === 1 ? file("PDF") : go(1))}
          >
            {page === 1 ? "Download PDF" : "Edit resume"} <ArrowRight />
          </button>
        )}
      </div>
    </div>
  );
  const downloads = (
    <>
      <button onClick={() => file("DOCX")}>
        <FileText /> DOCX
      </button>
      <button className="primary" onClick={() => file("PDF")}>
        <Download /> Download PDF
      </button>
    </>
  );
  const job = (
    <>
      <label>
        Job description
        <textarea
          rows={5}
          value={jd}
          placeholder="Paste a job listing here…"
          onChange={(e) => {
            J(e.target.value);
            M(false);
          }}
        />
      </label>
      <button
        className="primary"
        disabled={!jd.trim() || empty}
        onClick={() => {
          M(true);
          go(1);
        }}
      >
        Tailor resume <ArrowRight />
      </button>
      {match && <button onClick={() => M(false)}>Use general resume</button>}
      <p>
        Ranks existing skills, projects and highlights by shared terms. Review
        the results before sending.
      </p>
    </>
  );
  const discover = (
    <section className="discover">
      <div className="hero">
        <div>
          <strong>CVfoundry &nbsp; / &nbsp; DESIGN STUDIO</strong>
          <h1>
            One profile.
            <br />
            <i>{themes.length + sites.length} ways to share it.</i>
          </h1>
          <p>
            Try 24 resume designs and 32 portfolio websites with a sample
            profile. Add your details when you’re ready.
          </p>
          <div className="inline">
            <button className="primary" onClick={() => go(0)}>
              {empty ? "Start my profile" : "My profile"} <ArrowRight />
            </button>
            <button
              onClick={() => {
                W(20);
                show("3D");
                go(2);
              }}
            >
              <Box />
              Try a 3D site
            </button>
          </div>
        </div>
        <button
          className="cover"
          aria-label="Open Meridian"
          onClick={() => {
            W(20);
            go(2);
          }}
        >
          <img src="/shots/20.jpg" alt="Meridian sculpture museum" />
          <span>Meridian · Walk through the gallery ↗</span>
        </button>
      </div>
      <div className="paths"><a href="/templates/">Compare all designs →</a><a href="/career/">Career guides →</a><a href="/tools/">Free career tools →</a></div>
      <div className="bar">
        <h2>Explore templates</h2>
        <div className="inline">
          {["3D", "2D", "Resumes"].map((x) => (
            <button
              key={x}
              aria-pressed={filter===x} className={filter === x ? "selected" : ""}
              onClick={() => show(x)}
            >
              {x} · {x === "3D" ? 12 : x === "2D" ? 20 : 24}
            </button>
          ))}
        </div>
      </div>
      <div className="collection">
        {filter === "Resumes"
          ? [
              12,
              14,
              15,
              13,
              16,
              17,
              18,
              19,
              20,
              21,
              22,
              23,
              ...Array.from({ length: 12 }, (_, i) => i),
            ].map((j) => {
              const x = themes[j];
              return (
                <button
                  key={x}
                  onClick={() => {
                    choose(j);
                    go(1);
                  }}
                >
                  <div className="mat">
                    <Preview
                      theme={j}
                      color={accents[j]}
                      size={11}
                      letter={false}
                      p={j >= 12 ? portraitExample : example}
                      settings={{ ...design, resumePhoto: j >= 12 }}
                      keys={order}
                    />
                  </div>
                  <b>
                    {x} <ArrowRight />
                  </b>
                </button>
              );
            })
          : picks
              .filter((i) => spatial(i) === (filter === "3D"))
              .map((i) => (
                <button
                  key={i}
                  onClick={() => {
                    W(i);
                    go(2);
                  }}
                >
                  <img
                    src={"/shots/" + i + ".jpg"}
                    alt={sites[i] + " example"}
                  />
                  <b>
                    {sites[i]} <ArrowRight />
                  </b>
                  {i >= 20 && <span className="niche">{niches[i - 20]}</span>}
                </button>
              ))}
      </div>
    </section>
  );

  return (
    <>
      <a className="skip" href="#studio">Skip to studio</a><header className="top">
        <div className="wrap nav">
          <button className="brand" onClick={() => go(4)}>
            <span className="logo">
              <svg viewBox="0 0 32 32">
                <path
                  d="M26 6A13 13 0 1 0 26 26L22 21A7 7 0 1 1 22 11ZM14 13H30L22 24Z"
                  fill="white"
                />
              </svg>
            </span>
            CVfoundry
          </button>
          <nav>
            <button
              className={page === 4 ? "active" : ""}
              onClick={() => go(4)}
            >
              <Layers />
              Explore
            </button>
            {pages.map((x, j) => {
              const Icon = icons[j];
              return (
                <button
                  key={x}
                  className={page === j ? "active" : ""}
                  onClick={() => go(j)}
                >
                  <Icon />
                  {x}
                </button>
              );
            })}
          </nav>
          <div className="inline">
            <Mode />
            <span className="status">
              <HardDrive />
              {saved}
            </span>
            <button
              className="square"
              aria-label="Profile options"
              onClick={() => D("Profile options")}
            >
              <Ellipsis />
            </button>
          </div>
        </div>
      </header>
      <main id="studio" className="wrap">
        {page === 4 ? (
          discover
        ) : (
          <div className="intro">
            <div>
              <h1>
                {["My profile", "Resume studio", "Portfolio studio"][page]}
              </h1>
              <p>
                {
                  [
                    "One profile for all your resumes and portfolios.",
                    "Choose a layout and refine your content before exporting.",
                    "Preview your website and download a self-contained ZIP.",
                  ][page]
                }
              </p>
            </div>
            <div className="inline">
              {page === 0 ? (
                <>
                  <button onClick={() => D("Paste resume")}>
                    <Upload />
                    Paste resume
                  </button>
                  <button className="primary" onClick={() => go(1)}>
                    Build resume <ArrowRight />
                  </button>
                </>
              ) : page === 1 ? (
                downloads
              ) : page === 2 ? (
                <button className="primary" onClick={() => D("Review website")}>
                  <Download /> Download website
                </button>
              ) : (
                <button onClick={() => go(0)}>
                  <UserRound /> Edit profile
                </button>
              )}
            </div>
          </div>
        )}
        {page === 4 ? null : !ready ? (
          <p>Opening local profile…</p>
        ) : page === 0 ? (
          <div className="workspace">
            <aside className="panel side">
              <div className="progress">
                <div className="bar">
                  Profile sections{" "}
                  <small>
                    {complete.filter(Boolean).length} / {tabs.length}
                  </small>
                </div>
                <div className="track">
                  <div
                    style={{
                      width: (complete.filter(Boolean).length / 9) * 100 + "%",
                    }}
                  />
                </div>
              </div>
              {tabs.map((x, j) => {
                const Icon = symbols[j];
                return (
                  <button
                    className={tab === j ? "selected" : ""}
                    key={x}
                    onClick={() => T(j)}
                  >
                    <Icon />
                    {x}
                    {complete[j] ? (
                      <Check className="tick" />
                    ) : tab === j ? (
                      <ChevronRight />
                    ) : null}
                  </button>
                );
              })}
              <div className="local">
                <LockKeyhole />
                Your data stays in this browser.{" "}
                <button className="link" onClick={() => D("Profile options")}>
                  Manage data
                </button>
              </div>
            </aside>
            <div className="panel form">
              <div className="sectionHead">
                <h2>{k}</h2>
                <p>
                  {tab
                    ? "Add entries in the order you want them to appear."
                    : "Start with how employers can reach you."}
                </p>
              </div>
              {!tab ? (
                <>
                  <div className="photo">
                    <button
                      className="avatar"
                      aria-label="Upload photo"
                      onClick={() => photo.current?.click()}
                    >
                      {p.info.Photo ? (
                        <img src={p.info.Photo} alt="Profile" />
                      ) : (
                        <UserRound />
                      )}
                    </button>
                    <div>
                      <button
                        className="link"
                        onClick={() => photo.current?.click()}
                      >
                        <ImagePlus />{" "}
                        {p.info.Photo ? "Change photo" : "Upload photo"}
                      </button>
                      {p.info.Photo && (
                        <button
                          className="link"
                          onClick={() => updatePhoto("")}
                        >
                          Remove
                        </button>
                      )}
                      <p>Optional · JPG or PNG</p>
                    </div>
                  </div>
                  {photoControls}
                  <div className="grid">
                    {[
                      fields[0],
                      fields[4],
                      fields[1],
                      fields[2],
                      fields[3],
                      fields[5],
                      fields[6],
                      fields[7],
                      fields[8],
                    ].map((f) => field(f, p.info, 0))}
                  </div>
                </>
              ) : (
                <>
                  {p.rows[k].map((r, i) => (
                    <div className="entry" key={i}>
                      <div className="bar">
                        <b>Entry {i + 1}</b>
                        <div className="inline">
                          {[-1, 1, 0].map((d) => (
                            <button
                              key={d}
                              className="square"
                              aria-label={
                                d ? (d < 0 ? "Move up" : "Move down") : "Delete"
                              }
                              disabled={d !== 0 && !p.rows[k][i + d]}
                              onClick={() => move(i, d)}
                            >
                              {d ? (
                                d < 0 ? (
                                  <ArrowUp />
                                ) : (
                                  <ArrowDown />
                                )
                              ) : (
                                <Trash2 />
                              )}
                            </button>
                          ))}
                        </div>
                      </div>
                      <div className="grid">
                        {sections[k].map((f) => field(f, r, i))}
                      </div>
                    </div>
                  ))}
                  <button
                    className="add"
                    onClick={() => {
                      const q = structuredClone(p);
                      q.rows[k].push({});
                      edit(q);
                    }}
                  >
                    <Plus /> Add entry
                  </button>
                </>
              )}
              <div className="bar foot">
                <button disabled={!tab} onClick={() => T(tab - 1)}>
                  <ArrowLeft />
                  Back
                </button>
                <button
                  className="primary"
                  onClick={() => {
                    tab === 8 ? go(1) : T(tab + 1);
                    window.scrollTo(0, 0);
                  }}
                >
                  {tab === 8 ? "Build resume" : tabs[tab + 1]} <ArrowRight />
                </button>
              </div>
            </div>
            {live}
          </div>
        ) : page === 1 ? (
          <div className="two">
            <div className="stack">
              <div className="panel pad">
                <div className="bar">
                  <h2>Template</h2>
                  <button className="link" onClick={() => go(0)}>
                    Edit profile
                  </button>
                </div>
                <div className="cards" aria-label="Resume templates">
                  {[
                    12,
                    14,
                    15,
                    13,
                    16,
                    17,
                    18,
                    19,
                    20,
                    21,
                    22,
                    23,
                    ...Array.from({ length: 12 }, (_, i) => i),
                  ].map((j) => {
                    const x = themes[j];
                    return (
                      <button
                        key={x}
                        className={theme === j ? "selected" : ""}
                        onClick={() => choose(j)}
                      >
                        <div className="mini">
                          <Preview
                            p={j >= 12 ? portraitExample : example}
                            settings={{ ...design, resumePhoto: j >= 12 }}
                            keys={order}
                            size={11}
                            theme={j}
                            color={accents[j]}
                            letter={false}
                          />
                        </div>{" "}
                        {x}
                      </button>
                    );
                  })}
                </div>
                <p>
                  The six featured layouts use a photo or your initials. Use Add
                  photo to include your own image.
                </p>
                {photoControls}
                <label>
                  Line spacing
                  <input
                    type="range"
                    min=".95"
                    max="1.6"
                    step=".05"
                    value={settings.spacing}
                    onChange={(e) => patch({ spacing: +e.target.value })}
                  />
                </label>
                <div className="grid">
                  <label>
                    Text size
                    <select value={size} onChange={(e) => F(+e.target.value)}>
                      {[9, 10, 11, 12, 13, 14].map((x) => (
                        <option value={x} key={x}>
                          {x} pt
                        </option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Paper
                    <select
                      value={+letter}
                      onChange={(e) => L(!!+e.target.value)}
                    >
                      <option value={0}>A4</option>
                      <option value={1}>US Letter</option>
                    </select>
                  </label>
                  <label>
                    Accent
                    <input
                      type="color"
                      value={color}
                      onChange={(e) => C(e.target.value)}
                    />
                  </label>
                </div>
                <h3>Sections</h3>
                {[...keys, ...order.filter((x) => !keys.includes(x))].map(
                  (x, j) => (
                    <div key={x} className="bar row">
                      <label>
                        <input
                          type="checkbox"
                          checked={keys.includes(x)}
                          onChange={() =>
                            K(
                              keys.includes(x)
                                ? keys.filter((k) => k !== x)
                                : [...keys, x],
                            )
                          }
                        />{" "}
                        {x}
                      </label>
                      {keys.includes(x) && (
                        <div>
                          {[-1, 1].map((d) => (
                            <button
                              className="bare"
                              key={d}
                              title={d < 0 ? "Up" : "Down"}
                              disabled={!keys[j + d]}
                              onClick={() => {
                                const a = [...keys];
                                a.splice(j + d, 0, ...a.splice(j, 1));
                                K(a);
                              }}
                            >
                              {d === 1 ? <ArrowDown /> : <ArrowUp />}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  ),
                )}
              </div>
              <div className="panel pad stack">
                <h2>{match ? "Tailored resume" : "Job tailoring"}</h2>
                {job}
              </div>
              <div className="panel pad stack">
                <h2>Saved versions</h2>
                <button
                  disabled={empty}
                  onClick={() => {
                    const name = prompt("Name this version");
                    if (name) U([...version, { ...state, version: [], name }]);
                  }}
                >
                  <Plus />
                  Save version
                </button>
                {version.map((v, j) => (
                  <div key={j} className="bar">
                    <button
                      onClick={() => {
                        if (
                          confirm(
                            "Restore the saved profile and resume settings?",
                          )
                        )
                          hydrate({ ...v, version });
                      }}
                    >
                      {v.name}
                    </button>
                    <button
                      aria-label="Delete version"
                      onClick={() => U(version.filter((_, i) => i !== j))}
                    >
                      <Trash2 />
                    </button>
                  </div>
                ))}
              </div>
            </div>
            <div className="stack">
              {live}
              <p>
                Continuous preview. Page breaks and typefaces can vary in PDF
                and Word.
              </p>
            </div>
          </div>
        ) : page === 2 ? (
          <div className="two web">
            <div className="panel pad stack">
              <h2>Website template</h2>
              <div className="inline">
                {[true, false].map((is3) => (
                  <button
                    key={String(is3)}
                    className={is3 === spatial(web) ? "selected" : ""}
                    onClick={() => W(is3 ? 20 : 24)}
                  >
                    {is3 ? <Box /> : <PanelsTopLeft />}
                    {is3 ? "3D · 12" : "2D · 20"}
                  </button>
                ))}
              </div>
              <div className="tiles">
                {picks
                  .filter((i) => spatial(i) === spatial(web))
                  .map((i) => (
                    <button
                      key={i}
                      className={i === web ? "selected" : ""}
                      onClick={() => W(i)}
                    >
                      <img alt="" src={"/shots/" + i + ".jpg"} />
                      {sites[i]}
                    </button>
                  ))}
              </div>
              {web >= 20 && <p>{niches[web - 20]}</p>}
              <h3>Appearance</h3>
              <label>
                <input
                  type="checkbox"
                  checked={settings.webDark}
                  onChange={(e) => patch({ webDark: e.target.checked })}
                />{" "}
                Dark portfolio
              </label>
              {choice("Cursor", "cursor", ["Orbit", "Crosshair", "Native"])}
              {choice("Particle effects", "particles", [
                "Template",
                "Stars",
                "Fireflies",
                "Off",
              ])}
              {photoControls}
              <label>
                Display headline
                <input
                  placeholder="Use profile headline"
                  value={settings.tagline}
                  onChange={(e) => patch({ tagline: e.target.value })}
                />
              </label>
              <label>
                Contact heading
                <input
                  value={settings.contact}
                  onChange={(e) => patch({ contact: e.target.value })}
                />
              </label>
              <label>
                Typography
                <select
                  value={settings.font}
                  onChange={(e) => patch({ font: e.target.value })}
                >
                  {["Template", "Sans", "Serif", "Mono"].map((x) => (
                    <option key={x}>{x}</option>
                  ))}
                </select>
              </label>
              {choice("Motion", "movement", ["Signature", "Subtle", "Off"])}
              {slider("Text scale", "typeScale", 85, 125)}
              {spatial(web) ? (
                <>
                  {choice("Material", "finish", [
                    "Original",
                    "Brass",
                    "Steel",
                    "Copper",
                  ])}
                  {choice("Lighting mood", "backdrop", [
                    "Template",
                    "Midnight",
                    "Paper",
                    "Dusk",
                  ])}
                  {web < 20 && slider("Model size", "sceneScale", 65, 122)}
                  {slider("Exposure", "light", 65, 145)}
                  {web < 20 &&
                    slider("Initial rotation", "angle", -40, 40, "°")}
                  {web < 20 && (
                    <label>
                      <input
                        type="checkbox"
                        checked={settings.mirrored}
                        onChange={(e) => patch({ mirrored: e.target.checked })}
                      />{" "}
                      Artwork on the left
                    </label>
                  )}
                </>
              ) : (
                <>
                  {choice("Introduction", "heroAlign", [
                    "Template",
                    "Left",
                    "Center",
                    "Right",
                  ])}
                  {slider("Card corners", "radius", -1, 44, " px")}
                  {slider("Section spacing", "spacingWeb", 60, 150)}
                  <label>
                    <input
                      type="checkbox"
                      checked={settings.numbers}
                      onChange={(e) => patch({ numbers: e.target.checked })}
                    />{" "}
                    Entry numbers
                  </label>
                  <label>
                    Project layout
                    <select
                      value={settings.layout}
                      onChange={(e) => patch({ layout: e.target.value })}
                    >
                      {["Template", "Grid", "List"].map((x) => (
                        <option key={x}>{x}</option>
                      ))}
                    </select>
                  </label>
                </>
              )}
              <label>
                Website accent
                <input
                  type="color"
                  value={settings.websiteAccent || "#8060dc"}
                  onChange={(e) => patch({ websiteAccent: e.target.value })}
                />
              </label>
              <button
                onClick={() =>
                  patch({
                    movement: "Signature",
                    webDark: false,
                    cursor: "Orbit",
                    particles: "Template",
                    finish: "Original",
                    light: 100,
                    angle: 0,
                    sceneScale: 100,
                    backdrop: "Template",
                    mirrored: false,
                    heroAlign: "Template",
                    typeScale: 100,
                    radius: -1,
                    spacingWeb: 100,
                    numbers: true,
                    sectionOrder: [],
                    tagline: "",
                    contact: design.contact,
                    font: "Template",
                    layout: "Template",
                    websiteAccent: "",
                  })
                }
              >
                Reset styling
              </button>
              <h3>Public details</h3>
              <label>
                <input
                  type="checkbox"
                  checked={settings.email}
                  onChange={(e) => patch({ email: e.target.checked })}
                />{" "}
                Include email
              </label>
              <label>
                <input
                  type="checkbox"
                  checked={settings.city}
                  onChange={(e) => patch({ city: e.target.checked })}
                />{" "}
                Include location
              </label>
              <label>
                <input
                  type="checkbox"
                  checked={!hide}
                  onChange={() => A(!hide)}
                />{" "}
                Include phone number
              </label>
              <h3>Section order</h3>
              {webOrder.map((x, j) => (
                <div className="bar row" key={x}>
                  <label>
                    <input
                      type="checkbox"
                      checked={!exclude.includes(x)}
                      onChange={() =>
                        E(
                          exclude.includes(x)
                            ? exclude.filter((k) => k !== x)
                            : [...exclude, x],
                        )
                      }
                    />{" "}
                    {x}
                  </label>
                  <div>
                    {[-1, 1].map((d) => (
                      <button
                        className="bare"
                        key={d}
                        aria-label={"Move " + x + (d < 0 ? " up" : " down")}
                        disabled={!webOrder[j + d]}
                        onClick={() => sortSection(j, d)}
                      >
                        {d < 0 ? <ArrowUp /> : <ArrowDown />}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
              <p>Empty sections stay hidden.</p>
              <p>
                Check profile links and project descriptions. Remove private
                information before publishing.
              </p>
            </div>
            <div className="panel frame">
              <div className="bar">
                {(empty ? "Example · " : "") + sites[web]}
                <button
                  className="bare"
                  aria-label="Expand"
                  onClick={() => D("Website preview")}
                >
                  <Maximize2 />
                </button>
              </div>
              <iframe
                title="Portfolio"
                sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox"
                srcDoc={site(shared, web, true, settings)}
              />
            </div>
          </div>
        ) : null}
        {page===4 && <section className="lesson"><strong>WRITING LAB　/　01</strong><h2>What did you catch?</h2><p>“Helped with stock reports” leaves the reader guessing. Try naming the check you ran and who used it.</p><blockquote>Matched dispatch notes to warehouse scans and flagged duplicate shipment IDs for the stock team before Friday’s count.</blockquote><a href="/tools/#bullet">Draft your own example →</a></section>}
        <footer className="paths">
          <a href="/templates/">Template gallery</a>
          <a href="/guides/">Resume & portfolio guides</a>
          <a href="/about/">About</a><a href="/privacy/">Privacy</a><a href="/terms/">Terms</a><a href="/contact/">Contact</a>
        </footer>
      </main>
      <input
        hidden
        ref={restore}
        aria-label="Restore a CVfoundry JSON backup"
        type="file"
        accept=".json"
        onChange={(e) => {
          const f = e.target.files?.[0];
          e.target.value = "";
          if (f)
            run("Restoring…", async () => {
              replace(validate(JSON.parse(await f.text())));
            });
        }}
      />
      <input
        hidden
        ref={photo}
        aria-label="Choose a profile photo"
        type="file"
        accept="image/png,image/jpeg"
        onChange={(e) => {
          const f = e.target.files?.[0];
          e.target.value = "";
          if (f)
            run("Resizing…", async () => {
              const a = await createImageBitmap(f),
                c = document.createElement("canvas"),
                w = Math.min(a.width, a.height);
              c.width = c.height = 480;
              c.getContext("2d")!.drawImage(
                a,
                (a.width - w) / 2,
                (a.height - w) / 2,
                w,
                w,
                0,
                0,
                480,
                480,
              );
              updatePhoto(c.toDataURL("image/jpeg", 0.86));
            });
        }}
      />
      {dialog && (
        <div className="overlay" onClick={() => D("")}>
          <div
            role="dialog"
            aria-modal="true"
            className={
              "panel pad stack modal " +
              (dialog.includes("preview") ? "large" : "")
            }
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bar">
              <h2>{dialog}</h2>
              <button
                className="square"
                aria-label="Close"
                onClick={() => D("")}
              >
                <X />
              </button>
            </div>
            {dialog === "Profile options" ? (
              <>
                <p>
                  Data is saved only in this browser. Clearing site data can
                  remove your work. Profile backups exclude resume versions and
                  settings.
                </p>
                <button onClick={() => replace(sample())}>
                  Load example profile
                </button>
                <button
                  onClick={() =>
                    save(
                      new Blob([JSON.stringify(p)], {
                        type: "application/json",
                      }),
                      "cvfoundry-profile.json",
                    )
                  }
                >
                  <Download />
                  Back up profile
                </button>
                <button onClick={() => restore.current?.click()}>
                  <Upload />
                  Restore profile from JSON
                </button>
                <button
                  onClick={() => {
                    if (
                      confirm(
                        "Erase all local profiles, settings and versions?",
                      )
                    ) {
                      T(0);
                      Q("");
                      hydrate({
                        p: blank(),
                        theme: 1,
                        web: 6,
                        keys: order,
                        jd: "",
                        match: false,
                        size: 11,
                        letter: false,
                        color: accents[1],
                      });
                      storage(null);
                      go(0);
                    }
                  }}
                >
                  <Trash2 />
                  Clear local data
                </button>
              </>
            ) : dialog === "Paste resume" ? (
              <>
                <p>
                  Paste text with headings like Experience, Education and
                  Skills. No file upload is required.
                </p>
                <label>
                  Resume text
                  <textarea
                    value={text}
                    rows={10}
                    onChange={(e) => Q(e.target.value)}
                  />
                </label>
                <p>
                  Check names, dates and sections after import. Complex layouts
                  may need manual adjustments.
                </p>
                <button
                  disabled={!text.trim()}
                  className="primary"
                  onClick={() =>
                    run("Parsing…", async () => {
                      replace(parse(text));
                      Q("");
                    })
                  }
                >
                  Import into profile
                </button>
              </>
            ) : dialog === "Resume preview" ? (
              <div className="mat">{preview}</div>
            ) : dialog === "Website preview" ? (
              <iframe
                title="Expanded portfolio"
                sandbox="allow-scripts allow-popups"
                srcDoc={site(shared, web, true, settings)}
              />
            ) : (
              <>
                <p>
                  Your ZIP includes the displayed profile, selected sections and
                  contact links. Review the site before sharing. Extract the
                  folder and open index.html.
                </p>
                <button className="primary" onClick={() => file("website")}>
                  Download ZIP
                </button>
              </>
            )}
          </div>
        </div>
      )}
      {(busy || message) && (
        <div className="toast" role="status">
          {busy || message}
        </div>
      )}
    </>
  );
}

function Mode() {
  const [dark, set] = useState(false);
  useEffect(() => {
    set(document.documentElement.classList.contains("night"));
  }, []);
  return (
    <button
      className="square themeSwitch"
      aria-label={dark ? "Light mode" : "Dark mode"}
      title={dark ? "Light mode" : "Dark mode"}
      onClick={() => {
        set(!dark);
        document.documentElement.classList.toggle("night", !dark);
        try {
          localStorage.setItem("cv-theme", dark ? "day" : "night");
        } catch {}
      }}
    >
      {dark ? "☀" : "☾"}
    </button>
  );
}
