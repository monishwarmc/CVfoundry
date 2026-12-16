import { editorial, arrange, contrast } from "./print";
import { design, Design } from "./model";
import {
  blank,
  build,
  fields,
  sections,
  Profile,
  Item,
  lines,
  combine,
  themes,
  populated,
} from "./model";
export function save(blob: Blob, name: string) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
}
export function storage(value?: unknown) {
  return new Promise<any>((ok, bad) => {
    const req = indexedDB.open("folioform-v1", 1);
    req.onupgradeneeded = () => req.result.createObjectStore("draft");
    req.onerror = () => bad(req.error);
    req.onsuccess = () => {
      const db = req.result,
        tx = db.transaction(
          "draft",
          value === undefined ? "readonly" : "readwrite",
        ),
        s = tx.objectStore("draft");
      const r =
        value === undefined
          ? s.get("current")
          : value === null
            ? s.delete("current")
            : s.put(value, "current");
      tx.oncomplete = () => {
        ok(r.result);
        db.close();
      };
      tx.onabort = () => bad(tx.error);
    };
  });
}
export function validate(x: any) {
  const p = blank();
  if (!x?.info || !x?.rows) throw Error("Choose a CVfoundry backup.");
  const clean = (obj: any, keys: string[]) =>
    build(
      keys,
      keys.map((k) => (typeof obj?.[k] === "string" ? obj[k] : "")),
    );
  p.info = clean(x.info, fields);
  if (/^data:image\/(png|jpeg|webp);base64,/.test(x.info.Photo))
    p.info.Photo = x.info.Photo;
  for (const k in sections)
    if (Array.isArray(x.rows[k]))
      p.rows[k] = x.rows[k].map((a: any) => clean(a, sections[k]));
  return p;
}
export function parse(text: string) {
  const p = blank(),
    l = text
      .split(/\r?\n/)
      .map((t) => t.trim())
      .filter(Boolean);
  if (!l.length) throw Error("No readable text. Try a clearer file.");
  const data: Record<string, string[]> = { top: [] };
  let k = "top";
  for (const t of l) {
    const key = t
      .replace(/:$/, "")
      .replace(
        /^(professional|technical|work|relevant|selected|core|key|personal|career|employment) /i,
        "",
      );
    const section =
      Object.keys(sections).find(
        (s) => s.toLowerCase() === key.toLowerCase(),
      ) ||
      (/^(summary|profile|about me|objective)$/i.test(key)
        ? "Summary"
        : /^(history|employment)$/i.test(key)
          ? "Experience"
          : /^(achievements|honors)$/i.test(key)
            ? "Awards"
            : "");
    if (section) {
      k = section;
      data[k] ??= [];
    } else data[k].push(t);
  }
  const find = (r: RegExp) => text.match(r)?.[0] || "";
  const contact = data.top.filter(
    (x) => !/@|\d{5}|https?:|linkedin|github/i.test(x),
  );
  p.info = build(fields, [
    contact[0],
    contact[1],
    find(/[\w.+-]+@[\w.-]+\.\w+/),
    find(/\+?\d[\d ().-]{8,}\d/),
    "",
    find(/https?:\/\/(?![^\s]*(?:linkedin|github))[^\s]+/i),
    find(/(?:https?:\/\/)?(?:www\.)?linkedin\.com\/in\/[\w-]+/i),
    find(/(?:https?:\/\/)?github\.com\/[\w-]+/i),
    data.Summary?.join(" ") || contact.slice(2).join(" "),
  ]);
  const header =
    data.top
      .find((x) => x.includes("@") && x.includes("|"))
      ?.split("|")
      .map((x) => x.trim()) || [];
  for (const token of header) {
    if (!token.includes("@") && !/github|linkedin|\d{5}|^\+/.test(token)) {
      if (token.includes(".") && !token.includes(" ")) p.info.Website = token;
      else if (!/\d/.test(token)) p.info.Location = token;
    }
  }
  for (const key in sections) {
    const ls = data[key];
    if (!ls?.length) continue;
    if (["Skills", "Languages"].includes(key)) {
      p.rows[key] = ls.map((t) =>
        build(
          sections[key],
          t.includes(":") ? t.split(/:\s*/) : key === "Skills" ? ["", t] : [t],
        ),
      );
      continue;
    }
    const chunks: string[][] = [];
    if (
      key === "Projects" &&
      ls.length >= 3 &&
      ls.length % 3 === 0 &&
      !ls.some((t) => t.startsWith("•"))
    ) {
      p.rows[key] = [];
      for (let j = 0; j < ls.length; j += 3) {
        const tech = ls[j + 1].split(" · ");
        p.rows[key].push({
          Project: ls[j],
          Technologies: tech.filter((x) => !x.startsWith("http")).join(", "),
          URL: tech.find((x) => x.startsWith("http")) || "",
          Description: ls[j + 2],
        });
      }
      continue;
    }
    for (const t of ls) {
      if (
        !chunks.length ||
        (!/^[-•]/.test(t) && t.includes(" · ") && !/\d{4}/.test(t))
      )
        chunks.push([]);
      chunks.at(-1)!.push(t);
    }
    p.rows[key] = chunks.map((chunk) => {
      const first = chunk.shift()!,
        parts = first.split(" · "),
        r = build(sections[key], parts);
      if (key === "Experience" || key === "Education") {
        const dates = chunk[0]?.match(
          /((?:\w+ )?\d{4})\s*[-–—]\s*((?:\w+ )?\d{4}|present|current)/i,
        );
        if (dates) {
          r.From = dates[1];
          r.To = dates[2];
          if (chunk[0].includes(" · ")) r.Location = chunk[0].split(" · ")[0];
          chunk.shift();
        }
      }
      const rest = chunk.join("\n").replace(/^•\s*/gm, "");
      if (rest)
        r[sections[key].at(-1) !== "URL" ? sections[key].at(-1)! : "Issuer"] =
          combine([r.Issuer, rest], "\n");
      return r;
    });
  }
  return p;
}
export const accents = [
  "#20222b",
  "#284e9c",
  "#354144",
  "#794635",
  "#11695e",
  "#473883",
  "#b02c43",
  "#155bb3",
  "#4b5037",
  "#33374e",
  "#7b3489",
  "#b2532c",
  "#153e4a",
  "#a23225",
  "#254b38",
  "#1847b5",
  "#512e79",
  "#232228",
  "#116860",
  "#9f4626",
  "#293b64",
  "#6b4232",
  "#57368d",
  "#94214b",
];
export function blocks(p: Profile, keys: string[]) {
  const i = p.info,
    arr: { type: string; s: string }[] = [];
  function put(type: string, s: string) {
    if (s?.trim()) arr.push({ type, s });
  }
  put("name", i[fields[0]]);
  put("role", i.Headline);
  put(
    "contact",
    combine(
      fields.slice(2, 8).map((f) => i[f]),
      "  |  ",
    ),
  );
  if (i[fields[8]]) {
    put("section", "Summary");
    put("body", i[fields[8]]);
  }
  for (const k of keys) {
    const rows = p.rows[k].filter(populated);
    if (!rows.length) continue;
    put("section", k);
    for (const r of rows) {
      const [a, b, c] = lines(k, r);
      put("title", a);
      put("date", b);
      c?.split("\n").forEach((x) =>
        put("body", (k === "Experience" ? "• " : "") + x),
      );
    }
  }
  return arr;
}
async function portrait(src: string, round: boolean) {
  const im = new Image();
  im.src = src;
  await im.decode();
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 440;
  const ctx = canvas.getContext("2d")!;
  if (round) {
    ctx.beginPath();
    ctx.arc(220, 220, 220, 0, 2 * Math.PI);
    ctx.clip();
  }
  ctx.drawImage(im, 0, 0, 440, 440);
  return canvas.toDataURL("image/png");
}
async function script(src: string) {
  return new Promise((ok, no) => {
    const el = document.createElement("script");
    el.src = src;
    el.onload = ok;
    el.onerror = () => no(Error("Unable to load export library"));
    document.head.append(el);
  });
}
export async function exportFile(
  p: Profile,
  keys: string[],
  theme: number,
  kind: string,
  size: number,
  letter: boolean,
  color: string,
  settings: Design = design,
) {
  const name =
    (p.info[fields[0]] || "Resume").replace(/[^a-z0-9-]+/gi, "-") +
    "-" +
    themes[theme];
  const img =
    settings.resumePhoto && p.info.Photo
      ? await portrait(p.info.Photo, settings.round)
      : "";
  const content = blocks(p, keys);
  const arr = content.map(({ type, s }) => {
    const header = ["name", "role", "contact"].includes(type),
      section = type === "section";
    return {
      characterSpacing: section && theme !== 2 ? 0.75 : 0,
      decoration: section && [0, 5].includes(theme) ? "underline" : undefined,
      text: section
        ? (theme === 9
            ? "// "
            : theme === 10
              ? "◆ "
              : theme === 8
                ? "— "
                : "") + ([2, 8, 10].includes(theme) ? s : s.toUpperCase())
        : type === "name" && theme === 7
          ? s.toUpperCase()
          : s,
      background: section && theme === 6 ? color : undefined,
      italics: theme === 11 && (type === "role" || type === "section"),
      fontSize:
        size +
        (type === "name"
          ? 13
          : type === "role"
            ? 3
            : ["date", "contact"].includes(type)
              ? -1
              : 0),
      bold: ["name", "title", "section"].includes(type),
      color:
        section && theme === 6
          ? "#ffffff"
          : section || type === "name"
            ? color
            : "#252638",
      alignment:
        header && [0, 3, 8, 10].includes(theme)
          ? "center"
          : header && theme === 11
            ? "right"
            : "left",
      margin: [0, section ? 8 : type === "title" ? 4 : 1, 0, 1],
      lineHeight: settings.spacing * (theme === 4 ? 0.92 : 0.96),
    };
  });
  if (kind === "PDF") {
    if (!(window as any).pdfMake?.vfs) {
      await script("/pdfmake.min.js");
      await script("/vfs_fonts.js");
    }
    const pdf = (window as any).pdfMake.createPdf(
      theme >= 12
        ? editorial(content, theme, img, size, letter, color, settings)
        : {
            content: [
              ...(img
                ? [
                    {
                      image: img,
                      width: settings.photoSize,
                      alignment: arr[0].alignment,
                      margin: [0, 0, 0, 4],
                    },
                  ]
                : []),
              ...arr.flatMap((line, i) => {
                const block = content[i];
                return block.type === "section" &&
                  [1, 3, 4, 7, 11].includes(theme)
                  ? [
                      line,
                      {
                        canvas: [
                          {
                            type: "line",
                            x1: 0,
                            x2: letter ? 536 : 519,
                            y1: 1,
                            y2: 1,
                            lineWidth: theme === 3 ? 1.6 : 0.65,
                            lineColor: color,
                          },
                        ],
                        margin: [0, 0, 0, 3],
                      },
                    ]
                  : [line];
              }),
            ],
            pageSize: letter ? "LETTER" : "A4",
            pageMargins: [38, 34, 38, 34],
          },
    );
    const blob = await new Promise<Blob>((r) => pdf.getBlob(r));
    save(blob, name + ".pdf");
  } else {
    const { Document, Packer, Paragraph, TextRun, ImageRun } =
      await import("docx");
    const { Table, TableCell, TableRow, WidthType, BorderStyle } =
      await import("docx");
    const contentWord = () => {
      const badge = img
        ? [
            new Paragraph({
              alignment: "center",
              children: [
                new ImageRun({
                  type: "png",
                  data: Uint8Array.from(atob(img.split(",")[1]), (q) =>
                    q.charCodeAt(0),
                  ),
                  transformation: {
                    width: Math.round((settings.photoSize * 4) / 3),
                    height: Math.round((settings.photoSize * 4) / 3),
                  },
                }),
              ],
            }),
          ]
        : [];
      const line = (s: string, mode: string, col: string, center = false) =>
        new Paragraph({
          alignment: center ? "center" : "left",
          keepNext: mode === "section" || mode === "name",
          spacing: {
            before: mode === "section" ? 200 : 80,
            after: 40,
            line: Math.round(240 * settings.spacing),
          },
          children: [
            new TextRun({
              text: mode === "section" ? s.toUpperCase() : s,
              bold: ["name", "title", "section"].includes(mode),
              color: col.slice(1),
              font: [14, 17].includes(theme) ? "Georgia" : "Calibri",
              italics: theme === 14 && ["name", "section"].includes(mode),
              size:
                mode === "name"
                  ? 49
                  : mode === "role"
                    ? 26
                    : mode === "date" || mode === "contact"
                      ? 18
                      : size * 2,
            }),
          ],
        });
      const info = arrange(content, theme);
      const opposite = contrast(color),
        ink = "#222733";
      const none = { style: BorderStyle.NONE, size: 0, color: "FFFFFF" };
      const table = (
        cells: { items: any[]; fill: string; percent: number }[],
      ) =>
        new Table({
          width: { size: 100, type: WidthType.PERCENTAGE },
          borders: {
            top: none,
            right: none,
            bottom: none,
            left: none,
            insideVertical: none,
            insideHorizontal: none,
          },
          rows: [
            new TableRow({
              children: cells.map(
                (cell) =>
                  new TableCell({
                    width: { size: cell.percent, type: WidthType.PERCENTAGE },
                    shading: { fill: cell.fill.slice(1) },
                    margins: { top: 150, bottom: 150, left: 170, right: 170 },
                    children: cell.items,
                  }),
              ),
            }),
          ],
        });
      const lines = (a: typeof info.side, fg: string, accent: string) =>
        a.map((q) => line(q.s, q.type, q.type === "section" ? accent : fg));
      const head = (col: string) => [
        line(info.name, "name", col, [17, 21].includes(theme)),
        line(info.role, "role", col, [17, 21].includes(theme)),
      ];
      const mono = (col: string) =>
        badge.length ? badge : [line(info.initials, "name", col, true)];
      const result: (
        InstanceType<typeof Table> | InstanceType<typeof Paragraph>
      )[] = [];
      if (theme === 16 || theme === 13 || theme === 23) {
        const cells = [
          { items: mono(opposite), fill: color, percent: 26 },
          {
            items: [
              ...head(opposite),
              ...(theme === 13 || theme === 23
                ? [line(info.contact, "contact", opposite)]
                : []),
            ],
            fill: color,
            percent: 74,
          },
        ];
        result.push(
          table(theme === 16 || theme === 23 ? cells.reverse() : cells),
        );
      }
      if (info.split) {
        const fg = theme === 12 ? opposite : ink;
        const cells = [
          {
            items: [
              ...(theme === 16 ? [] : mono(fg)),
              ...info.contact
                .split(/\s*\|\s*/)
                .map((s) => line(s, "contact", fg)),
              ...lines(info.side, fg, theme === 12 ? fg : color),
            ],
            fill:
              theme === 12
                ? color
                : theme === 14
                  ? "#dfe9dd"
                  : theme === 18
                    ? "#dcf4ee"
                    : theme === 20
                      ? "#dee6f6"
                      : "#f1edfc",
            percent: 34,
          },
          {
            items: [
              ...(theme === 16 ? [] : head(color)),
              ...lines(info.body, ink, color),
            ],
            fill: "#ffffff",
            percent: 66,
          },
        ];
        result.push(
          table([12, 18, 22].includes(theme) ? cells : cells.reverse()),
        );
      } else {
        if (theme === 15)
          result.push(
            table([
              { items: mono(opposite), fill: color, percent: 25 },
              {
                items: [...head(ink), line(info.contact, "contact", ink)],
                fill: "#ffefcd",
                percent: 75,
              },
            ]),
          );
        if (theme === 19)
          result.push(
            table([
              {
                items: [...head(color), line(info.contact, "contact", ink)],
                fill: "#f6eee6",
                percent: 76,
              },
              { items: mono(color), fill: "#eee2d7", percent: 24 },
            ]),
          );
        if (theme === 17 || theme === 21)
          result.push(
            ...mono(color),
            ...head(color),
            line(info.contact, "contact", ink, true),
          );
        result.push(...lines(info.body, ink, color));
      }
      return result;
    };
    const doc = new Document({
      sections: [
        {
          properties: {
            page: {
              size: {
                width: letter ? 12240 : 11906,
                height: letter ? 15840 : 16838,
              },
              margin: { top: 720, left: 800, right: 800, bottom: 720 },
            },
          },
          children:
            theme >= 12
              ? contentWord()
              : [
                  ...(img
                    ? [
                        new Paragraph({
                          alignment: arr[0].alignment as
                            "left" | "right" | "center",
                          children: [
                            new ImageRun({
                              type: "png",
                              data: Uint8Array.from(
                                atob(img.split(",")[1]),
                                (c) => c.charCodeAt(0),
                              ),
                              transformation: {
                                width: (settings.photoSize * 4) / 3,
                                height: (settings.photoSize * 4) / 3,
                              },
                            }),
                          ],
                        }),
                      ]
                    : []),
                  ...arr.map(
                    (x) =>
                      new Paragraph({
                        alignment: x.alignment as "left" | "center" | "right",
                        shading: x.background
                          ? { fill: color.slice(1) }
                          : undefined,
                        spacing: {
                          line: Math.round(x.lineHeight * 240),
                          before: x.margin[1] * 20,
                          after: 40,
                        },
                        children: [
                          new TextRun({
                            text: x.text,
                            bold: x.bold,
                            italics: x.italics,
                            color: x.color.slice(1),
                            font: [0, 5].includes(theme)
                              ? "Georgia"
                              : "Calibri",
                            size: x.fontSize * 2,
                          }),
                        ],
                      }),
                  ),
                ],
        },
      ],
    });
    save(await Packer.toBlob(doc), name + ".docx");
  }
}
