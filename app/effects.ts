import type { Design } from "./model";
const signatures: Record<number, string> = {
  0: `header{border-bottom:1px solid #37383133}header:before{content:'';display:block;width:65px;height:3px;background:var(--a);margin-bottom:27px;transform-origin:left;animation:rule .85s both}article:hover{background:#e8eee7}`,
  1: `h1:after{content:'_';color:var(--a);animation:pulse 1.3s steps(2) infinite}body{background-image:radial-gradient(#68ffd51f 1px,transparent 1px);background-size:22px 22px}article:hover{box-shadow:0 0 25px #56f2b61a;border-color:var(--a)}`,
  2: `header{position:relative;isolation:isolate}header:before{content:"";position:absolute;inset:8% 15%;border-radius:50%;border:1px solid #ae46193b;z-index:-1;animation:drift 12s ease-in-out infinite alternate}article:nth-child(odd):hover{rotate:-1.5deg}article:nth-child(even):hover{rotate:1.5deg}`,
  3: `nav{border-bottom:2px solid var(--a);margin-bottom:25px}article{border-left:4px solid transparent}article:hover{border-color:var(--a);translate:5px 0}header{box-shadow:0 20px 60px #18376d12}`,
  10: `article{box-shadow:0 4px 0 #25125912}article:hover{box-shadow:0 14px 0 #25125915;rotate:-1deg}header{position:relative;isolation:isolate}header:after{content:'';position:absolute;right:-10%;top:-90px;width:340px;aspect-ratio:1;border:46px solid #ffffff45;border-radius:46% 54% 37% 63%;z-index:-1;animation:turn 20s linear infinite}`,
  11: `section h2{font-size:clamp(26px,3.4vw,48px)}article:hover{border-color:var(--a)}article h3{transition:letter-spacing .4s}article:hover h3{letter-spacing:.05em}h1{animation:ink 1s both}`,
  12: `header{position:relative;overflow:hidden}header:after{content:'';position:absolute;left:0;top:0;width:100%;height:2px;background:linear-gradient(90deg,transparent,#79f8ff,transparent);animation:scan 6s linear infinite}article:hover{border-color:#8bcfe7;box-shadow:inset 0 0 50px #51d3ff20}`,
  13: `header{background-size:150% 145%;animation:tide 11s alternate ease-in-out infinite}article:hover{box-shadow:0 14px 44px #f93c833d;border-color:#ff968e}`,
  14: `h1{transition:color .4s}h1:hover{color:var(--a)}article:hover h3{color:var(--a)}article{transition:padding .25s}article:hover{padding-left:40px}section h2{letter-spacing:-.04em}`,
  15: `header{background-size:108% 115%;animation:tide 14s alternate infinite}article{transition:border-radius .5s}article:hover{border-radius:0 36px 0 36px}h2{font-style:italic}`,
  18: `body{--a:#cfc2ff;background:#10101b;color:#f6f4ff}header{position:relative;isolation:isolate;overflow:hidden;background:radial-gradient(ellipse at 100% 10%,#635bc2,transparent 70%),#272044;border:1px solid #ffffff29;border-radius:36px;padding:8%;margin:20px 0 64px}header:before{content:'';position:absolute;z-index:-1;right:-17%;top:-14%;width:62%;aspect-ratio:1;border-radius:45% 55% 80% 20%;background:repeating-radial-gradient(ellipse at 32% 18%,#f8efff3b 0 2px,transparent 3px 12px);mask-image:linear-gradient(80deg,transparent,#fff);animation:turn 45s linear infinite}h1{font-weight:500;letter-spacing:-.075em;background:linear-gradient(110deg,#fff 10%,#87ebe5,#fdd5ec,#fff);background-size:180%;color:transparent;background-clip:text;animation:tide 8s alternate infinite}article{background:linear-gradient(145deg,#242236,#151525);border:1px solid #fff2;box-shadow:0 22px 50px #0003}article:hover{border-color:var(--a)}nav strong{letter-spacing:-.05em}`,
  19: `body{background:#f4e9ca;color:#171917;--a:#a72614;font-family:Georgia}nav{border-bottom:5px solid}header{margin:14px 0;border:2px solid;border-inline:0;padding:4vw 0;overflow:hidden}header small{background:#232620;color:#f4e9ca;display:inline-block;padding:4px 15px}h1{font-family:Arial,sans-serif;font-size:clamp(42px,10vw,155px);font-weight:900;text-transform:uppercase;letter-spacing:-.085em;animation:ink 1s both}header p{font-family:Georgia;font-size:22px;max-width:760px}section{border-top:3px solid #212321}section h2{font:900 30px Arial;text-transform:uppercase;letter-spacing:-.045em;color:var(--a)}article{background:none;border-radius:0;border:1px solid;position:relative}article small{display:inline-block;background:var(--a);color:#fff;padding:6px 14px;rotate:-4deg}article:hover{box-shadow:7px 7px 0 #212321;background:#fdf5df}article h3{font:700 24px Georgia}`,
};
export function effects(n: number, d: Design) {
  const align = (
    { Left: "left", Right: "right", Center: "center" } as Record<string, string>
  )[d.heroAlign];
  return `${signatures[n] || ""}
 @keyframes turn{to{transform:rotate(360deg)}}
 @keyframes scan{from{top:-3px}to{top:100%}}
 @keyframes drift{from{transform:rotate(-14deg) scale(.97)}to{transform:rotate(11deg) scale(1.04)}}
 @keyframes tide{from{background-position:0% 15%}to{background-position:100% 95%}}
 @keyframes ink{from{clip-path:inset(0 100% 0 0)}to{clip-path:inset(0)}}
 @keyframes pulse{50%{opacity:.15}}@keyframes rule{from{transform:scaleX(.08)}}
 @keyframes lift{from{opacity:0;transform:translateY(22px)}to{opacity:1;transform:translateY(0)}}
 @media(prefers-reduced-motion:no-preference){
 header>*{animation:lift .66s ease-out backwards}
 header>p{animation-delay:.13s}
 article{transition:box-shadow .34s,border-color .3s,background-color .25s,translate .28s,rotate .3s,border-radius .4s,padding .4s}
 article.appear{animation:lift .52s ease-out backwards}
 article:hover{translate:0 -4px}
 article:after{content:'';position:absolute;inset:0;pointer-events:none;border-radius:inherit;background:radial-gradient(circle 180px at var(--mx,-500px) var(--my,-500px),color-mix(in srgb,var(--a) 12%,transparent),transparent)}
 nav a,aside a{position:relative;text-decoration:none}
 nav a:after,aside a:after{content:'';display:block;background:currentColor;height:1px;transform-origin:left;transform:scaleX(.22);transition:transform .28s}
 nav a:hover:after,aside a:hover:after{transform:scaleX(1)}
 header img{transition:transform .45s}header img:hover{transform:scale(1.05) rotate(2deg)}
 }
 article{position:relative;min-width:0}
 section{padding-block:${d.spacingWeb * 0.45}px}
 ${align ? "header{text-align:" + align + "}header p{margin-inline:" + (align === "center" ? "auto" : align === "right" ? "auto 0" : "0 auto") + "}header aside{justify-content:" + (align === "center" ? "center" : align === "right" ? "flex-end" : "flex-start") + "}header img{float:none;display:block;margin:" + (align === "center" ? "0 auto" : align === "right" ? "0 0 0 auto" : "0") + "}" : ""}
 ${d.radius < 0 ? "" : "article{border-radius:" + Number(d.radius) + "px!important}"}
 ${d.numbers ? "" : "article>small{display:none}"}
 header p,article p{font-size:${d.typeScale / 100}em}header p{font-size:${d.typeScale * 0.012}em}
 ${/^#[0-9a-f]{6}$/i.test(d.websiteAccent) ? "body{--a:" + d.websiteAccent + "}" : ""}
 ${d.movement === "Subtle" ? "header:before,header:after,h1:after,header,h1{animation:none!important}article:after{display:none}" : ""}
 ${d.movement === "Off" ? "*,:before,:after{animation:none!important;transition:none!important;scroll-behavior:auto!important}article:hover,header img:hover{translate:none!important;rotate:none!important;transform:none!important}" : ""}
 @media(prefers-reduced-motion:reduce){*,:before,:after{animation:none!important;transition:none!important;scroll-behavior:auto!important}}
 @media(max-width:600px){header{border-radius:16px}header img{max-width:110px}nav{gap:14px}article:hover{translate:none!important;rotate:none!important}main{grid-template-columns:minmax(0,1fr)!important}}
 `;
}
export function reveal(d: Design) {
  return d.movement === "Off"
    ? ""
    : `<script>
 if(!matchMedia('(prefers-reduced-motion:reduce)').matches){
 const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('appear');observer.unobserve(e.target)}}))
 document.querySelectorAll('article').forEach(a=>{
 observer.observe(a)
 a.onpointermove=e=>{const r=a.getBoundingClientRect();a.style.setProperty('--mx',e.clientX-r.left+'px');a.style.setProperty('--my',e.clientY-r.top+'px')}
 a.onpointerleave=()=>{a.style.removeProperty('--mx');a.style.removeProperty('--my')}
 })
 }</script>`;
}
