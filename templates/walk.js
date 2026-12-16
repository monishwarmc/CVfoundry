// Loaded inside the scene factory, sharing the renderer, seeded materials and lighting.
function explore() {
  const gallery = world === 20,
    pier = world === 21,
    moon = world === 22,
    stars = world === 23,
    dim = options.backdrop === "Midnight",
    dusk = options.backdrop === "Dusk",
    paper = options.backdrop === "Paper";
  const reduce =
    options.movement === "Off" ||
    matchMedia("(prefers-reduced-motion:reduce)").matches;
  const museum = byId("museum"),
    nav = byId("chapters"),
    panel = byId("chapterText"),
    actions = byId("actions"),
    bottom = byId("bottom");
  const sections = [
    byId("About"),
    ...document.querySelectorAll("body>section"),
    byId("contact"),
  ];
  const names = sections.map((e, i) =>
    i === 0
      ? "About"
      : i === sections.length - 1
        ? "Contact"
        : e.querySelector("h2").textContent,
  );
  const TAU = Math.PI * 2,
    N = names.length,
    heading = byId("About").querySelector("h1").textContent;
  const accent =
    stage.dataset.accent ||
    (stars ? "#97f5ff" : moon ? "#91e4ff" : pier ? "#ffc58b" : "#ffdaa2");
  root.style.cssText += ";--surface:#101625;--ink:#fafaff;--signal:" + accent;
  root.classList.add("tour");
  panel.style.setProperty("--scale", options.typeScale / 100);
  panel.style.setProperty("--heading", stage.dataset.face || "Georgia");
  stage.style.background = stars
    ? "radial-gradient(ellipse at 67% 43%,#21215b,#090c21 53%,#030515)"
    : "#132536";
  if (stars && dusk)
    stage.style.background =
      "radial-gradient(ellipse at 65% 40%,#65283b,#170b28)";
  if (stars && dim) stage.style.background = "#060812";
  if (stars && paper)
    stage.style.background =
      "radial-gradient(ellipse at 70% 40%,#536585,#1c2436)";
  const skin = document.createElement("style");
  skin.textContent = `
html.tour.immersed #museum{background:linear-gradient(#04091c99,transparent 20%,transparent 68%,#02071899)}
.tour #museum #chapters{background:#0e1423df;color:white;padding:4px 10px;border-radius:24px;left:2.5%;right:135px;gap:3px;width:max-content;max-width:calc(100% - 144px);backdrop-filter:blur(12px)}
.tour #museum #chapterText{top:50%;left:3%;width:min(410px,41%);height:auto;max-height:68%;padding:22px 24px;background:#080f20eb;border:1px solid #ffffff3a;border-radius:18px;backdrop-filter:blur(15px);color:#fcfcff;translate:0 -50%;z-index:2}
.tour #museum #chapterText[hidden],.tour #museum [hidden]{display:none!important}
.tour #museum #chapterText h1{font-size:clamp(27px,3.6vw,54px);margin:12px 0 16px}.tour #museum #chapterText img{width:74px;height:74px;object-fit:cover;margin:12px 0;float:none}
.tour #museum #chapterText a{color:var(--signal);overflow-wrap:anywhere}
.tour #museum #chapterText small{color:var(--signal)}
.tour #museum #chapterText :is(aside,footer){padding:9px 0;gap:13px}
.tour #museum #chapterText .closeTour{position:sticky;top:0;background:#263047;color:white;border:1px solid #ffffff36;border-radius:20px;font:600 12px Arial;z-index:2;margin-bottom:10px}
.tour #museum #bottom{bottom:16px;left:3%;right:3%;gap:9px;justify-content:space-between;font:13px Arial;color:white}
.tour #museum #bottom button,.tour #museum #bottom span{background:#101626e8;border-radius:30px;padding:11px 15px;border:1px solid #ffffff44;font:600 13px Arial;white-space:nowrap;color:white;height:auto;min-width:0}
.tour #museum #bottom button:hover{background:#324261}
.tour #museum #bottom .pad{display:grid;grid-template-columns:repeat(3,40px);gap:4px;touch-action:none;user-select:none}
.tour #museum #bottom .pad button{touch-action:none;padding:10px;font-size:17px}
.tour #museum #bottom .pad button:first-child{grid-column:2}.tour #museum #bottom .pad button:nth-child(2){grid-column:1}
.tour #museum #bottom .readTour{background:#fcf9ee;color:#101425}
.tour #museum .waypoint{pointer-events:none;position:absolute;top:48%;left:50%;width:6px;height:6px;translate:-50% -50%;border-radius:50%;background:white;box-shadow:0 0 0 2px #17203470}
@media(max-width:840px){.tour #museum #bottom .tourHint{display:none}.tour #museum #bottom{flex-wrap:wrap}.tour #museum #chapterText{left:4%;width:92%;max-height:50%;top:auto;bottom:118px;translate:none;padding:14px 18px}.tour #museum #chapterText h1{font-size:29px}.tour #museum #chapters{font-size:12px}.tour #museum #bottom button{padding:10px}.tour #museum #bottom .pad{grid-template-columns:repeat(3,35px)}}
@media(max-height:540px){.tour #museum #chapterText{top:58px;bottom:auto;translate:none;max-height:calc(100% - 120px);width:56%}.tour #museum #bottom{bottom:6px}}
`;
  document.head.append(skin);
  actions.hidden = true;
  bottom.replaceChildren();
  const button = (parent, label, fn, cls = "") => {
    let b = document.createElement("button");
    b.textContent = label;
    b.className = cls;
    b.onclick = fn;
    parent.append(b);
    return b;
  };
  let index = 0,
    yaw = 0,
    pitch = 0.025,
    px = 0,
    pz = 0,
    keys = new Set(),
    drag = null,
    target = -1,
    dirty = true,
    clock = 0,
    last = 0,
    hoverX = 0,
    hoverY = 0,
    phase = 0;
  const steps = names.map((name, i) => button(nav, name, () => jump(i)));
  compactNavigation(nav);
  const access = button(
    bottom,
    "",
    () => {
      if (!panel.hidden) close();
      else if (stars) open(index);
      else jump(target < 0 ? index : target);
    },
    "readTour",
  );
  const hint = document.createElement("span");
  hint.className = "tourHint";
  hint.textContent = stars
    ? "Drag to orbit   ·   ← → sections"
    : "WASD to walk   ·   Drag to look   ·   E to read";
  bottom.append(hint);
  const pad = document.createElement("div");
  pad.className = "pad";
  bottom.append(pad);
  if (!stars) {
    const dot = document.createElement("i");
    dot.className = "waypoint";
    museum.append(dot);
    for (const [txt, key, desc] of [
      ["↑", "w", "Walk forward"],
      ["←", "a", "Walk left"],
      ["↓", "s", "Walk backward"],
      ["→", "d", "Walk right"],
    ]) {
      let b = button(pad, txt, () => {});
      b.setAttribute("aria-label", desc);
      b.onpointerdown = (e) => {
        e.preventDefault();
        if (!panel.hidden) close();
        keys.add(key);
        b.setPointerCapture(e.pointerId);
      };
      b.onlostpointercapture =
        b.onpointerup =
        b.onpointercancel =
          () => keys.delete(key);
    }
  } else {
    pad.style.display = "flex";
    button(pad, "←", () => jump(index - 1));
    button(pad, "→", () => jump(index + 1));
  }
  function close() {
    panel.hidden = true;
    access.textContent = stars
      ? "Read " + names[index]
      : "Read " + names[target < 0 ? index : target];
    dirty = true;
  }
  function open(i) {
    index = i;
    panel.hidden = false;
    panel.replaceChildren();
    button(
      panel,
      stars ? "Return to stars ×" : "Explore on foot ×",
      close,
      "closeTour",
    );
    const entry = sections[i];
    if (i === 0 || i === N - 1) {
      let wrap = document.createElement("div");
      for (const e of entry.childNodes) wrap.append(e.cloneNode(true));
      panel.append(wrap);
    } else {
      let h = document.createElement("h1");
      h.textContent = names[i];
      panel.append(h);
      entry
        .querySelectorAll("article")
        .forEach((e) => panel.append(e.cloneNode(true)));
    }
    steps.forEach((b, j) => b.setAttribute("aria-current", String(i === j)));
    nav.scrollLeft =
      steps[i].offsetLeft - nav.clientWidth / 2 + steps[i].clientWidth / 2;
    panel.scrollTop = 0;
    access.textContent = "Next · " + names[(i + 1) % N];
    access.onclick = () =>
      panel.hidden
        ? stars
          ? open(index)
          : jump(target < 0 ? index : target)
        : jump(index + 1);
    byId("live").textContent = names[i] + " · " + (i + 1) + " / " + N;
    dirty = true;
  }
  function jump(i) {
    index = (i + N) % N;
    let a = (index * TAU) / N;
    px = 3.1 * Math.sin(a);
    pz = -3.1 * Math.cos(a);
    yaw = a - (stage.clientWidth > 840 ? 0.26 : 0);
    pitch = 0.025;
    keys.clear();
    open(index);
  }
  function resize() {
    let w = stage.clientWidth,
      h = stage.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    cam.aspect = w / h;
    cam.fov = stars ? 55 : w < h ? 79 : 65;
    cam.updateProjectionMatrix();
    dirty = true;
  }
  renderer.setPixelRatio(Math.min(1.55, devicePixelRatio));
  root.classList.remove("loading");
  root.classList.add("immersed");
  new ResizeObserver(resize).observe(stage);
  resize();
  view.onclick = () => {
    const immersive = root.classList.toggle("immersed");
    view.textContent = immersive
      ? "Text view"
      : stars
        ? "Orbit view"
        : "Walk view";
    keys.clear();
    window.scrollTo(0, 0);
    if (immersive) resize();
  };
  canvas.onpointerdown = (e) => {
    canvas.setPointerCapture(e.pointerId);
    drag = [e.clientX, e.clientY, 0];
  };
  canvas.onpointermove = (e) => {
    let r = canvas.getBoundingClientRect();
    hoverX = ((e.clientX - r.left) / r.width) * 2 - 1;
    hoverY = 1 - ((e.clientY - r.top) / r.height) * 2;
    if (!drag) return;
    let dx = e.clientX - drag[0],
      dy = e.clientY - drag[1];
    yaw -= dx * 0.005;
    pitch = Math.min(1, Math.max(-1, pitch + dy * 0.005));
    drag = [e.clientX, e.clientY, drag[2] + Math.abs(dx) + Math.abs(dy)];
    dirty = true;
  };
  canvas.onpointerup = (e) => {
    if (drag && drag[2] < 7) {
      if (stars) jump(index + 1);
      else if (!panel.hidden) close();
      else {
        let a =
          yaw +
          Math.atan(hoverX * Math.tan((cam.fov * Math.PI) / 360) * cam.aspect);
        let t = choose(a);
        if (t >= 0) open(t);
      }
    }
    drag = null;
  };
  canvas.onpointercancel = () => (drag = null);
  function choose(a) {
    let best = -1,
      dist = Infinity;
    for (let i = 0; i < N; i++) {
      let x = 8 * Math.sin((i * TAU) / N) - px,
        z = -8 * Math.cos((i * TAU) / N) - pz,
        forward = x * Math.sin(a) - z * Math.cos(a),
        lateral = Math.abs(x * Math.cos(a) + z * Math.sin(a));
      if (forward > 0 && lateral < 2.25 && forward < dist) {
        best = i;
        dist = forward;
      }
    }
    return best;
  }
  addEventListener("keydown", (e) => {
    if (
      !root.classList.contains("immersed") ||
      e.ctrlKey ||
      e.metaKey ||
      e.altKey
    )
      return;
    let k = e.key.toLowerCase();
    if (k === "escape") {
      close();
      return;
    }
    if (k === "e" && !e.repeat) {
      if (panel.hidden) access.click();
      else close();
      return;
    }
    if (
      ![
        "a",
        "s",
        "w",
        "d",
        "arrowup",
        "arrowdown",
        "arrowleft",
        "arrowright",
      ].includes(k)
    )
      return;
    if ((k === "arrowup" || k === "arrowdown") && !panel.hidden) return;
    e.preventDefault();
    if (stars) {
      if (!e.repeat)
        jump(index + (["arrowleft", "a", "arrowup", "w"].includes(k) ? -1 : 1));
      return;
    }
    if (!panel.hidden) close();
    keys.add(k);
  });
  addEventListener("keyup", (e) => keys.delete(e.key.toLowerCase()));
  addEventListener("blur", () => keys.clear());
  let positions, cloud, water;
  if (stars) {
    renderer.shadowMap.enabled = false;
    let geo = new THREE.BufferGeometry();
    positions = new THREE.BufferAttribute(new Float32Array(3600 * 3), 3);
    geo.setAttribute("position", positions);
    const colors = [];
    for (let i = 0; i < positions.count; i++) {
      let c = new THREE.Color(i % 4 ? accent : metal.color);
      c.multiplyScalar(0.45 + random() * 0.65);
      colors.push(c.r, c.g, c.b);
    }
    geo.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
    let particle = document.createElement("canvas");
    particle.width = particle.height = 64;
    let ctx = particle.getContext("2d"),
      fade = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    fade.addColorStop(0, "white");
    fade.addColorStop(0.32, "#ffffffcc");
    fade.addColorStop(1, "#ffffff00");
    ctx.fillStyle = fade;
    ctx.fillRect(0, 0, 64, 64);
    cloud = new THREE.Points(
      geo,
      new THREE.PointsMaterial({
        size: 0.051,
        vertexColors: true,
        map: new THREE.CanvasTexture(particle),
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );
    cloud.frustumCulled = false;
    scene.add(cloud);
  } else {
    const sky =
      moon || dim ? 0x080f23 : gallery ? 0xe9dcc8 : dusk ? 0x92569a : 0xffbe8c;
    scene.background = new THREE.Color(sky);
    scene.fog = new THREE.FogExp2(sky, moon ? 0.009 : pier ? 0.021 : 0.012);
    scene.environmentIntensity = dim ? 0.22 : moon ? 0.36 : 0.75;
    scene.children
      .filter((e) => e.isHemisphereLight)
      .forEach((e) => (e.intensity = dim ? 0.22 : 1.1));
    sun.position.set(-7, 12, -6);
    sun.intensity = dim ? 0.52 : moon ? 2 : 3.4;
    sun.color.set(moon || dim ? 0xb0caff : pier ? 0xffac65 : 0xfff2db);
    Object.assign(sun.shadow.camera, {
      left: -15,
      right: 15,
      top: 15,
      bottom: -15,
    });
    sun.shadow.camera.updateProjectionMatrix();
    sun.shadow.mapSize.set(2048, 2048);
    renderer.shadowMap.autoUpdate = false;
    renderer.shadowMap.needsUpdate = true;
    const tile = material(
      moon ? 0x657380 : gallery ? 0xb0a391 : 0xb6855f,
      pier ? "oak" : "stone",
      moon ? 0.53 : 0.08,
    );
    tile.map = tile.map.clone();
    tile.map.repeat.set(6, pier ? 18 : 6);
    tile.map.needsUpdate = true;
    tile.bumpMap = tile.map;
    drum(0, -0.17, 0, 11.6, 0.34, tile);
    const seams = material(0x28222a);
    for (let j = -10; j <= 10; j++) {
      let x = j * (pier ? 0.49 : 1.04),
        width = 2 * Math.sqrt(132 - x * x);
      box(0, 0.003, x, width, 0.007, 0.016, seams);
      if (!pier) box(x, 0.003, 0, 0.016, 0.007, width, seams);
    }
    for (let r of [2.42, 2.51, 6.1, 6.18])
      ring(0, 0.017, 0, r, 0.016, moon ? blueLight : metal).rotation.x =
        Math.PI / 2;
    if (gallery) {
      drum(0, 6.35, 0, 13, 0.3, stone);
      for (let j = 0; j < 25; j++)
        box((j - 12) * 0.83, 6.06, 0, 0.08, 0.23, 19, walnut);
      for (let j of [-4, 0, 4]) box(j, 5.93, 0, 0.16, 0.08, 16, goldLight);
      for (let j = 0; j < 52; j++) {
        let a = (j * TAU) / 52;
        let wall = box(
          Math.sin(a) * 11.52,
          2.95,
          -Math.cos(a) * 11.52,
          1.45,
          6.3,
          0.31,
          j % 4 === 0 ? walnut : stone,
        );
        wall.rotation.y = -a;
      }
      light(0, 4.8, 0, 0xffeed0, 38);
      light(-5, 3, -4, 0xffbf87, 16);
    } else {
      const skyMesh = mesh(
        new THREE.SphereGeometry(87, 40, 24),
        0,
        0,
        0,
        new THREE.ShaderMaterial({
          side: THREE.BackSide,
          depthWrite: false,
          uniforms: {
            high: {
              value: new THREE.Color(
                moon || dim ? 0x020414 : dusk ? 0x361942 : 0x3677a1,
              ),
            },
            low: { value: new THREE.Color(sky) },
          },
          vertexShader:
            "varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
          fragmentShader:
            "varying vec3 v;uniform vec3 high,low;void main(){float t=smoothstep(-.05,.65,normalize(v).y);gl_FragColor=vec4(mix(low,high,t),1.);\n#include <colorspace_fragment>\n}",
        }),
      );
      skyMesh.castShadow = false;
      if (moon || dim) {
        const points = [];
        for (let j = 0; j < 1600; j++) {
          let a = random() * TAU,
            t = random() * 1.5;
          points.push(
            72 * Math.cos(t) * Math.sin(a),
            72 * Math.sin(t),
            72 * Math.cos(t) * Math.cos(a),
          );
        }
        scene.add(
          new THREE.Points(
            new THREE.BufferGeometry().setAttribute(
              "position",
              new THREE.Float32BufferAttribute(points, 3),
            ),
            new THREE.PointsMaterial({ color: 0xeaf4ff, size: 0.125 }),
          ),
        );
      }
      if (moon) {
        orb(10, 12, -36, 6.5, material(0x6998b6, "stone", 0.2));
        ring(10, 12, -36, 9.1, 0.28, metal).rotation.set(1.27, 0.33, 0.29);
        let terrain = new THREE.PlaneGeometry(116, 116, 100, 100);
        let pos = terrain.attributes.position;
        for (let j = 0; j < pos.count; j++) {
          let x = pos.getX(j),
            z = pos.getY(j);
          pos.setZ(
            j,
            Math.min(1, Math.max(0, (Math.hypot(x, z) - 11) / 23)) *
              (random() * 1.7 +
                3.2 * Math.sin(x * 0.15) +
                4 * Math.cos(z * 0.22)),
          );
        }
        terrain.computeVertexNormals();
        mesh(terrain, 0, -1, 0, material(0x8b8593, "plaster")).rotation.x =
          -Math.PI / 2;
        for (let j = 0; j < 90; j++) {
          let a = random() * TAU,
            r = 12 + random() * 11;
          ball(
            r * Math.sin(a),
            -0.75,
            r * Math.cos(a),
            0.24 + random(),
            0x514c5c,
          );
        }
        light(0, 4, 0, 0x9aeaff, 29);
      } else {
        orb(11, 7, -49, 3.35, glow(dim ? 0xc5d5ff : 0xfff2c6));
        const sea = material(dim ? 0x213e65 : 0x387e93, "stone", 0.38);
        sea.roughness = 0.25;
        sea.map = sea.map.clone();
        sea.map.repeat.set(9, 38);
        sea.map.needsUpdate = true;
        sea.bumpMap = sea.map;
        sea.bumpScale = 0.19;
        water = mesh(
          new THREE.PlaneGeometry(115, 115, 86, 86),
          0,
          -0.73,
          0,
          sea,
        );
        water.rotation.x = -Math.PI / 2;
        let p = water.geometry.attributes.position;
        for (let j = 0; j < p.count; j++)
          p.setZ(
            j,
            0.14 * Math.sin(p.getX(j) * 1.7 + p.getY(j) * 3) + random() * 0.11,
          );
        water.geometry.computeVertexNormals();
        for (let j = 0; j < 29; j++) {
          let a = j * 0.217,
            r = 41 + random() * 9;
          let hill = ball(
            r * Math.sin(a),
            -2.6,
            r * Math.cos(a),
            3 + random() * 4,
            0x50596a,
          );
          hill.scale.x = 1.8;
        }
        for (let j = 0; j < 40; j++) {
          let a = (j * TAU) / 40;
          drum(11 * Math.sin(a), 0.46, 11 * Math.cos(a), 0.11, 1.12, walnut);
        }
        for (let h of [0.48, 0.93])
          ring(0, h, 0, 11, 0.034, metal).rotation.x = Math.PI / 2;
      }
    }

    for (let i = 0; i < N; i++) {
      let a = (i * TAU) / N,
        station = new THREE.Group();
      station.position.set(8 * Math.sin(a), 0, -8 * Math.cos(a));
      station.rotation.y = -a;
      main.add(station);
      group = station;
      const signal = moon ? blueLight : goldLight;
      const paint = material(
        [
          0xab4832, 0x157272, 0xcb8b31, 0x50416f, 0xb89875, 0x2c536d, 0x865059,
          0x514941, 0x723a34, 0x244952,
        ][i % 10],
        "plaster",
        0.12,
      );
      if (gallery) {
        box(0, 2.55, -1.52, 4.3, 5.1, 0.32, paint);
        frame(0, 2.76, -1.23, 2.83, 3.54, i % 3);
        for (let j = -1; j <= 1; j += 2) {
          box(j * 1.95, 2.5, -1.25, 0.035, 4.9, 0.06, goldLight);
          box(j * 2.14, 2.56, -1.22, 0.15, 5.2, 0.19, walnut);
        }
        plinth(0, 0.13, 0.9, 0.72, stone);
        if (i === 1) {
          for (let j = 0; j < 9; j++) {
            let part = box(
              0,
              0.86 + j * 0.19,
              0,
              1.44,
              0.15,
              0.59,
              j % 2 ? metal : walnut,
            );
            part.rotation.y = j * 0.33;
          }
        } else if (i === 2) {
          for (let j = 0; j < 3; j++)
            ring(
              0,
              1.25 + j * 0.39,
              0,
              0.53,
              0.104,
              j % 2 ? metal : bronze,
            ).rotation.y = j * 1.57;
        } else if (i === 3) {
          for (let j = 0; j < 5; j++) {
            orb(
              0.24 * Math.cos(j * 2.4),
              0.98 + j * 0.33,
              0.21 * Math.sin(j * 2.4),
              0.29,
              j % 2 ? stone : metal,
            );
          }
        } else if (i === 4) {
          mesh(new THREE.OctahedronGeometry(0.89), 0, 1.65, 0, bronze);
          ring(0, 1.65, 0, 1.04, 0.032, metal);
        } else if (i === 5) {
          for (let j = -3; j <= 3; j++) {
            let h = 1.9 - Math.abs(j) * 0.38;
            drum(j * 0.22, 0.75 + h * 0.5, 0, 0.095, h, j % 2 ? bronze : metal);
          }
        } else if (i === 6) {
          for (let j of [-1, 1])
            mesh(
              new THREE.ConeGeometry(0.65, 0.89, 6),
              0,
              1.65 + j * 0.45,
              0,
              metal,
            ).rotation.z = j > 0 ? Math.PI : 0;
        } else if (i === 7) {
          mesh(new THREE.DodecahedronGeometry(0.91), 0, 1.61, 0, metal);
        } else {
          const knot = mesh(
            new THREE.TorusKnotGeometry(
              0.63,
              0.12,
              130,
              14,
              2 + (i % 3),
              3 + 2 * (i % 4),
            ),
            0,
            1.63,
            0.13,
            i % 2 ? metal : bronze,
          );
          knot.rotation.y = i * 0.61;
          knot.rotation.z = i * 0.47;
        }
        if (N < 9) leaf(2.35, 0, -0.47, 1.37);
      } else if (pier) {
        if (i % 5 === 1) {
          for (let j = 0; j < 5; j++)
            drum(
              0,
              0.35 + j * 0.53,
              0,
              0.62 - j * 0.048,
              0.54,
              j % 2 ? paint : stone,
            );
          drum(0, 2.83, 0, 0.68, 0.12, metal);
          drum(0, 3.15, 0, 0.4, 0.56, goldLight);
          mesh(new THREE.ConeGeometry(0.64, 0.54, 32), 0, 3.68, 0, paint);
        } else if (i % 5 === 2) {
          plinth(0, 0, 1, 0.68, walnut);
          drum(0, 1.94, 0, 0.08, 2.6, metal);
          ring(0, 2.5, 0, 0.99, 0.135, walnut);
          for (let j = 0; j < 8; j++)
            box(0, 2.5, 0, 0.077, 2.57, 0.08, metal).rotation.z =
              (j * Math.PI) / 8;
          drum(0, 2.5, 0.11, 0.22, 0.25, metal).rotation.x = Math.PI / 2;
        } else if (i % 5 === 3) {
          plinth(0, 0, 1, 0.77, walnut);
          ring(0, 2, 0, 1, 0.26, paint);
          for (let j = 0; j < 4; j++) {
            let a = (j * Math.PI) / 2 + 0.78;
            box(
              Math.cos(a),
              2 + Math.sin(a),
              0,
              0.56,
              0.31,
              0.54,
              stone,
            ).rotation.z = a;
          }
        } else if (i % 5 === 4) {
          box(0, 1.3, 0, 0.32, 2.6, 0.31, walnut);
          ring(0, 2.11, 0, 1.13, 0.12, metal);
          orb(0, 2.11, 0, 0.38, blueLight);
          ring(0, 2.11, 0, 0.91, 0.06, stone).rotation.y = 1;
        } else {
          const hull = mesh(
            new THREE.SphereGeometry(
              1,
              32,
              24,
              0,
              TAU,
              Math.PI / 2,
              Math.PI / 2,
            ),
            0,
            1.04,
            0,
            paint,
          );
          hull.scale.set(1.65, 0.6, 0.68);
          box(0, 0.21, 0, 2.7, 0.42, 0.85, walnut);
          box(0, 0.44, 0, 2.56, 0.045, 0.84, metal);
          drum(0, 2.39, 0, 0.043, 3, walnut);
          for (const sign of [-1, 1]) {
            let shape = new THREE.Shape();
            shape.moveTo(sign * 0.06, 1.2);
            shape.lineTo(sign * (sign > 0 ? 1.43 : 1.17), 1.2);
            shape.quadraticCurveTo(
              sign * 0.51,
              2.3,
              sign * 0.06,
              sign > 0 ? 3.72 : 2.95,
            );
            shape.closePath();
            let sail = mesh(
              new THREE.ShapeGeometry(shape),
              0,
              0,
              0.02,
              sign > 0 ? material(0xfff2dd, "cloth") : paint,
            );
            sail.material.side = THREE.DoubleSide;
            sail.rotation.y = sign * (i % 4) * 0.14;
          }
        }
        for (let j of [-1, 1]) {
          drum(j * 1.96, 1.28, -0.59, 0.077, 2.56, walnut);
          drum(j * 1.96, 2.49, -0.59, 0.14, 0.33, goldLight);
          drum(j * 1.96, 2.72, -0.59, 0.19, 0.12, black);
        }
        if (i === 0) {
          drum(-6, 2, -13, 1, 5.5, stone);
          drum(-6, 4.3, -13, 1.06, 0.55, paint);
          drum(-6, 5.3, -13, 0.72, 1, goldLight);
          mesh(new THREE.ConeGeometry(1.22, 0.85, 24), -6, 6.22, -13, paint);
        }
      } else {
        plinth(0, 0, 1.5, 0.41, black);
        ring(0, 0.47, 0, 1.42, 0.046, signal).rotation.x = Math.PI / 2;
        for (let j of [-1, 1]) {
          box(1.87 * j, 1.98, -0.61, 0.33, 4, 0.42, stone);
          box(1.87 * j, 2.38, -0.36, 0.055, 2.57, 0.055, signal);
        }
        box(0, 4.01, -0.61, 4.1, 0.26, 0.44, black);
        for (let j = -3; j <= 3; j++)
          box(
            j * 0.45,
            4.02,
            -0.37,
            0.26,
            0.045,
            0.06,
            j === 0 ? pink : signal,
          );
        if (i > 2) {
          const body = mesh(
            [
              new THREE.OctahedronGeometry(1),
              new THREE.TorusKnotGeometry(0.79, 0.14, 75, 12),
              new THREE.DodecahedronGeometry(1),
              new THREE.IcosahedronGeometry(1),
              new THREE.ConeGeometry(0.88, 2, 5),
            ][(i - 3) % 5],
            0,
            2,
            0,
            paint,
          );
          body.rotation.z = i * 0.42;
          ring(0, 2, 0, 1.44, 0.025, signal).rotation.y = 0.6;
        }
        if (i === 0) {
          orb(0, 2, 0, 0.87, paint);
          for (let j = 0; j < 3; j++) {
            const h = ring(
              0,
              2,
              0,
              1.2 + j * 0.17,
              0.032,
              j === 1 ? signal : metal,
            );
            h.rotation.set(j * 0.61, 0.4 + i * 0.18, j);
          }
        }
        if (i === 1) {
          drum(0, 1.86, 0, 0.37, 2.13, stone);
          mesh(new THREE.ConeGeometry(0.38, 0.91, 32), 0, 3.38, 0, metal);
          for (let j of [-1, 1]) {
            drum(j * 0.47, 1.43, 0, 0.165, 1.46, paint);
            mesh(
              new THREE.ConeGeometry(0.17, 0.46, 24),
              j * 0.47,
              2.39,
              0,
              metal,
            );
          }
        }
        if (i === 2) {
          box(0, 2, 0, 0.75, 0.76, 0.74, metal);
          for (let j of [-1, 1])
            for (let k = 0; k < 4; k++) {
              box(j * (0.59 + k * 0.29), 2, 0, 0.265, 1.06, 0.08, 0x3254ae);
              box(j * (0.59 + k * 0.29), 2, 0.06, 0.264, 0.023, 0.014, signal);
            }
          ring(0, 2, 0, 1.66, 0.02, signal);
        }
      }
      let plaque = document.createElement("canvas");
      plaque.width = 1024;
      plaque.height = 256;
      let g = plaque.getContext("2d");
      g.fillStyle = moon ? "#111d31" : pier ? "#123436" : "#251f1b";
      g.fillRect(0, 0, 1024, 256);
      g.fillStyle = accent;
      g.font = "bold 33px monospace";
      g.fillText(
        String(i + 1).padStart(2, "0") + "    /    " + names[i].toUpperCase(),
        57,
        69,
      );
      g.fillStyle = "#fffaf2";
      g.font = "78px Georgia";
      g.fillText(i === 0 ? heading : names[i], 54, 180, 897);
      let tex = new THREE.CanvasTexture(plaque);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 8;
      box(0, 0.85, 1.08, 3.21, 0.85, 0.11, metal);
      mesh(
        new THREE.PlaneGeometry(3.15, 0.79),
        0,
        0.85,
        1.144,
        new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }),
      );
      for (let j of [-1, 1])
        box(j * 1.23, 0.32, 1.08, 0.084, 0.62, 0.097, black);
    }
    group = main;
  }
  function tick(ms) {
    requestAnimationFrame(tick);
    if (document.hidden || !root.classList.contains("immersed")) return;
    if (!dirty && !keys.size && (!stars || reduce) && (!water || reduce))
      return;
    if (!dirty && ms - last < (keys.size ? 15 : stars ? 30 : 65)) return;
    let dt = Math.min(0.06, (ms - last) * 0.001);
    last = ms;
    clock += reduce ? 0 : dt * (options.movement === "Subtle" ? 0.32 : 1);
    if (stars) {
      let wide = cam.aspect > 1.2,
        span = wide ? 1.58 : Math.min(1.48, cam.aspect * 2.06);
      cam.position.set(0, 0, 5.3);
      cloud.position.set(wide ? cam.aspect * 1.26 : 0, wide ? 0 : 1.11, 0);
      cloud.rotation.set(
        pitch + hoverY * (reduce ? 0 : 0.16),
        yaw + clock * 0.14 + hoverX * (reduce ? 0 : 0.31),
        0,
      );
      for (let i = 0; i < positions.count; i++) {
        let t = i / positions.count,
          a = i * 2.3999632,
          r = Math.sqrt(1 - (2 * t - 1) ** 2),
          x = r * Math.cos(a),
          y = 2 * t - 1,
          z = r * Math.sin(a),
          u = t * TAU;
        switch (index % 6) {
          case 1:
            x = (0.72 + 0.29 * Math.cos(a)) * Math.cos(u);
            y = (0.72 + 0.29 * Math.cos(a)) * Math.sin(u);
            z = 0.29 * Math.sin(a);
            break;
          case 2:
            x = 0.63 * Math.cos(u * 3 + (i % 2) * Math.PI) + 0.08 * Math.sin(a);
            z = 0.63 * Math.sin(u * 3 + (i % 2) * Math.PI);
            break;
          case 3:
            y = 0.35 * Math.sin(r * 11 + clock);
            break;
          case 4:
            x = Math.cos(u * 3) * (0.7 + 0.25 * Math.cos(a));
            z = Math.sin(u * 3) * (0.7 + 0.25 * Math.cos(a));
            y = 0.74 * Math.sin(u * 2) + 0.2 * Math.sin(a);
            break;
          case 5:
            x = Math.sin(u * 3) * Math.cos(a);
            y = Math.cos(u * 5);
            z = Math.sin(a) * Math.cos(u * 3);
            break;
        }
        let d = Math.max(
          0,
          1 -
            Math.hypot(
              x - (hoverX - (wide ? 0.46 : 0)) * 2,
              y - hoverY * 1.65,
            ) *
              2.7,
        );
        let k =
          span *
          (options.light / 100) ** 0.25 *
          (1 + (reduce ? 0 : 0.047 * Math.cos(a * 3 + clock * 1.8) + 0.38 * d));
        positions.setXYZ(i, k * x, k * y, k * z);
      }
      positions.needsUpdate = true;
    } else {
      let key = (k) => Number(keys.has(k));
      yaw += (key("arrowright") - key("arrowleft")) * dt * 1.75;
      let f =
          (key("w") + key("arrowup") - key("s") - key("arrowdown")) * dt * 3.35,
        l = (key("d") - key("a")) * dt * 3.35;
      px += Math.sin(yaw) * f + Math.cos(yaw) * l;
      pz += -Math.cos(yaw) * f + Math.sin(yaw) * l;
      let scale = Math.max(1, Math.hypot(px, pz) / 6.15);
      px /= scale;
      pz /= scale;
      cam.position.set(px, 1.73, pz);
      cam.rotation.set(-pitch, -yaw, 0, "YXZ");
      target = choose(yaw);
      if (panel.hidden) {
        access.textContent =
          target < 0 ? "Find " + names[index] : "Read " + names[target];
      }
      if (water) water.material.map.offset.x = clock * 0.014;
    }
    renderer.render(scene, cam);
    dirty = false;
  }
  if (!stars && stage.clientWidth > 720) yaw = -0.246;
  open(0);
  tick(0);
}
