import type { Design } from "./model";
type Line = { s: string; type: string };
export function arrange(data: Line[], theme: number) {
  let group = "";
  const side: Line[] = [],
    body: Line[] = [];
  const split = [12, 14, 16, 18, 20, 22].includes(theme);
  for (const r of data) {
    if (r.type === "section") group = r.s;
    if (!group) continue;
    if (
      split &&
      ["Skills", "Languages", "Certifications", "Education"].includes(group)
    )
      side.push(r);
    else body.push(r);
  }
  const field = (key: string) => data.find((x) => x.type === key)?.s || "";
  const name = field("name");
  return {
    name,
    role: field("role"),
    contact: field("contact"),
    initials: name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((n) => n[0])
      .join("")
      .toUpperCase(),
    body,
    side,
    split,
  };
}
export function contrast(hex: string) {
  const rgb = [1, 3, 5]
    .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.04 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return rgb[0] * 0.2126 + rgb[1] * 0.7152 + rgb[2] * 0.0722 > 0.25
    ? "#141820"
    : "#ffffff";
}
export function editorial(
  data: Line[],
  t: number,
  img: string,
  size: number,
  letter: boolean,
  c: string,
  d: Design,
) {
  const { name, role, contact, initials, body, side, split } = arrange(data, t);
  const page = letter ? 612 : 595.28,
    w = page - 68,
    ink = "#222732",
    white = contrast(c),
    plain = "#ffffff";
  const photoSize = d.photoSize;
  const right = t === 14 || t === 16 || t === 20,
    bar = t === 13 || t === 16 || t === 23;
  const sideColor =
    t === 12
      ? c
      : t === 14
        ? "#dfe9dd"
        : t === 18
          ? "#dcf4ee"
          : t === 20
            ? "#dee6f6"
            : "#f1edfc";
  const block = (
    x: number,
    y: number,
    w: number,
    h: number,
    color: string,
  ) => ({ type: "rect", x, y, w, h, color });
  const circle = (x: number, y: number, r: number, color: string) => ({
    type: "ellipse",
    x,
    y,
    r1: r,
    r2: r,
    color,
  });
  const background = (p: number, pageSize: { height: number }) => {
    const h = pageSize.height;
    const canvas: any[] = [];
    if (split)
      canvas.push(
        block(right ? page * 0.665 : 0, 0, page * 0.335, h, sideColor),
      );
    if (t === 14) canvas.push(block(0, 0, 7, h, c));
    if (t === 17)
      canvas.push(
        block(34, 21, w, 3, c),
        block(34, 27, w, 1, c),
        block(34, h - 23, w, 1, c),
      );
    if (t === 15)
      canvas.push(block(0, 0, 17, h, c), block(17, 0, 8, h, "#f4b747"));
    if (t === 18)
      canvas.push(block(0, 0, page, 9, c), block(0, h - 8, page, 8, c));
    if (t === 19)
      canvas.push(
        block(12, 12, 3, h - 24, c),
        block(12, 12, page * 0.48, 3, c),
        block(34, 30, w, photoSize + 33, "#f6eee6"),
      );
    if (t === 20)
      canvas.push(
        block(page * 0.665 - 3, 0, 3, h, c),
        block(0, 0, page * 0.665, 12, c),
      );
    if (t === 21)
      canvas.push(
        block(0, 0, page, h, "#fffbef"),
        {
          type: "rect",
          x: 16,
          y: 16,
          w: page - 32,
          h: h - 32,
          lineColor: c,
          lineWidth: 1,
        },
        {
          type: "rect",
          x: 20,
          y: 20,
          w: page - 40,
          h: h - 40,
          lineColor: c,
          lineWidth: 0.45,
        },
      );
    if (t === 22)
      canvas.push(
        block(page * 0.335, 0, 2, h, c),
        block(0, 0, page * 0.335, 18, c),
      );
    if (t === 23)
      canvas.push(block(0, 0, page, 18, c), block(0, h - 14, page, 14, c));
    if (p === 1) {
      if (t === 12) canvas.push(block(page * 0.335, 32, 5, 74, c));
      if (t === 15)
        canvas.push(
          circle(page - 52, 48, 31, "#fac657"),
          block(page - 102, 47, 39, 39, c),
        );
      if (t === 14)
        canvas.push(
          circle(page * 0.835, 107, 81, "#b7ceba"),
          block(page * 0.835 - 81, 107, 162, 56, "#b7ceba"),
        );
    }
    return { canvas };
  };
  const badge = img
    ? { image: img, width: photoSize, alignment: "center" }
    : {
        stack: [
          {
            text: initials,
            fontSize: photoSize * 0.48,
            bold: true,
            alignment: "center",
            color: t === 12 || bar ? white : c,
            margin: [0, photoSize * 0.1, 0, photoSize * 0.18],
          },
        ],
      };
  const line = (width: number, color: string, weight = 1) => ({
    canvas: [
      {
        type: "line",
        x1: 0,
        x2: width,
        y1: 0,
        y2: 0,
        lineColor: color,
        lineWidth: weight,
      },
    ],
    margin: [0, 3, 0, 2],
  });
  const title = (col: string, align = "left") => ({
    stack: [
      {
        text: t === 15 || t === 17 ? name.toUpperCase() : name,
        color: col,
        bold: t !== 14,
        italics: t === 14,
        fontSize: name.length > 30 ? 21 : t === 17 ? 32 : 28,
        alignment: align,
      },
      {
        text: role,
        fontSize: 13,
        characterSpacing: 1,
        margin: [0, 5, 0, 6],
        color: col,
        alignment: align,
      },
    ],
  });
  const contactLine = (col: string, narrow = false) => ({
    text: (narrow ? contact.split(/\s*\|\s*/).join("\n") : contact).replace(
      /([@./])/g,
      "$1\u200b",
    ),
    fontSize: Math.max(8, size - 2),
    lineHeight: 1.4,
    color: col,
    margin: [0, 3, 0, 2],
    alignment: [17, 21].includes(t) ? "center" : "left",
  });
  const parts = (items: Line[], rail: boolean) => {
    const col = rail && t === 12 ? white : ink,
      accent = rail && t === 12 ? white : c;
    const result: any[] = [];
    let count = 0;
    for (const r of items) {
      const heading = r.type === "section",
        title = r.type === "title",
        small = r.type === "date";
      if (heading) count++;
      const text = heading
        ? ([15, 20, 22].includes(t)
            ? String(count).padStart(2, "0") + "   /   "
            : "") + (t === 14 ? r.s : r.s.toUpperCase())
        : r.s;
      const entry = {
        text: text.replace(/(\S{28})/g, "$1\u200b"),
        bold: heading || title,
        italics: heading && t === 14,
        fontSize: Math.max(
          8,
          size + (heading ? 1 : small ? -1.5 : 0) - (rail ? 1 : 0),
        ),
        lineHeight: d.spacing * (split ? 1 : t === 17 ? 0.92 : 0.95),
        color: heading ? accent : col,
        characterSpacing: heading ? 1.15 : 0,
        margin: [
          0,
          heading ? (t === 17 ? 6 : 9) : title ? 4 : 1,
          0,
          heading ? (t === 17 ? 0 : 2) : 1,
        ],
      };
      result.push(entry);
      if (heading && [12, 13, 17, 18, 21, 23].includes(t))
        result.push(
          line(rail ? 124 : split ? 306 : w, accent, t === 17 ? 1.5 : 0.6),
        );
    }
    return result;
  };
  const content: any[] = [];
  if (split) {
    const rail = {
      width: page * 0.335 - 59,
      stack: [
        { ...badge, margin: [0, t === 14 ? 25 : 1, 0, t === 14 ? 53 : 14] },
        contactLine(t === 12 ? white : ink, true),
        ...parts(side, true),
      ],
    };
    const main = {
      width: "*",
      stack: [title(c), line(226, c, 2.2), ...parts(body, false)],
    };
    if (t === 16) {
      rail.stack.splice(0, 1);
      main.stack.splice(0, 2);
      content.push({
        table: {
          widths: ["*", photoSize + 6],
          body: [
            [
              { ...title(white), fillColor: c, margin: [15, 14, 0, 5] },
              { ...badge, fillColor: c, margin: [0, 7, 0, 7] },
            ],
          ],
        },
        layout: "noBorders",
        margin: [0, 0, 0, 16],
      });
    }
    content.push({
      columns: right ? [main, rail] : [rail, main],
      columnGap: 49,
    });
  } else {
    const textCol = bar ? white : t === 15 ? ink : c;
    const a = {
      ...badge,
      width: photoSize + 6,
      margin: [2, 8, 2, 8],
      fillColor: bar ? c : undefined,
    };
    const b = {
      stack: [
        title(textCol, [17, 21].includes(t) ? "center" : "left"),
        contactLine(textCol),
      ],
      fillColor: bar ? c : undefined,
      margin: [10, t === 17 ? 2 : 10, t === 15 ? 75 : 10, t === 17 ? 2 : 10],
    };
    if ([17, 21].includes(t))
      content.push({ stack: [badge, b, line(w, c, 2)], margin: [0, 0, 0, 3] });
    else
      content.push({
        table: {
          widths: [19, 23].includes(t)
            ? ["*", photoSize + 12]
            : [photoSize + 12, "*"],
          body: [[19, 23].includes(t) ? [b, a] : [a, b]],
        },
        layout: "noBorders",
      });
    content.push(...parts(body, false));
  }
  return {
    background,
    content,
    pageSize: letter ? "LETTER" : "A4",
    pageMargins: [34, 36, 34, 34],
  };
}
