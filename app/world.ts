import type { Design } from "./model";
export const roomCss = `
#museum,#view{display:none}
html.immersed,html.immersed body{height:100%;width:100%;max-width:none;overflow:hidden;margin:0;scroll-behavior:auto}
html.immersed body> :not(#museum):not(#view),html.loading body>*{display:none}
html.immersed #museum{display:block;position:fixed;inset:0;isolation:isolate;color:var(--ink);font:500 14px/1.3 Arial,sans-serif}
html.immersed #museum #stage{position:absolute;inset:0;width:100%;height:100%;border-radius:0;z-index:-1}
#stage canvas{touch-action:none;cursor:grab}
#stage canvas:active{cursor:grabbing}
#museum button,#view{margin:0;color:inherit;background:transparent;border:0;font:inherit;cursor:pointer;padding:8px 10px}
html.immersed #view,html:not(.loading) #view:not([hidden]){display:block;position:fixed;top:15px;right:3%;font:12px Arial;padding:9px 14px;z-index:8;border:1px solid;border-radius:50px;background:var(--ink);color:var(--surface)}
html:not(.immersed) #view{top:auto!important;bottom:15px}
#museum #chapters{display:flex;gap:11px;white-space:nowrap;overflow:auto;position:absolute;left:4.5%;top:15px;right:145px;scrollbar-width:none}
#chapters button{opacity:.72;letter-spacing:.03em;border-radius:0}
#chapters button[aria-current=true]{opacity:1;font-weight:bold;border-bottom:2px solid}
#museum #actions{position:absolute;bottom:11%;left:6.5%;display:flex;align-items:center;gap:14px;max-width:54%;overflow:auto;white-space:nowrap}
#museum #actions a{font-size:13px;font-weight:bold;color:inherit;text-underline-offset:4px;padding:6px 0}
#museum #bottom{position:absolute;bottom:2.7%;left:5%;right:5%;display:flex;align-items:center;justify-content:space-between;gap:7px;font:12px monospace}
#museum #bottom div{display:flex;align-items:center;gap:6px}
#museum #bottom button{border:1px solid;border-radius:100%;font:18px Arial;min-width:37px;height:37px;display:grid;place-content:center}
#museum #bottom button:hover,#museum #chapters button:hover{opacity:1;background:#9992}
#museum #counter{min-width:66px;text-align:center}
#museum #live{position:absolute;clip-path:inset(50%);width:1px;height:1px;overflow:hidden}
html.loading:after{content:"Opening exhibition…";position:fixed;inset:0;display:grid;place-content:center;font:16px Georgia}
@media(max-aspect-ratio:106/100){
 #museum #actions{bottom:9%;left:7%;max-width:86%}
 #museum #bottom{bottom:1.8%}#hint{display:none}
 #museum #chapters{gap:1px;font-size:12px;right:112px;left:3%}
}
@media(max-height:500px){#hint{display:none}#museum #actions{bottom:14%}#museum #bottom{bottom:1%}#museum #chapters{top:5px}html.immersed #view{top:5px}}
#museum #chapterText{position:absolute;left:5.4%;top:50%;translate:0 -50%;width:40.5%;max-height:68%;padding:6px 12px 10px 0;overflow:auto;scrollbar-width:thin;overscroll-behavior:contain;font:calc(16px * var(--scale))/1.55 Arial,sans-serif;overflow-wrap:anywhere}
#museum #chapterText :is(p,h1,b,h3,article){max-width:none;margin:0;line-height:1.45;color:inherit}
#museum #chapterText h1{font:500 clamp(36px,5.5vw,96px)/1.02 var(--heading);letter-spacing:-.055em;margin-bottom:22px}
#museum #chapterText .folioLabel{font:600 12px monospace;text-transform:uppercase;letter-spacing:.1em;display:flex;align-items:center;gap:14px;margin-bottom:22px;color:var(--signal)}
.folioLabel:before{content:'';height:2px;width:42px;background:currentColor}
#museum #chapterText b{display:block;font-size:1.04em;color:var(--signal);margin:4px 0 9px}
#museum #chapterText article{padding:15px 0;border-radius:0;border:0;border-top:1px solid color-mix(in srgb,var(--ink) 28%,transparent);background:transparent}
#museum #chapterText h3{font-size:1.22em;font-family:var(--heading);font-weight:600;letter-spacing:-.02em}
#museum .project-focus{display:block;border:1px solid currentColor;border-radius:24px;font:600 12px Arial;padding:7px 13px;margin-top:11px}
#museum .project-focus[aria-pressed=true]{background:var(--ink);color:var(--surface)}
#museum .project-focus[aria-pressed=true]::before{content:"✓ "}
#museum #chapterText article small{display:none}
#museum #chapterText article p{white-space:pre-line;font-size:.95em}
#museum #chapterText article a{display:inline-block;margin-top:10px;color:var(--signal)}
#chapterText[data-section=Languages] .entries{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(160px,100%),1fr));gap:10px}
@media(min-aspect-ratio:106/100){html.reverse #museum #chapterText,html.reverse #museum #actions{left:54%}}
@media(max-aspect-ratio:106/100){
 #museum #chapterText{top:47%;translate:none;left:6%;width:90%;height:41%;font-size:calc(15px * var(--scale))}
 #museum #chapterText h1{font-size:clamp(30px,8.5vw,54px);margin-bottom:13px}
 #museum #chapterText .folioLabel{margin-bottom:10px}
 #museum #chapterText article{padding:10px 0}
 #museum #actions{bottom:7.7%}
}
@media(max-height:520px){#museum #chapterText{max-height:56%;top:46%}#museum #actions{bottom:13%}}
`;
export function roomMarkup(
  n: number,
  face: string,
  accent: string,
  round: boolean,
  size: number,
  d: Design,
) {
  return `<div id="museum"><div id="stage" data-options='${JSON.stringify({ movement: d.movement, angle: d.angle, typeScale: d.typeScale, finish: d.finish, light: d.light, backdrop: d.webDark ? "Midnight" : d.backdrop, mirrored: d.mirrored, sceneScale: d.sceneScale }).replaceAll("'", "&#39;")}' data-world="${n}" data-accent="${/^#[a-f0-9]{6}$/i.test(accent) ? accent : ""}" data-face="${({ Sans: "Arial", Serif: "Georgia", Mono: "monospace" } as Record<string, string>)[face] || ""}" data-round="${round}" data-size="${+size}"><canvas aria-label="Interactive exhibition. Drag to rotate. Click to advance."></canvas></div>
 <div id="chapters" aria-label="Sections"></div><div id="chapterText" role="region" aria-label="Profile section" tabindex="0"></div><div id="actions"></div>
 <div id="bottom"><div><button id="prev" aria-label="Previous exhibit">←</button><span id="counter"></span><button id="next" aria-label="Next exhibit">→</button></div><span id="hint">DRAG TO ROTATE &nbsp; / &nbsp; SCROLL TO EXPLORE</span>
 <div><button id="minus" aria-label="Zoom out">−</button><button id="reset" aria-label="Reset camera">↺</button><button id="plus" aria-label="Zoom in">+</button></div></div>
 <div aria-live="polite" id="live"></div></div><button id="view">Text view</button>`;
}
