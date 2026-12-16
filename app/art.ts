import type { Design } from "./model";
const looks = [
  "body{background:#060e20;color:#eefaff;--a:#75ece3}h1{letter-spacing:-.08em;font-weight:500}header{border-bottom:1px solid #709da7}article{background:#101e36aa;border:1px solid #3b5a68}small,h2{font-family:monospace;letter-spacing:.12em}",
  "body{background:#f0eddb;color:#173b2b;--a:#395d40}h1,h2{font-family:Georgia;font-weight:400}header{border-block:1px solid;margin:20px 0}article{background:none;border-top:2px solid;border-radius:0;padding-inline:0}small{letter-spacing:.2em;text-transform:uppercase}",
  "body{background:#200e2b;color:#fff4ef;--a:#ff9fa3}h1{font-family:Georgia;font-style:italic;font-weight:400}article{background:linear-gradient(140deg,#633051,#361839);border-radius:0 65px 0 0}h2{text-transform:uppercase;font:13px monospace;letter-spacing:.27em}",
  "body{background:#fff4d6;color:#3d2916;--a:#b63310}header{background:#ffd175;padding:6%;border-radius:48px 48px 0 0}article{background:#ffe4a7;border-radius:30px}h1,h2{font-family:Georgia;font-style:italic}nav{border-top:8px solid var(--a)}h2{font-size:40px}",
  'body{background:#181818;color:#fffcf2;--a:#ffb854}header{border-block:10px dashed #939393}small,h2{font:14px monospace;letter-spacing:.22em;text-transform:uppercase}h1{font-weight:300;text-transform:uppercase}article{border-radius:0;background:#252525;border:1px solid #444}article small:before{content:"FRAME / "}',
  "body{background:#eff0ed;color:#111731;--a:#ba2808}h1,h2{font-weight:1000;letter-spacing:-.065em;text-transform:uppercase;font-style:italic}header{padding-left:3%;border-left:9px solid var(--a)}article{border-radius:0;border-top:6px solid var(--a);background:white}h2{font-size:42px}",
  "body{background:#022a2c;color:#f1ffef;--a:#9cfab0}header{border-block:1px solid #ffffff55}h1{font-weight:400;letter-spacing:-.07em}small,b{font-family:monospace}article{background:#123e40;border-radius:2px;border-left:3px solid var(--a)}main{grid-template-columns:1fr}",
  "body{background:#faeff0;color:#563042;--a:#973c62}h1,h2{font:italic 500 clamp(42px,8vw,99px)/1 Georgia}h2{font-size:38px}article{background:#efdce2;border-radius:8px 65px 8px 8px}header{border-bottom:2px solid #c692a7}",
];
export function art(n: number, d: Design) {
  const style =
    (looks[n - 24] || "") +
    (n >= 24
      ? "header{position:relative;isolation:isolate;overflow:hidden;min-height:410px;display:flex;flex-direction:column;align-items:flex-start;justify-content:center}header h1{font-size:clamp(38px,6.6vw,100px)}header :is(h1,p){max-width:60%;overflow-wrap:anywhere}header img{float:none;margin:0 0 20px;width:min(110px,24%)}header canvas{position:absolute;inset:0;pointer-events:none;z-index:-1} @media(max-width:680px){header{padding-bottom:170px}header :is(h1,p){max-width:100%}}"
      : "");
  return (
    style +
    `
*{scrollbar-width:none!important}*::-webkit-scrollbar{display:none}
#spark,#orbitCursor{position:fixed;inset:0;pointer-events:none;z-index:20}
#orbitCursor{width:28px;height:28px;border:1px solid white;mix-blend-mode:difference;border-radius:50%;transition:width .2s,height .2s;translate:-50% -50%;display:none}
#orbitCursor.over{width:43px;height:43px}
${d.cursor === "Crosshair" ? "body,canvas{cursor:crosshair!important}#orbitCursor{border-radius:4px;rotate:45deg}" : ""}
${d.webDark ? "body{background-color:#10121d!important;color:#f1f2ff!important;--a:#b5d3ff}body>header{background-color:#191c2a;color:#f1f2ff;background-image:none}body>section article,body>section article:hover{background:#202336!important;color:#f1f2ff}body>header small{background:none;color:var(--a)}body>section h2{color:#e3e9ff}body>header:before{opacity:.24}" : ""}
${/^#[0-9a-f]{6}$/i.test(d.websiteAccent) ? "body{--a:" + d.websiteAccent + "}" : ""}
${n >= 24 && d.heroAlign !== "Template" ? "header{align-items:" + ({ Center: "center", Right: "flex-end", Left: "flex-start" } as any)[d.heroAlign] + "}header canvas{opacity:.25}" : ""}
`
  );
}
export function interactive(n: number, d: Design) {
  const mode =
    d.particles === "Template"
      ? [24, 23, 7, 9, 22].includes(n)
        ? "Stars"
        : "Off"
      : d.particles;
  return `<script>(()=>{const n=${Number(n)},stars=${mode === "Stars"},sparks=${mode !== "Off"},moving=${d.movement !== "Off"}&&!matchMedia('(prefers-reduced-motion:reduce)').matches, speed=${d.movement === "Subtle" ? ".28" : "1"};
let x=-400,y=-400,w,h,t=0,last=0,trail;
const header=document.querySelector('header')
function sheet(parent,id){const el=document.createElement('canvas');el.id=id;el.setAttribute('aria-hidden','true');parent.append(el);return el.getContext('2d')}
const g=n>=24?sheet(header,'motif'):null,f=sparks?sheet(document.body,'spark'):null
const dots=Array.from({length:95},()=>[Math.random(),Math.random(),Math.random()*6])
if(moving&&${d.cursor !== "Native"}&&matchMedia('(pointer:fine)').matches){trail=document.createElement('div');trail.id='orbitCursor';document.body.append(trail)}
addEventListener('pointermove',e=>{x=e.clientX;y=e.clientY;if(trail){trail.style.display='block';trail.style.transform='translate('+x+'px,'+y+'px)';trail.classList.toggle('over',!!e.target.closest('button,a'))}})
document.addEventListener('pointerleave',()=>{x=y=-400;if(trail)trail.style.display='none'})
function size(){w=innerWidth;h=innerHeight;for(const c of [g,f])if(c){let a=c===g?header.clientWidth:w,b=c===g?header.clientHeight:h,s=Math.min(2,devicePixelRatio);c.canvas.width=a*s;c.canvas.height=b*s;c.canvas.style.width=a+'px';c.canvas.style.height=b+'px';c.setTransform(s,0,0,s,0,0)}draw()}
function draw(){
if(g){let r=header.getBoundingClientRect(),a=header.clientWidth,b=header.clientHeight,m=w<=680,k=m?73:Math.min(a*.168,b*.38),u=m?a*.5:a*.79,v=m?b-85:b*.5,dx=moving&&x>=0?(x-r.left-u)/w:0
g.clearRect(0,0,a,b);g.save();g.translate(u,v);g.scale(k,k);g.rotate(dx*.19);g.lineWidth=.006;g.strokeStyle=g.fillStyle=getComputedStyle(document.body).getPropertyValue('--a').trim()
const tau=Math.PI*2
function path(fn,steps=180){g.beginPath();for(let j=0;j<=steps;j++)g.lineTo(...fn(j/steps));g.stroke()}
if(n===24){for(let j=0;j<34;j++){g.rotate(.11);g.globalAlpha=.32+.26*Math.cos(j*.2);path(i=>[Math.cos(i*tau),Math.sin(i*tau)*(.4+.3*Math.cos(t+j*.12))])}}
if(n===25){for(let j=0;j<29;j++)path(i=>{let a=i*tau,r=.05+j*.035+.075*Math.sin(a*3+t)+.032*Math.cos(7*a+t*.7+j*.15);return[r*Math.cos(a),1.14*r*Math.sin(a)]})}
if(n===30){for(let j=0;j<24;j++){let x=j*.086-1,y=.5*Math.sin(j*.26+t)-j*.035+.42;g.globalAlpha=.55+.4*Math.cos(j*.22+t);g.fillRect(x,y,.057,.95-y);g.fillRect(x+.018,y-.13,.021,.1)}}if(n===26){for(let j=0;j<38;j++){g.globalAlpha=.4+j/75;path(i=>[i*2.4-1.2,(j-19)*.031+Math.sin(i*8+t+j*.096)*Math.sin(i*Math.PI)*.68]);if(n===30)g.fillRect(Math.cos(j*.23+t),Math.sin(j*.39+t)*.93,.022,.022)}}
if(n===27){for(const [cx,cy,s,c] of [[.28,-.29,.79,'#ed651a'],[-.36,.36,.68,'#758324']]){g.save();g.translate(cx,cy);g.rotate(t*.26);g.scale(s,s);g.fillStyle=c;g.strokeStyle='#fff3bb';g.lineWidth=.048;for(let j=0;j<10;j++){g.rotate(tau/10);g.beginPath();g.moveTo(0,0);g.arc(0,0,1,0,tau/10);g.closePath();g.fill();g.stroke()}g.restore()}}
if(n===28){g.rotate(.15*t);for(let j=0;j<9;j++){g.rotate(tau/9);g.fillStyle='hsl(34,80%,'+(30+j*6)+'%)';g.beginPath();g.arc(0,0,1,0,tau/9);g.lineTo(-.26,.28);g.closePath();g.fill()}g.fillStyle='#181818';g.beginPath();g.arc(0,0,.3+.09*Math.sin(t),0,tau);g.fill()}
if(n===29){g.transform(1,0,-.45,1,0,0);for(let j=-5;j<=5;j++){g.globalAlpha=.55+.44*Math.sin(t-j*.6);g.fillRect(j*.19,-.94,.134,1.88)}}
if(n===31){g.rotate(t*.17);for(let j=0;j<24;j++){g.rotate(tau/24);g.beginPath();g.ellipse(.5,0,.5,.16+.06*Math.sin(t+j*.5),0,0,tau);g.stroke()}}
g.restore()}
if(f){f.clearRect(0,0,w,h);let prev=[];f.fillStyle=f.strokeStyle=stars?'#8dc8ff':'#ffbb4a'
for(let [a,b,s] of dots){let u=a*w+Math.sin(t+s)*10,v=b*h+Math.cos(t+s)*12,D=Math.hypot(x-u,y-v),q=moving?Math.max(0,1-D/170):0;u+=(x-u)*q*.6;v+=(y-v)*q*.6;f.globalAlpha=.4+.3*Math.sin(s+t)+.4*q;f.beginPath();f.arc(u,v,stars?1+q*2:2+s*.26,0,7);f.fill();if(stars&&q>0){for(let [i,j] of [[x,y],...prev]){f.globalAlpha=q*.53;f.beginPath();f.moveTo(i,j);f.lineTo(u,v);f.stroke()}prev.push([u,v])}}}}
function frame(ms){if(ms-last>33){last=ms;t=ms*.0007*speed;draw()}requestAnimationFrame(frame)}
if(f||g){size();addEventListener('resize',size);if(g)new ResizeObserver(size).observe(header);if(moving)requestAnimationFrame(frame)}
})();</script>`;
}
