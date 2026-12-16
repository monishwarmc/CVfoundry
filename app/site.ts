import { art, interactive } from "./art";
import { effects, reveal } from "./effects";
import { roomCss, roomMarkup } from "./world";
import {
  Profile,
  fields,
  combine,
  lines,
  Item,
  populated,
  sites,
} from "./model";
import { save } from "./io";
export const esc = (v = "") =>
  v
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
function link(url: string, label: string) {
  if (!url) return "";
  try {
    const u = new URL(/^https?:/i.test(url) ? url : "https://" + url);
    if (!u.hostname.includes(".") || u.username || u.password) return "";
    return (
      '<a target="_blank" rel="noreferrer" href="' +
      esc(u.href) +
      '">' +
      esc(label) +
      "</a>"
    );
  } catch {
    return "";
  }
}
import { design, Design, spatial } from "./model";
const skins: Record<number, string> = {
  10: `body{background:#f3f1fa;color:#171435;--a:#5d34b3}header{background:#dcd2ff;border-radius:32px;padding:6%;margin:20px 0 40px;overflow:hidden}h1{font-size:clamp(36px,8vw,93px)}article{background:#fff;border:1px solid #ded9ef}article:nth-child(3n+1){background:#cff1df}article:nth-child(3n+2){background:#fff1d0}section{border:0;padding:25px 0}`,
  11: `body{background:#faf6ec;color:#271f1a;font-family:Georgia;--a:#973927}nav{border-block:3px double currentColor;margin-top:22px}header{padding:5vw 0}h1{font-size:clamp(46px,10vw,138px);font-style:italic}header p{font-size:23px}section{display:grid;grid-template-columns:1fr 2fr;border-top:2px solid;gap:24px}main{display:block}article{background:none;padding:20px 0;border-top:1px solid #999;border-radius:0}h2{font-style:italic} @media(max-width:700px){section{display:block}}`,
  12: `body{background-color:#093a76;color:#fff;background-image:linear-gradient(#ffffff0d 1px,transparent 1px),linear-gradient(90deg,#ffffff0d 1px,transparent 1px);background-size:28px 28px;--a:#a6f5ff;font-family:monospace}header{border:1px dashed;padding:5%;margin:20px 0 48px}article{border:1px solid #ffffff7d;border-radius:0;background:#07356e}h2{font-size:24px;text-transform:uppercase;letter-spacing:.12em}h3{font-size:19px}`,
  13: `body{background:#2c173b;color:#fff5ea;--a:#ffceab}header{background:radial-gradient(circle at 85% 10%,#f6a947 1%,transparent 35%),linear-gradient(140deg,#46265b,#84264c 55%,#ec6d38);border-radius:120px 16px;padding:8%;margin-bottom:40px}header p{max-width:560px}article{border:1px solid #ffb7ad47;border-radius:34px;background:#472647}h2{color:var(--a)}`,
  14: `body{background:#111;color:#f0f1e9;--a:#c5ff42}h1{font-size:clamp(50px,11vw,132px);text-transform:uppercase;letter-spacing:-.06em;font-weight:900}header small{background:var(--a);color:#111;padding:9px}article{border-radius:0;background:none;border-left:2px solid var(--a)}h2{text-transform:uppercase}main{grid-template-columns:1fr}section{padding:28px 0}article:hover{background:#ffffff12}`,
  15: `body{background:#f3f5ee;color:#203e35;--a:#37604b;font-family:Georgia}header{text-align:center;background:radial-gradient(ellipse at 0 85%,#cbd897 0 20%,transparent 20.2%),radial-gradient(ellipse at 100% 0%,#b7d4bc 0 27%,transparent 27.2%),#e4eadf;padding:8%;border-radius:50% 50% 5px 5px;overflow:hidden}header img{float:none;margin:0}header p{margin:auto}aside{justify-content:center}article{border-radius:30px 0 30px 0;background:#dee9df}h2{font-weight:400;font-size:41px}`,
};
function styles(n: number, d: Design) {
  const face = (
    { Serif: "Georgia", Sans: "Arial", Mono: "monospace" } as Record<
      string,
      string
    >
  )[d.font];
  return (
    (skins[n] || "") +
    `
 header{display:flow-root}header img{width:${Math.min(36, d.photoSize / 3)}%;border-radius:${d.round ? "50%" : "12%"}}
 body{${face ? "font-family:" + face + "!important;" : ""}${/^#[a-f0-9]{6}$/i.test(d.websiteAccent) ? "--a:" + d.websiteAccent + ";" : ""}}
 ${d.layout === "List" ? "section main{display:block}article{margin:14px 0}" : d.layout === "Grid" ? "section main{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,260px),1fr))}" : ""}
 #stage a{font-size:11px;line-height:14px}#stage+button,button{margin:10px 6px 4px 0;font:14px Arial}nav a,aside a{overflow-wrap:anywhere}header small{line-height:1.9}
 @media(max-width:560px){header img{width:90px;float:none;margin:0 0 12px;display:block}header{border-radius:15px}#stage{height:375px}h1{font-size:clamp(34px,10vw,53px)}}
 `
  );
}
export function site(
  p: Profile,
  n: number,
  preview = true,
  d: Design = design,
) {
  const i = p.info,
    name = esc(i["Full name"] || "Your name"),
    dark = [1, 4, 7, 9].includes(n),
    base = n === 6 || n === 8 ? 5 : n === 7 || n === 9 ? 4 : n > 9 ? 0 : n;
  const keys = (
    n === 3
      ? ["Experience", "Education", "Projects", "Skills"]
      : ["Projects", "Experience", "Skills", "Education"]
  )
    .concat(["Certifications", "Awards", "Languages", "Additional"])
    .filter((k) => p.rows[k].some(populated));
  if (d.sectionOrder.length)
    keys.sort((a, b) => d.sectionOrder.indexOf(a) - d.sectionOrder.indexOf(b));
  const nav = keys
    .slice(0, 3)
    .map((k) => '<a href="#' + k + '">' + k + "</a>")
    .join("");
  const cards = keys
    .map(
      (k) =>
        '<section id="' +
        k +
        '"><h2>' +
        k +
        "</h2><main>" +
        p.rows[k]
          .filter(populated)
          .map((r: Item, j) => {
            const [a, b, c] = lines(k, { ...r, URL: "" });
            return (
              "<article><small>" +
              String(j + 1).padStart(2, "0") +
              "</small><h3>" +
              esc(a) +
              "</h3><b>" +
              esc(b) +
              "</b><p>" +
              esc(c) +
              "</p>" +
              link(r.URL, "Visit ↗") +
              "</article>"
            );
          })
          .join("") +
        "</main></section>",
    )
    .join("");
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${name} — Portfolio</title><style>
 *{box-sizing:border-box}html{scroll-behavior:smooth}body{margin:auto;width:88%;max-width:1160px;background:${["#faf9f6", "#101722", "#ffeada", "#f6f9fd", "#151732", "#f8efe2"][base]};color:${dark ? "#fafafa" : "#17253b"};font:16px/1.6 ${["Arial", "monospace", "Georgia", "Arial", "Arial", "Arial"][base]};--a:${["#394d46", "#56f2b6", "#c53015", "#1d51aa", "#b6a9ff", "#875337"][base]};overflow-wrap:anywhere}
 nav,footer,aside{display:flex;align-items:center;gap:22px;flex-wrap:wrap;padding:25px 0}nav{font-size:14px}strong{margin-right:auto;font-size:18px}a,small,b{color:var(--a)}a{text-underline-offset:5px}header{padding:8vw 0 6vw}h1{font-size:clamp(42px,8vw,109px);letter-spacing:-.055em;line-height:1.04;margin:12px 0 25px}h2{font-size:32px;margin-top:0}h3{font-size:22px;line-height:1.24;margin:10px 0}p{max-width:680px;white-space:pre-line}header p{font-size:19px}img{width:21%;aspect-ratio:1;object-fit:cover;border-radius:50%;float:right;margin-left:25px}section{padding:45px 0;border-top:1px solid #9996}main{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:18px}article{padding:24px;background:#9991;border-radius:16px}small{font:600 15px monospace;letter-spacing:.04em}aside{padding:5px 0}
 ${n === 1 ? 'h1:before{content:"> ";color:var(--a)}article{border:1px solid #56f2b643;border-radius:3px}h2:before{content:"// ";color:var(--a)}' : n === 2 ? "header{text-align:center}header p,aside{margin:auto;justify-content:center}h1{font-style:italic;color:var(--a)}article:nth-child(odd){background:#fbc4a2}article:nth-child(even){background:#e3cbff}article{padding:44px}" : n === 3 ? "header{border-left:6px solid var(--a);padding:40px;background:white;margin-bottom:50px}h1{font: bold clamp(40px,7vw,90px) Georgia}main{display:block}article{background:white;border-radius:0;margin:8px 0}" : n === 0 ? "h1{font-family:Georgia;font-weight:400}article{border-radius:0;border-top:2px solid var(--a)}" : ""}
 #stage{position:relative;border-radius:22px;overflow:hidden;height:min(58vh,530px);background:#9992}canvas{width:100%;height:100%;display:block;touch-action:pan-y}#stage a{position:absolute;transform:translate(-50%,-50%);padding:6px 10px;border-radius:30px;font:600 12px Arial;color:#212137;background:white;text-decoration:none;box-shadow:0 4px 12px #0002}button{font:inherit;color:inherit;border:1px solid #999;background:none;border-radius:50px;padding:6px 16px;cursor:pointer}
 @media(max-width:570px){nav{gap:12px}nav strong{width:100%}header{padding:50px 0}aside{gap:12px}}@media(prefers-reduced-motion:reduce){html{scroll-behavior:auto}}
 ${styles(n, d)}
 #stage{background-image:url("${preview ? "/shots/" + n + ".jpg" : "./cover.jpg"}");background-size:contain;background-position:center;background-repeat:no-repeat}
 ${spatial(n) ? roomCss : effects(n, d)}${art(n, d)}</style>${spatial(n) ? '<script>document.documentElement.className="loading";window.addEventListener("load",()=>{if(document.documentElement.classList.contains("loading")){document.documentElement.classList.remove("loading");document.getElementById("view").hidden=true}})</script>' : ""}</head><body><nav><strong>${name}</strong>${nav}<a href="#contact">Contact</a></nav>
 ${spatial(n) ? roomMarkup(n, d.font, d.websiteAccent, d.round, d.photoSize, d) : ""}
 <header id="About">${d.webPhoto && i.Photo ? '<img alt="" src="' + esc(i.Photo) + '">' : ""}<small>${esc(d.tagline || i.Headline)}</small><h1>${name}</h1><p>${esc(i[fields[8]])}</p><aside>${["Website", "GitHub", "LinkedIn"].map((f) => link(i[f], f + " ↗")).join("")}</aside></header>${cards}
 <footer id="contact"><strong>${esc(d.contact || "Get in touch")}</strong>${d.email && i["Email address"] ? '<a href="mailto:' + encodeURIComponent(i["Email address"]) + '">' + esc(i["Email address"]) + "</a>" : ""}${esc(combine([i["Phone number"], d.city ? i.Location : ""]))}</footer>
 ${spatial(n) ? '<script src="' + (preview ? "/" : "./") + 'scene.js"></script>' : ""}${preview ? '<script>document.addEventListener("click",function(e){const a=e.target.closest("a");if(!a)return;const v=a.getAttribute("href");if(v&&v.startsWith("#")){e.preventDefault();document.getElementById(v.slice(1))?.scrollIntoView()}})</script>' : ""}${spatial(n) ? "" : reveal(d)}${interactive(n, d)}</body></html>`;
}
export async function bundle(p: Profile, n: number, d: Design = design) {
  const zip = new (await import("jszip")).default();
  zip.file("index.html", site(p, n, false, d));
  if (spatial(n))
    for (const f of ["scene.js", "THREE-LICENSE.txt", "shots/" + n + ".jpg"]) {
      const r = await fetch("/" + f);
      if (!r.ok) throw Error("Could not package 3D assets");
      zip.file(f.endsWith(".jpg") ? "cover.jpg" : f, await r.blob());
    }
  zip.file(
    "README.txt",
    "Open index.html in a modern browser. To publish, upload the extracted folder to a static host such as Cloudflare Pages. Keep all files together. In walkable sites, close the panel to move using WASD or the direction pad. Drag to look around. E reads a nearby sign. Select a section at the top for direct navigation. In orbital galleries drag to rotate. Text view displays every section. Review contact details and links before publishing.",
  );
  save(
    await zip.generateAsync({ type: "blob", compression: "DEFLATE" }),
    "Portfolio-" + sites[n].replace(" ", "") + ".zip",
  );
}
