const stage = document.getElementById("stage"),
  canvas = stage.querySelector("canvas"),
  room = stage.dataset.world === "5";
const root = document.documentElement,
  byId = (id) => document.getElementById(id);
const view = byId("view");
function fallback() {
  root.classList.remove("immersed", "loading");
  view.hidden = true;
}
let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
} catch {
  fallback();
  return;
}
canvas.addEventListener("webglcontextlost", fallback);
const scene = new THREE.Scene(),
  cam = new THREE.PerspectiveCamera(38, 1, 0.1, 200);
const main = new THREE.Group(),
  plaza = new THREE.Group();
scene.add(main, plaza);
let group = main;
renderer.setPixelRatio(Math.min(2, devicePixelRatio));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
const world = +stage.dataset.world,
  night = world === 7 || world === 9 || world === 16;
let seed = 119;
function random() {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
}
function grain(type) {
  const c = document.createElement("canvas");
  c.width = c.height = 512;
  const ctx = c.getContext("2d"),
    pixels = ctx.createImageData(512, 512);
  const a = Float32Array.from({ length: 65536 }, random);
  function noise(x, y) {
    let i = Math.floor(x),
      j = Math.floor(y),
      dx = x - i,
      dy = y - j;
    dx *= dx * (3 - 2 * dx);
    dy *= dy * (3 - 2 * dy);
    const at = (m, n) => a[(m & 255) + 256 * (n & 255)];
    return (
      (at(i, j) * (1 - dx) + at(i + 1, j) * dx) * (1 - dy) +
      (at(i, j + 1) * (1 - dx) + at(i + 1, j + 1) * dx) * dy
    );
  }
  for (let y = 0; y < 512; y++)
    for (let x = 0; x < 512; x++) {
      let u = x / 512,
        v = y / 512,
        f = 0;
      for (let k = 1; k <= 64; k *= 2)
        f += noise(3 * u * k, 3 * v * k) / Math.pow(k, 0.8);
      const t = y + f * 13 + 4 * Math.sin(x * 0.013),
        r = random();
      let l =
        type === "oak"
          ? 126 +
            60 * noise(u * 4, t * 0.36) +
            40 * noise(u * 2, t * 0.09) +
            22 * Math.sin(t * 0.24) +
            r * 24 +
            11 * Math.sin(t * 0.89 + noise(u * 7, v * 3) * 6)
          : type === "stone"
            ? 191 +
              29 * f -
              62 * Math.pow(1 - Math.abs(Math.sin(5 * f + u * 4 + v * 2)), 5) +
              r * 16
            : type === "cloth"
              ? 163 + (x % 4) * 9 + (y % 4) * 9 + r * 29
              : 170 + f * 24 + r * 42 - (r < 0.018 ? 70 : 0);
      let j = (y * 512 + x) * 4;
      pixels.data.set([l, l, l, 255], j);
    }
  ctx.putImageData(pixels, 0, 0);
  const map = new THREE.CanvasTexture(c);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.anisotropy = 4;
  map.colorSpace = THREE.SRGBColorSpace;
  return map;
}
const maps = {},
  mats = {};
function material(color, type = "plaster", metal = 0) {
  const key = color + type + metal;
  if (!mats[key]) {
    const map = (maps[type] ??= grain(type));
    mats[key] = new THREE.MeshStandardMaterial({
      color,
      map,
      bumpMap: map,
      bumpScale: type === "stone" ? 0.035 : type === "cloth" ? 0.024 : 0.065,
      roughnessMap: map,
      roughness: metal ? 0.38 : type === "stone" ? 0.48 : 0.91,
      metalness: metal,
    });
  }
  return mats[key];
}
const wood = material(0xe9a775, "oak"),
  walnut = material(0xa46339, "oak"),
  stone = material(0xfff4df, "stone"),
  metal = material(0xeeb66b, "stone", 0.89),
  black = material(0x28262c, "cloth");
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.06;
const env = new RoomEnvironment(),
  gen = new THREE.PMREMGenerator(renderer);
scene.environment = gen.fromScene(env, 0.03).texture;
scene.environmentIntensity = night ? 0.32 : 0.76;
gen.dispose();
env.dispose();
scene.add(new THREE.HemisphereLight(0xfffaff, 0xa39099, night ? 0.42 : 1.1));
const sun = new THREE.DirectionalLight(
  night ? 0x889aff : 0xffe6cb,
  night ? 1.6 : 3.1,
);
sun.position.set(5, 8, 4);
sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024);
sun.shadow.normalBias = 0.018;
Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8 });
scene.add(sun);
function mesh(g, x, y, z, c) {
  const m = new THREE.Mesh(
    g,
    c?.isMaterial
      ? c
      : material(
          c,
          [0xc48b67, 0xd7a67f, 0x995539, 0x9a543f].includes(c)
            ? "oak"
            : c === 0x36a88e
              ? "cloth"
              : "plaster",
        ),
  );
  m.position.set(x, y, z);
  m.castShadow = m.receiveShadow = true;
  group.add(m);
  return m;
}
function box(x, y, z, w, h, d, c) {
  return mesh(new THREE.BoxGeometry(w, h, d), x, y, z, c);
}
function ball(x, y, z, r, c) {
  return mesh(new THREE.IcosahedronGeometry(r, 1), x, y, z, c);
}
const ink = 0x242b43,
  cream = 0xfff3da,
  lilac = 0x957de2,
  green = 0x36a88e,
  orange = 0xff875e;
function tag() {}
function drum(x, y, z, r, h, mat) {
  return mesh(new THREE.CylinderGeometry(r, r, h, 64), x, y, z, mat);
}
function orb(x, y, z, r, mat) {
  return mesh(new THREE.SphereGeometry(r, 48, 32), x, y, z, mat);
}
function glow(color) {
  return new THREE.MeshBasicMaterial({ color, toneMapped: false });
}
function light(x, y, z, c, power) {
  const l = new THREE.PointLight(c, power, 11);
  l.position.set(x, y, z);
  group.add(l);
}
function ring(x, y, z, r, t, mat) {
  return mesh(new THREE.TorusGeometry(r, t, 12, 100), x, y, z, mat);
}
function leaf(x, y, z, s) {
  const pot = mesh(
    new THREE.CylinderGeometry(0.38, 0.24, 0.68, 36),
    x,
    y + 0.34 * s,
    z,
    stone,
  );
  pot.scale.setScalar(s);
  for (let a = 0; a < 18; a++) {
    const d = a * 2.4,
      t = s * (0.7 + random() * 0.7),
      r = s * (0.12 + random() * 0.43);
    const m = mesh(
      new THREE.SphereGeometry(1, 12, 8),
      x + r * Math.cos(d),
      y + 0.55 * s + t * 0.53,
      z + r * Math.sin(d),
      a % 3 ? 0x30563e : 0x6b8d4c,
    );
    m.scale.set(0.15 * s, t * 0.66, 0.047 * s);
    m.rotation.order = "YXZ";
    m.rotation.y = Math.PI / 2 - d;
    m.rotation.x = (r / s) * 1.7;
  }
}
function frame(x, y, z, w, h, j) {
  const c = document.createElement("canvas");
  c.width = 640;
  c.height = 800;
  const g = c.getContext("2d");
  const pal = [
    ["#e6c8a7", "#a03d21", "#1f3230"],
    ["#ecddbc", "#0c5062", "#f5aa33"],
    ["#c99779", "#381b32", "#f5d9b6"],
  ][j % 3];
  g.fillStyle = pal[0];
  g.fillRect(0, 0, 640, 800);
  g.fillStyle = pal[1];
  g.beginPath();
  g.arc(270 + j * 39, 285, 185, 0, 7);
  g.fill();
  for (let k = 0; k < 28; k++) {
    g.beginPath();
    g.strokeStyle = pal[2];
    g.lineWidth = 8;
    g.arc(j === 1 ? 600 : 120, 770, 110 + k * 14, Math.PI, 2 * Math.PI);
    g.stroke();
  }
  for (let i = 0; i < 22000; i++) {
    g.fillStyle = random() < 0.5 ? "#ffffff20" : "#22110020";
    g.fillRect(random() * 640, random() * 800, 2, 2);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  box(x, y, z, w + 0.13, h + 0.13, 0.15, walnut);
  box(x, y, z + 0.08, w, h, 0.02, stone);
  mesh(
    new THREE.PlaneGeometry(w * 0.85, h * 0.87),
    x,
    y,
    z + 0.1,
    new THREE.MeshStandardMaterial({ map: tex }),
  );
}
function plinth(x, z, r, h, m) {
  drum(x, h / 2, z, r, h, m);
  drum(x, h, z, r + 0.02, 0.055, metal);
}
const goldLight = glow(0xffdf99),
  blueLight = glow(0x7efeff),
  pink = glow(0xe386ff);
const vinyl = world === 16,
  alpine = world === 17;
const options = JSON.parse(stage.dataset.options);
const bronze = material(0xda995a, "stone", 0.75);
metal.color.set(
  { Brass: "#ffc869", Copper: "#d67b52", Steel: "#becbd9" }[options.finish] ||
    "#eeb66b",
);
renderer.toneMappingExposure = (1.06 * options.light) / 100;
if (world >= 20) {
  explore();
  return;
}
const darkDisc = material(0x171620, "stone", 0.22);
function disc(x, y, z, r, paint) {
  drum(x, y, z, r, 0.09, darkDisc);
  for (let i = 0; i < 17; i++)
    ring(
      x,
      y + 0.051,
      z,
      r * (0.34 + i * 0.037),
      0.008,
      material(0x54505b, "stone", 0.36),
    ).rotation.x = Math.PI / 2;
  drum(x, y + 0.055, z, r * 0.305, 0.024, paint);
  drum(x, y + 0.1, z, r * 0.03, 0.1, metal);
}
function spruce(x, y, z, h) {
  drum(x, y + 0.26 * h, z, h * 0.046, 0.55 * h, walnut);
  for (let j = 0; j < 3; j++) {
    const a = h * (0.28 - j * 0.052),
      cy = y + h * (0.42 + j * 0.2);
    mesh(
      new THREE.ConeGeometry(a, h * 0.52, 9),
      x,
      cy,
      z,
      j === 0 ? 0x174941 : 0x326656,
    );
    mesh(
      new THREE.ConeGeometry(a * 0.86, h * 0.46, 9),
      x,
      cy + 0.045 * h,
      z,
      0xf2fdff,
    );
  }
}
function mountain(x, z, w, h) {
  const geo = new THREE.ConeGeometry(w, h, 11, 5, false);
  const attr = geo.attributes.position;
  for (let i = 0; i < attr.count; i++) {
    const u = attr.getX(i),
      v = attr.getY(i),
      q = attr.getZ(i);
    const f = 1 + 0.17 * Math.sin(u * 17 + q * 12 + v * 3);
    attr.setXYZ(i, u * f + v * 0.11, v, q * f);
  }
  geo.computeVertexNormals();
  const m = mesh(geo, x, h * 0.5, z, material(0x607b8e, "plaster"));
  const top = geo.clone();
  top.scale(0.61, 0.61, 0.61);
  mesh(top, x + 0.0215 * h, h * 0.71, z, 0xf5fbff);
}
function chalet(x, y, z) {
  box(x, y + 1, z, 3.4, 2.05, 2.35, walnut);
  for (let j = 0; j < 11; j++)
    box(x, y + 0.1 + j * 0.18, z + 1.18, 3.44, 0.16, 0.1, 0xb24226);
  for (const side of [-1, 1]) {
    const b = box(x + side * 0.99, y + 2.64, z, 2.51, 0.23, 2.91, black);
    b.rotation.z = -side * 0.61;
    box(x + side * 0.99, y + 2.82, z, 2.59, 0.19, 2.93, 0xffffff).rotation.z =
      b.rotation.z;
    box(x + side * 1.04, y + 1.2, z + 1.27, 0.72, 0.9, 0.1, black);
    box(x + side * 1.04, y + 1.2, z + 1.33, 0.6, 0.78, 0.05, goldLight);
    box(x + side * 1.04, y + 1.2, z + 1.37, 0.055, 0.79, 0.05, walnut);
  }
  for (let i = 0; i < 8; i++)
    box(x, y + 2.04 + i * 0.16, z + 1.16, 3.5 - i * 0.43, 0.16, 0.17, wood);
  box(x, y + 0.78, z + 1.29, 0.76, 1.56, 0.12, black);
  box(x + 1.16, y + 3.05, z - 0.45, 0.34, 1.31, 0.5, black);
}
if (vinyl) {
  // A walnut turntable with an aluminium platter, cue arm and two studio monitors.
  box(0, 0.69, 0.6, 7.56, 1.16, 5.8, walnut);
  box(0, 1.31, 0.6, 7.42, 0.14, 5.68, metal);
  box(0, 1.4, 0.6, 7.24, 0.1, 5.5, 0x303038);
  drum(-0.67, 1.55, 0.6, 2.59, 0.25, metal);
  disc(-0.67, 1.76, 0.6, 2.53, 0xff593b);
  drum(2.7, 1.88, -1, 0.44, 0.85, metal);
  box(2.3, 2.33, 0.34, 0.14, 0.15, 3.23, metal).rotation.y = -0.33;
  box(1.77, 2.24, 1.93, 0.44, 0.28, 0.73, 0xf37c43).rotation.y = -0.33;
  for (let j = 0; j < 3; j++)
    drum(2.86, 1.6, 1.55 + j * 0.61, 0.21, 0.28, j ? metal : 0xf66637);
  for (const side of [-1, 1]) {
    const x = side * 3.54;
    box(x, 2.33, -2.84, 2.56, 4.68, 1.8, walnut);
    box(x, 2.33, -1.91, 2.39, 4.48, 0.11, 0x28222a);
    for (const [h, r] of [
      [1.49, 1.01],
      [3.53, 0.57],
    ]) {
      drum(x, h, -1.78, r, 0.15, darkDisc).rotation.x = Math.PI / 2;
      ring(x, h, -1.68, r * 0.86, 0.073, metal);
      orb(x, h, -1.64, 0.43 * r, 0x383740).scale.z = 0.51;
    }
  }
  for (let x = -2; x < 2; x += 0.33)
    box(x, 2.1, -3.41, 0.19, 2.26 + 1.65 * Math.cos(3 * x), 0.2, 0xe89d5f);
} else if (alpine) {
  drum(0, -0.06, 0, 5.51, 0.5, 0xecf9ff);
  mountain(-2.16, -2.58, 2.72, 5.61);
  mountain(0.26, -2.99, 2.33, 4.64);
  mountain(2.8, -2.2, 2.18, 5.97);
  chalet(-0.41, 0.16, 0.49);
  for (const a of [-0.64, -0.15, 0.28, 0.69, 2.45, 2.87, 3.31, 3.92])
    spruce(4.1 * Math.cos(a), 0.1, 3.5 * Math.sin(a), 1.84 + random() * 1.87);
  for (let i = 0; i < 5; i++)
    box(-0.4 + i * 0.13, 0.22, 2.1 + i * 0.62, 1.09, 0.1, 0.43, wood);
} else if (world === 6) {
  // Sunlit exhibition with plaster walls, slats, sculpture and framed prints
  for (let j = 0; j < 12; j++)
    box(-4.95 + j * 0.9, -0.16, 0, 0.895, 0.32, 7, j % 2 ? wood : walnut);
  box(0, 2.7, -3.5, 10.8, 5.4, 0.22, 0xffedd1);
  for (let i = 0; i < 22; i++)
    box(-5.25, 2.66, -3.3 + i * 0.31, 0.23, 5.32, 0.115, walnut);
  for (let i = 0; i < 9; i++)
    box(-4.95 + i * 1.18, 5.35, -1.68, 0.13, 0.15, 3.5, wood);
  for (let i = 0; i < 3; i++) {
    frame((i - 1) * 3.1, 2.88, -3.25, 2.04, 3, i);
    light((i - 1) * 3.1, 4.1, -2, 0xffdb9c, 4);
  }
  plinth(-1.2, 1.15, 1.04, 1.1, stone);
  mesh(
    new THREE.TorusKnotGeometry(0.74, 0.21, 150, 18, 2, 3),
    -1.2,
    2.24,
    1.15,
    metal,
  );
  box(2.35, 0.67, 1.6, 3.1, 0.18, 1, walnut);
  for (let x of [1.1, 3.6]) box(x, 0.33, 1.6, 0.21, 0.66, 0.86, stone);
  leaf(4.32, 0, -1.86, 1.55);
  leaf(-4.2, 0, 2, 1.2);
  tag("Projects", -3, 4.7, -2.7);
  tag("Skills", 3, 4.7, -2.7);
  tag("About", -1.2, 3.8, 1.2);
  tag("Experience", 2.4, 1.2, 1.9);
} else if (world === 7) {
  // Neon atrium
  drum(0, -0.26, 0, 5.3, 0.52, material(0x392a59, "stone"));
  for (let r of [2.1, 4.6, 5.15])
    ring(0, 0.028, 0, r, 0.03, blueLight).rotation.x = Math.PI / 2;
  for (let j = 0; j < 24; j++) {
    let a = j * 0.23 - 1.05,
      x = Math.sin(a) * 4.55,
      z = -Math.cos(a) * 4.55,
      h = 2 + random() * 2.65;
    if (z > 1.1) continue;
    const m = box(x, h / 2, z, 0.86, h, 0.84, black);
    m.rotation.y = -a;
    box(x, h * 0.5, z + 0.45, 0.043, h, 0.05, j % 2 ? pink : blueLight);
  }
  for (let j = 0; j < 4; j++) {
    let q = ring(0, 2.52, -1 - j * 0.53, 2.28, 0.047, j % 2 ? pink : blueLight);
    q.scale.x = 1 + j * 0.095;
  }
  plinth(0, 0, 1.6, 0.5, black);
  mesh(
    new THREE.IcosahedronGeometry(1.23, 0),
    0,
    2.45,
    0,
    new THREE.MeshStandardMaterial({
      color: 0xd2b0ff,
      metalness: 0.94,
      roughness: 0.16,
    }),
  ).rotation.z = 0.45;
  light(-2, 2, 1, 0x21dfff, 42);
  light(2, 2, 1, 0xfe26ee, 40);
  tag("Projects", -3, 2, 0.7);
  tag("Experience", 3, 2, 0.7);
  tag("Skills", 0, 0.5, 3.5);
  tag("About", 0, 4.9, 0);
} else if (world === 8) {
  // Landscape architect's pavilion
  box(0, -0.2, 0, 11, 0.4, 7.6, stone);
  box(
    -1,
    0.03,
    1.43,
    7.7,
    0.1,
    3.8,
    new THREE.MeshStandardMaterial({
      color: 0x4ca8b3,
      metalness: 0.43,
      roughness: 0.15,
      bumpMap: maps.stone,
      bumpScale: 0.1,
    }),
  );
  for (let j = 0; j < 7; j++)
    box(-3.6 + j * 0.97, 0.15, 1.8, 0.78, 0.18, 1, stone);
  box(0, 2.05, -3.38, 10.8, 4.1, 0.33, 0xf2d3aa);
  for (let i = 0; i < 3; i++) {
    const x = i * 3.32 - 3.32;
    box(x, 1, -3.1, 2.46, 2, 0.1, 0x275962);
    orb(x, 2, -3.1, 1.23, 0x275962).scale.z = 0.08;
    for (let a = 0; a < 17; a++) {
      const d = (a * Math.PI) / 16;
      box(
        x + Math.cos(d) * 1.39,
        2 + Math.sin(d) * 1.39,
        -2.91,
        0.31,
        0.26,
        0.46,
        stone,
      ).rotation.z = d;
    }
    for (const sign of [-1, 1]) drum(x + sign * 1.39, 1, -2.91, 0.16, 2, stone);
  }
  for (let i = 0; i < 11; i++) box(-5 + i, 4.2, -2, 0.14, 0.18, 3.3, wood);
  for (const x of [-4.6, -2.8, 2, 4.2]) leaf(x, 0, -1.5, 1.1 + random() * 0.58);
  leaf(4, 0.02, 2.2, 1.75);
  leaf(3.37, 0.04, 2.8, 0.9);
  tag("Experience", -3.2, 3.65, -2.3);
  tag("Projects", 0.15, 2, -2.4);
  tag("Education", 3.5, 3.6, -2.3);
  tag("About", -0.9, 0.75, 2);
} else if (world === 9) {
  // Mechanical orrery
  for (let j = 0; j < 420; j++) {
    const a = random() * 6.28,
      r = 9 + random() * 10;
    ball(
      Math.cos(a) * r,
      random() * 17 - 7,
      Math.sin(a) * r,
      0.009 + random() * 0.022,
      goldLight,
    );
  }
  drum(0, -0.18, 0, 4.8, 0.36, walnut);
  drum(0, 0.05, 0, 4.6, 0.17, black);
  for (let i = 0; i < 64; i++) {
    let a = (i * Math.PI) / 32;
    box(
      Math.sin(a) * 4.36,
      0.16,
      Math.cos(a) * 4.36,
      0.044,
      0.03,
      i % 4 ? 0.18 : 0.44,
      metal,
    ).rotation.y = a;
  }
  plinth(0, 0, 0.93, 0.72, metal);
  drum(0, 1, 0, 0.1, 2.2, metal);
  orb(0, 2.1, 0, 0.94, goldLight);
  light(0, 2.1, 0, 0xffbe68, 50);
  for (let i = 0; i < 4; i++) {
    const r = 1.55 + i * 0.85,
      a = [1.5, 3.48, 4.8, 0.48][i],
      x = Math.cos(a) * r,
      z = Math.sin(a) * r,
      y = 1.33 + 0.29 * i;
    ring(0, y, 0, r, 0.038, metal).rotation.x = Math.PI / 2;
    drum(x, y / 2, z, 0.045, y, metal);
    orb(
      x,
      y,
      z,
      [0.34, 0.52, 0.72, 0.56][i],
      material([0xca7144, 0xa6e6f1, 0x7889ca, 0xb07251][i], "stone", 0.2),
    );
    if (i === 2) ring(x, y, z, 1, 0.095, metal).rotation.x = 1.18;
    tag(["Skills", "Projects", "Education", "Experience"][i], x, y + 0.91, z);
  }
  ring(0, 2.1, 0, 2.36, 0.045, metal).rotation.y = 0.4;
  tag("About", 0, 4.65, 0);
} else if (room) {
  for (let i = 0; i < 18; i++)
    box(
      -4.25 + i * 0.5,
      -0.14,
      0,
      0.495,
      0.28,
      6.5,
      i % 2 ? 0xc48b67 : 0xd7a67f,
    );
  box(0, 2.4, -3.25, 9, 4.8, 0.16, cream);
  box(-4.5, 2.4, 0, 0.16, 4.8, 6.5, 0xa9c3bc);
  box(-4.39, 2.85, 0, 0.1, 2.6, 3.6, 0xa5ddf1);
  for (const z of [-1.8, 0, 1.8]) box(-4.29, 2.85, z, 0.11, 2.85, 0.1, cream);
  for (const y of [1.5, 2.85, 4.2]) box(-4.29, y, 0, 0.12, 0.1, 3.75, cream);
  box(0, 1.39, 0, 5, 0.2, 1.9, 0x995539);
  for (const x of [-2.25, 2.25])
    for (const z of [-0.7, 0.7]) box(x, 0.68, z, 0.15, 1.36, 0.15, ink);
  box(0, 1.91, -0.4, 0.2, 1, 0.15, ink);
  box(0, 2.5, -0.4, 2.6, 1.48, 0.13, ink);
  box(0, 2.5, -0.32, 2.4, 1.28, 0.03, lilac);
  for (let j = 0; j < 5; j++)
    box(-0.45, 2.9 - j * 0.19, -0.28, j % 2 ? 0.65 : 1, 0.06, 0.03, cream);
  box(0, 1.55, 0.47, 1.5, 0.1, 0.52, cream);
  box(0.1, 0.82, 1.73, 1.4, 0.22, 1.18, green);
  box(0.1, 1.4, 2.25, 1.4, 1.4, 0.17, green);
  box(0.1, 0.4, 1.73, 0.22, 0.8, 0.22, ink);
  for (let j = 0; j < 3; j++) {
    box(2.82, 0.56 + j * 1.28, -2.59, 2.5, 0.11, 1, 0x9a543f);
    for (let l = 0; l < 8; l++)
      box(
        1.9 + l * 0.24,
        1 + j * 1.28,
        -2.6,
        0.2,
        0.64 + (l % 3) * 0.12,
        0.7,
        [green, lilac, orange, cream][(l + j) % 4],
      );
  }
  for (let x of [-3, -1.3]) {
    box(x, 3.2, -3.1, 1.37, 1.72, 0.12, ink);
    box(x, 3.2, -3, 1.2, 1.55, 0.1, cream);
    ball(x, 3.35, -2.95, 0.38, x === -3 ? orange : green);
  }
  box(-3, 0.47, 1.7, 0.9, 0.95, 0.9, orange);
  for (let j = 0; j < 7; j++)
    ball(
      -3 + Math.cos(j) * 0.43,
      1.38 + Math.sin(j) * 0.48,
      1.7 + Math.sin(j) * 0.4,
      0.5,
      green,
    );
  tag("Projects", 0, 3.5, 0);
  tag("Education", 2.9, 4.4, -2.4);
  tag("Skills", -3, 2.6, 1.7);
  tag("Experience", 1, 0.6, 2.8);
} else {
  for (let i = 0; i < 150; i++) {
    const a = i * 2.4,
      r = 6 + (i % 8);
    ball(Math.cos(a) * r, (i % 10) - 3, Math.sin(a) * r, 0.026, cream);
  }
  mesh(new THREE.CylinderGeometry(5, 4.2, 1, 12), 0, -0.55, 0, 0x635397);
  mesh(new THREE.CylinderGeometry(5.05, 5, 0.13, 12), 0, 0, 0, 0x6cbaa4);
  box(0, 0.09, 0, 8, 0.06, 1, cream);
  box(0, 0.09, 0, 1, 0.06, 8, cream);
  for (let j = 0; j < 3; j++) {
    const x = -2.35 + j * 2.35;
    box(x, 0.86, -2, 1.95, 1.65, 1.85, [orange, lilac, cream][j]);
    box(x, 1.8, -2, 2.13, 0.25, 2.06, ink);
    for (let l = 0; l < 3; l++)
      box(x + (l - 1) * 0.54, 0.95, -1.05, 0.38, 1.04, 0.05, 0x325078);
  }
  for (let i = 0; i < 9; i++) {
    const a = i * 0.48 - 0.32,
      x = Math.cos(a) * 4.1,
      z = Math.sin(a) * 4.1;
    box(x, 0.58, z, 0.18, 1, 0.18, ink);
    mesh(
      new THREE.ConeGeometry(0.55, 1.7, 7),
      x,
      1.45,
      z,
      i % 2 ? green : 0x207563,
    );
  }
  box(-1.9, 0.8, 1.72, 2.4, 1.6, 0.25, ink);
  box(-1.9, 0.82, 1.9, 2.15, 1.35, 0.05, 0xffba76);
  for (let i = 0; i < 4; i++)
    box(
      1.2 + i * 0.45,
      0.27 + i * 0.22,
      1.68,
      0.35,
      0.54 + i * 0.44,
      0.55,
      [cream, orange, lilac, ink][i],
    );
  ball(0, 1.17, 0.35, 0.29, 0xffc499);
  box(0, 0.65, 0.35, 0.52, 0.62, 0.36, ink);
  tag("Projects", -1.9, 2.08, 1.8);
  tag("Skills", 2, 2.6, 1.8);
  tag("Experience", -2.35, 2.5, -2);
  tag("Education", 2.35, 2.5, -2);
  tag("About", 0, 1.75, 0.35);
}
// Each chapter is a walk to a new exhibit. All printed matter is drawn on physical planes.
const palettes = [
  ["#13294a", "#5ba4ab", "#dffbf2", "#ffce82", "Georgia"],
  ["#e6d0b8", "#bb7754", "#2e2324", "#743b26", "Arial"],
  ["#eee3cf", "#cb9e77", "#29241e", "#86341f", "Georgia"],
  ["#100d27", "#463084", "#f1edff", "#6cfff0", "monospace"],
  ["#d8e8df", "#75b6b1", "#133336", "#155750", "Georgia"],
  ["#151925", "#524034", "#fff0d1", "#f3bb74", "Georgia"],
];
palettes.push(
  ["#211912", "#9a4725", "#fff1cd", "#ffbc77", "Georgia"],
  ["#dbeaf1", "#8fb7bb", "#112d3c", "#984528", "Georgia"],
);
const theme = palettes[vinyl ? 6 : alpine ? 7 : world - 4];
const [bg, glowColor, foreground, signal] =
  {
    Midnight: ["#111423", "#283652", "#f4f5ff", "#9bd9ff"],
    Paper: ["#f9f4e8", "#d5c8ad", "#282318", "#83401c"],
    Dusk: ["#291c38", "#893955", "#fff4dc", "#ffce8b"],
  }[options.backdrop] || theme;
const defaultFont = theme[4];
const face = stage.dataset.face || defaultFont;
root.style.setProperty("--surface", bg);
root.style.setProperty("--ink", foreground);
root.style.setProperty("--signal", stage.dataset.accent || signal);
stage.style.background =
  "radial-gradient(ellipse at 81% 64%," + glowColor + ",transparent 61%)," + bg;
const nav = byId("chapters"),
  links = byId("actions"),
  counter = byId("counter");
const chapters = [];
function chapter(label, title, sub, body, actions = [], photo = null) {
  chapters.push({ label, title, sub, body, actions, photo });
}
const about = byId("About");
const read = (e, s) => e.querySelector(s)?.textContent || "";
const details = document.querySelectorAll("body>section");
chapter(
  "About",
  read(about, "h1"),
  read(about, "small"),
  read(about, "p"),
  [...about.querySelectorAll("a")],
  about.querySelector("img"),
);
for (const block of details) {
  const label = read(block, "h2");
  const entries = [...block.querySelectorAll("article")];
  chapter(label, label, "", "");
  chapters.at(-1).entries = entries;
}
const footer = byId("contact");
chapter(
  "Contact",
  read(footer, "strong"),
  read(footer, "a"),
  [...footer.childNodes]
    .filter((e) => e.nodeType === 3)
    .map((e) => e.textContent)
    .join(" "),
  [...footer.querySelectorAll("a"), ...about.querySelectorAll("a")],
);
const seen = new Set();
chapters.forEach((c, i) => {
  if (seen.has(c.label)) return;
  seen.add(c.label);
  const b = document.createElement("button");
  b.textContent = c.label;
  b.dataset.label = c.label;
  b.onclick = () => visit(i);
  nav.appendChild(b);
});
compactNavigation(nav);
const mobile = () => stage.clientWidth / stage.clientHeight < 1.06;
const panelText = byId("chapterText");
panelText.style.setProperty("--heading", face);
panelText.style.setProperty("--scale", options.typeScale / 100);
if (options.mirrored) root.classList.add("reverse");
let current = 0,
  currentProp = null,
  drag = null,
  yaw = 0,
  tilt = 0,
  zoom = 1,
  flight = 0,
  dir = 1,
  previous = 0,
  rotation = 0,
  raf = 0;
const low =
  options.movement === "Off" ||
  matchMedia("(prefers-reduced-motion: reduce)").matches;
const initial =
  (options.angle * Math.PI) / 180 +
  (vinyl
    ? 0.36
    : alpine
      ? -0.32
      : [0, 0, 0, 0, 0.38, 0.52, 0.37, 0.22, -0.32, 0.14][world]);
function compose() {
  const c = chapters[current];
  panelText.replaceChildren();
  panelText.dataset.section = c.label;
  const label = document.createElement("div");
  label.className = "folioLabel";
  label.textContent =
    String(current + 1).padStart(2, "0") +
    "   /   " +
    (c.entries
      ? c.entries.length + (c.entries.length === 1 ? " entry" : " entries")
      : c.label);
  panelText.append(label);
  const title = document.createElement("h1");
  title.textContent = c.title;
  panelText.append(title);
  if (c.entries) {
    const list = document.createElement("div");
    list.className = "entries";
    for (const card of c.entries) {
      const entry = card.cloneNode(true);
      const a = entry.querySelector("a");
      if (a) a.setAttribute("aria-label", "Visit " + read(card, "h3"));
      if (c.label === "Projects" && c.entries.length > 1) {
        const focus = document.createElement("button");
        focus.className = "project-focus";
        focus.setAttribute("aria-pressed", String(card === c.entries[0]));
        focus.textContent = "Show in scene";
        focus.setAttribute(
          "aria-label",
          "Show " + read(card, "h3") + " in scene",
        );
        focus.onclick = () => {
          for (const btn of list.querySelectorAll(".project-focus"))
            btn.setAttribute("aria-pressed", String(btn === focus));
          engrave({
            label: c.label,
            title: read(card, "h3") || c.title,
            sub: read(card, "b"),
          });
          schedule();
        };
        entry.append(focus);
      }
      list.append(entry);
    }
    panelText.append(list);
  } else {
    if (c.sub) {
      const sub = document.createElement("b");
      sub.textContent = c.sub;
      panelText.append(sub);
    }
    if (c.body) {
      const body = document.createElement("p");
      body.textContent = c.body;
      panelText.append(body);
    }
  }
  links.replaceChildren();
  for (const a of c.actions) {
    const clone = a.cloneNode(true);
    if (clone.protocol === "mailto:") clone.textContent = "Email ↗";
    links.append(clone);
  }
  counter.textContent = current + 1 + " / " + chapters.length;
  byId("live").textContent = c.label + " " + c.title;
  panelText.scrollTop = 0;
  if (!low)
    panelText.animate(
      [
        { opacity: 0.05, transform: "translateY(12px)" },
        { opacity: 1, transform: "none" },
      ],
      { duration: 360 },
    );
  for (const b of nav.children) {
    b.setAttribute("aria-current", String(b.dataset.label === c.label));
    if (b.dataset.label === c.label)
      nav.scrollLeft =
        b.offsetLeft - nav.offsetLeft - nav.clientWidth / 2 + b.clientWidth / 2;
  }
}
const exhibit = new THREE.Group();
scene.add(exhibit);
const sculptures = new Map();
const enamel = material(
  vinyl
    ? 0xdc4d28
    : alpine
      ? 0x197987
      : [
          0, 0, 0, 0, 0x25998a, 0xbd6134, 0xb74923, 0x7940f7, 0x176762,
          0x3a527d,
        ][world],
  "stone",
  0.25,
);
const edge = world === 7 ? blueLight : metal;
const secondary = night ? black : stone;
const detailCanvas = document.createElement("canvas");
detailCanvas.width = 1024;
detailCanvas.height = 576;
const detailTexture = new THREE.CanvasTexture(detailCanvas);
detailTexture.colorSpace = THREE.SRGBColorSpace;
detailTexture.anisotropy = 6;
const inscription = new THREE.MeshBasicMaterial({
  map: detailTexture,
  toneMapped: false,
});
function engrave(chapter) {
  const g = detailCanvas.getContext("2d");
  const mono = chapter.title
    .trim()
    .split(/\s+/)
    .map((s) => s[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
  g.fillStyle = night ? "#171228" : world === 8 ? "#184946" : "#202e37";
  g.fillRect(0, 0, 1024, 576);
  g.fillStyle = night ? "#a998ff" : world === 8 ? "#93c1ad" : "#ffac70";
  const turn = ((current + 1) * 0.7) % 6;
  g.save();
  g.translate(750, 168);
  g.rotate(turn);
  for (let i = 0; i < 24; i++) {
    g.rotate(Math.PI / 12);
    g.fillRect(80, -6, 120 + i, 12);
  }
  g.restore();
  g.fillStyle = "#fff7dc";
  g.font = "bold 26px monospace";
  g.fillText("N°  " + String(current).padStart(2, "0"), 50, 67);
  g.font = "bold 140px Georgia";
  g.fillText(mono, 44, 240);
  g.font = "bold 64px Arial";
  g.fillText(chapter.title, 50, 441, 920);
  g.font = "28px monospace";
  g.fillText((chapter.sub || chapter.label).slice(0, 64), 52, 518, 910);
  detailTexture.needsUpdate = true;
}

function special(label) {
  if (vinyl) {
    if (label === "Projects") {
      box(-0.7, 2.76, 0, 4.78, 4.78, 0.21, walnut);
      mesh(new THREE.PlaneGeometry(4.5, 2.54), -0.7, 2.78, 0.12, inscription);
      const old = group;
      group = new THREE.Group();
      old.add(group);
      disc(0, 0, 0, 2.36, 0xe64c27);
      group.position.set(1.3, 2.72, -0.24);
      group.rotation.x = Math.PI / 2;
      group = old;
    } else if (label === "Experience") {
      for (let j = 0; j < 13; j++) {
        const h = 1 + Math.abs(Math.cos(0.8 * j)) * 3.4;
        box(-3.6 + j * 0.6, h / 2, 0, 0.4, h, 0.91, j % 2 ? metal : enamel);
        box(-3.6 + j * 0.6, h + 0.2, 0, 0.4, 0.2, 0.91, 0xff7930);
      }
    } else if (label === "Skills") {
      box(0, 2.42, 0, 6.5, 4.24, 0.94, darkDisc);
      for (let i = 0; i < 7; i++) {
        const x = -2.65 + i * 0.88;
        box(x, 2.32, 0.5, 0.075, 2.92, 0.08, stone);
        box(
          x,
          1.29 + Math.sin(i * 2) + 1,
          0.75,
          0.56,
          0.36,
          0.41,
          i % 2 ? metal : 0xe76128,
        );
        orb(x, 4, 0.54, 0.16, edge);
      }
    } else if (label === "Languages") {
      const arch = mesh(
        new THREE.TorusGeometry(2.41, 0.23, 12, 48, Math.PI),
        0,
        2.3,
        0,
        metal,
      );
      for (const d of [-1, 1]) {
        box(d * 2.39, 2.08, 0, 0.25, 1, 0.35, metal);
        for (let j = 0; j < 3; j++)
          drum(
            d * (1.75 + j * 0.35),
            1.63,
            0,
            1.13 - j * 0.08,
            0.45,
            [black, enamel, metal][j],
          ).rotation.z = Math.PI / 2;
      }
    } else if (label === "Contact") {
      plinth(0, 0, 1.53, 0.24, metal);
      drum(0, 1.19, 0, 0.14, 2.13, black);
      box(0, 1.85, 0, 2.57, 0.2, 0.35, metal);
      for (let s of [-1, 1]) box(s * 1.19, 2.81, 0, 0.22, 2.03, 0.25, metal);
      drum(0, 3.54, 0, 0.94, 2.26, metal);
      for (const t of [2.44, 4.64]) orb(0, t, 0, 0.94, metal).scale.y = 0.64;
      for (let j = 0; j < 7; j++)
        ring(0, 2.64 + j * 0.29, 0, 0.95, 0.083, black).rotation.x =
          Math.PI / 2;
    } else return false;
    return true;
  }
  if (alpine) {
    if (label === "Projects") {
      box(0, 2.65, 0, 5.7, 3.6, 0.3, wood);
      mesh(new THREE.PlaneGeometry(5.3, 2.99), 0, 2.67, 0.18, inscription);
      for (const x of [-2.15, 2.15]) box(x, 0.48, 0, 0.25, 1.1, 0.26, walnut);
      box(0, 4.56, 0, 6.07, 0.25, 0.65, stone);
    } else if (label === "Experience") {
      mountain(-1.56, 0, 2.36, 3.55);
      mountain(0.4, 0, 2.61, 4.94);
      mountain(2.25, 0, 1.29, 2.46);
      drum(0.89, 5.71, 0, 0.044, 1.51, black);
      box(1.56, 6.12, 0, 1.33, 0.68, 0.08, 0xdf4422);
    } else if (label === "Skills") {
      drum(0, 2.2, 0, 2.63, 0.64, metal).rotation.x = Math.PI / 2;
      drum(0, 2.2, 0.36, 2.41, 0.09, stone).rotation.x = Math.PI / 2;
      for (let j = 0; j < 32; j++) {
        const a = (j * Math.PI) / 16;
        box(
          Math.sin(a) * 2.13,
          2.2 + Math.cos(a) * 2.13,
          0.45,
          0.055,
          j % 4 ? 0.24 : 0.49,
          0.08,
          black,
        ).rotation.z = -a;
      }
      for (let i = 0; i < 2; i++) {
        const dir = i ? 1 : -1;
        mesh(
          new THREE.ConeGeometry(0.46, 2.1, 4),
          dir * 0.47,
          2.2 + dir * 0.9,
          0.59,
          i ? 0xe84422 : black,
        ).rotation.z = i ? -0.48 : Math.PI - 0.48;
      }
    } else if (label === "Contact") {
      box(0, 2.48, 0, 3.95, 3.12, 2.43, 0xcf3421);
      box(0, 3.07, 0, 4.05, 1.63, 2.51, 0x264350);
      for (let i = -1; i <= 1; i++)
        box(i * 1.32, 3.05, 1.28, 0.1, 1.71, 0.06, metal);
      box(0, 4.05, 0, 4.3, 0.22, 2.7, stone);
      box(0, 4.78, 0, 0.14, 1.42, 0.2, black);
      box(0, 5.4, 0, 8, 0.1, 0.13, black).rotation.z = 0.12;
    } else return false;
    return true;
  }
  return false;
}
function make(label) {
  if (sculptures.has(label)) return sculptures.get(label);
  group = new THREE.Group();
  sculptures.set(label, group);
  exhibit.add(group);
  if (special(label)) {
  } else if (label === "Projects" && world === 5) {
    box(0, 2.85, 0, 6.7, 4.1, 0.32, black);
    mesh(new THREE.PlaneGeometry(6.34, 3.57), 0, 2.96, 0.19, inscription);
    box(0, 0.67, 0, 0.48, 1.28, 0.5, metal);
    box(0, 0.12, 0, 2.4, 0.16, 1.52, black);
    box(0, 0.16, 1.78, 4.6, 0.25, 1.32, black);
    for (let i = 0; i < 12; i++)
      for (let j = 0; j < 3; j++)
        box(
          -2 + i * 0.36,
          0.33,
          1.4 + 0.36 * j,
          0.31,
          0.1,
          0.31,
          j === 1 && i === 0 ? enamel : stone,
        );
  } else if (label === "Projects" && world === 9) {
    orb(0, 2.72, 0, 2.19, enamel);
    for (let i = 0; i < 4; i++)
      ring(0, 2.72, 0, 2.7 + i * 0.2, 0.046, metal).rotation.set(
        1.27,
        0.55,
        0.2,
      );
    for (let j = 0; j < 3; j++)
      orb(-2.93 + j * 2.91, 1 + j * 1.88, 0.9, 0.48, metal);
    mesh(new THREE.PlaneGeometry(3.5, 1.97), 0, 2.76, 2.25, inscription);
  } else if (label === "Projects" && world === 7) {
    for (let i = 0; i < 6; i++) {
      const w = 6.36 + i * 0.25,
        h = 3.84 + i * 0.19;
      for (let j of [-1, 1]) {
        box(
          (j * w) / 2,
          2.85,
          -0.45 * i,
          0.055,
          h,
          0.055,
          i % 2 ? blueLight : pink,
        );
        box(
          0,
          2.85 + (j * h) / 2,
          -0.45 * i,
          w,
          0.055,
          0.055,
          i % 2 ? blueLight : pink,
        );
      }
    }
    mesh(new THREE.PlaneGeometry(6, 3.375), 0, 2.85, 0.12, inscription);
  } else if (label === "Projects" && world === 8) {
    for (const sign of [-1, 1]) {
      drum(sign * 2.52, 1.4, 0, 0.3, 2.8, stone);
      drum(sign * 2.52, 2.79, 0, 0.46, 0.22, stone);
    }
    const arch = mesh(
      new THREE.TorusGeometry(2.52, 0.31, 18, 80, Math.PI),
      0,
      2.83,
      0,
      stone,
    );
    mesh(new THREE.PlaneGeometry(4.27, 2.4), 0, 2.5, 0, inscription);
    leaf(-2.31, 0, 1.3, 1.1);
    leaf(2.6, 0, 0.9, 0.75);
  } else if (label === "Projects" && world === 4) {
    box(0, 2.9, -0.15, 6.5, 3.9, 0.24, walnut);
    mesh(new THREE.PlaneGeometry(6.2, 3.49), 0, 2.9, 0, inscription);
    for (const x of [-2.4, 2.4]) box(x, 0.52, -0.15, 0.24, 1.04, 0.24, walnut);
    for (let j = 0; j < 5; j++)
      mesh(
        new THREE.ConeGeometry(0.55, 1.12 + 0.26 * j, 9),
        j - 2,
        0.63,
        1.7,
        green,
      );
  } else if (label === "Projects") {
    // Model of an archive of staggered framed editions
    for (let i = 0; i < 3; i++) {
      const edition = new THREE.Group(),
        parent = group;
      group = edition;
      if (i === 1) {
        box(0, 0, 0, 3.74, 2.18, 0.13, metal);
        mesh(new THREE.PlaneGeometry(3.6, 2.025), 0, 0, 0.08, inscription);
      } else frame(0, 0, 0, 2.95, 3.96, i);
      for (let j = 0; j < 2; j++)
        box(-0.84, -2.28 - j * 0.19, 0.02, 1.21 - j * 0.36, 0.065, 0.08, edge);
      group = parent;
      group.add(edition);
      edition.position.set(
        (i - 1) * 2.18,
        2.91 - 0.45 * Math.abs(i - 1),
        -Math.abs(i - 1) * 1.25,
      );
      edition.rotation.y = (1 - i) * 0.54;
    }
  } else if (label === "Experience") {
    for (let i = 0; i < 7; i++) {
      const h = 0.45 + i * 0.59,
        x = (i - 3) * 0.96;
      box(x, h / 2, 0, 0.89, h, 2.3, i % 2 ? secondary : enamel);
      box(x, h + 0.04, 0, 0.91, 0.07, 2.34, edge);
    }
    orb(2.86, 4.76, 0, 0.72, metal);
  } else if (label === "Skills") {
    orb(0, 2.76, 0, 0.88, metal);
    for (let i = 0; i < 5; i++) {
      const m = ring(0, 2.8, 0, 2.3, 0.087, i % 2 ? edge : enamel);
      m.rotation.set(0.18 + i * 0.46, 0.44 * i, 0.6);
      const v = new THREE.Vector3(2.3, 0, 0).applyEuler(m.rotation);
      orb(v.x, v.y + 2.8, v.z, 0.29, i % 2 ? metal : stone);
    }
  } else if (label === "Education") {
    for (let i = 0; i < 6; i++) {
      const a = i * 0.19 - 0.48,
        cover = [enamel, walnut, black][i % 3];
      for (const s of [-1, 1])
        box(
          0,
          0.42 + i * 0.62 + s * 0.25,
          0,
          4.45,
          0.085,
          3.04,
          cover,
        ).rotation.y = a;
      box(0, 0.42 + i * 0.62, 0, 4.32, 0.44, 2.93, stone).rotation.y = a;
      box(
        Math.sin(a) * 1.49,
        0.42 + i * 0.62,
        Math.cos(a) * 1.49,
        4.45,
        0.51,
        0.11,
        cover,
      ).rotation.y = a;
      for (const x of [-1.81, -1.65, 1.65, 1.81])
        box(
          Math.sin(a) * 1.56 + x * Math.cos(a),
          0.42 + i * 0.62,
          Math.cos(a) * 1.56 - x * Math.sin(a),
          0.055,
          0.48,
          0.065,
          metal,
        ).rotation.y = a;
    }
    orb(0, 4.46, 0, 0.68, edge);
  } else if (label === "Contact") {
    const paper = box(0, 2.5, 0, 5.6, 3.6, 0.52, secondary);
    for (const d of [-1, 1]) {
      box(d * 1.3, 3, 0.32, 3.29, 0.089, 0.08, edge).rotation.z = d * 0.61;
      box(d * 1.78, 1.52, 0.32, 2.48, 0.059, 0.08, edge).rotation.z = d * 0.69;
    }
    const seal = drum(0, 2.08, 0.39, 0.53, 0.16, enamel);
    seal.rotation.x = Math.PI / 2;
    ring(0, 2.08, 0.49, 0.4, 0.04, metal);
  } else if (label === "Languages") {
    // Two enamel speech bubbles, sized for the whole section.
    for (const [x, y, z, mat] of [
      [-0.88, 3.46, -0.38, enamel],
      [1.1, 2.05, 0.96, secondary],
    ]) {
      const shape = new THREE.Shape();
      shape.moveTo(-1.5, -1.05);
      shape.lineTo(-1.5, -1.78);
      shape.lineTo(-0.54, -1.05);
      shape.lineTo(1.65, -1.05);
      shape.quadraticCurveTo(2.15, -1.05, 2.15, -0.55);
      shape.lineTo(2.15, 0.68);
      shape.quadraticCurveTo(2.15, 1.23, 1.57, 1.23);
      shape.lineTo(-1.66, 1.23);
      shape.quadraticCurveTo(-2.14, 1.23, -2.14, 0.68);
      shape.lineTo(-2.14, -0.56);
      shape.quadraticCurveTo(-2.14, -1.05, -1.5, -1.05);
      mesh(
        new THREE.ExtrudeGeometry(shape, {
          depth: 0.44,
          bevelThickness: 0.11,
          bevelSize: 0.11,
          bevelSegments: 5,
        }),
        x,
        y,
        z,
        mat,
      );
      for (let j = -1; j <= 1; j++)
        orb(x + j * 0.8, y + 0.09, z + 0.59, 0.2, edge);
    }
  } else if (label === "Awards") {
    plinth(0, 0, 1.54, 0.71, black);
    drum(0, 1.28, 0, 0.24, 1.3, metal);
    mesh(
      new THREE.LatheGeometry(
        [
          [0, 1.73],
          [0.58, 1.75],
          [1.28, 2.46],
          [1.49, 4.36],
          [1.32, 4.36],
          [1.1, 2.5],
          [0, 1.91],
        ].map((a) => new THREE.Vector2(...a)),
        56,
      ),
      0,
      0,
      0,
      metal,
    );
    for (const dx of [-1, 1]) ring(dx * 1.61, 3.29, 0, 0.83, 0.14, metal);
    ring(0, 4.36, 0, 1.44, 0.09, edge).rotation.x = Math.PI / 2;
  } else if (label === "Certifications") {
    box(0, 2.65, 0, 5.65, 4.28, 0.42, metal);
    box(0, 2.65, 0.23, 5.3, 3.94, 0.07, stone);
    for (let i = 0; i < 6; i++)
      box(
        0,
        3.96 - i * 0.4,
        0.29,
        i === 0 ? 2.14 : i === 5 ? 1 : 3.98,
        i === 0 ? 0.2 : 0.065,
        0.03,
        walnut,
      );
    for (const sign of [-1, 1])
      box(1.68 + sign * 0.27, 0.95, 0.34, 0.51, 1.76, 0.13, enamel).rotation.z =
        sign * 0.3;
    drum(1.68, 1.55, 0.58, 0.73, 0.3, metal).rotation.x = Math.PI / 2;
    ring(1.68, 1.55, 0.75, 0.56, 0.06, edge);
  } else {
    for (let j = 0; j < 5; j++) {
      let m = box(
        0,
        0.61 + j * 0.78,
        0,
        3.85,
        0.38,
        3.85,
        j % 2 ? enamel : metal,
      );
      m.rotation.y = j * 0.35;
    }
  }
  group = main;
  return sculptures.get(label);
}
group = plaza;
for (let j = 0; j < 3; j++)
  drum(
    0,
    -0.42 - j * 0.28,
    0,
    5.85 + j * 0.25,
    0.27,
    j === 1 ? edge : night ? black : stone,
  );
const bases = new THREE.Group();
plaza.add(bases);
group = bases;
for (let j = 0; j < 2; j++)
  drum(0, -0.17 + j * 0.13, 0, 3.8 - j * 0.22, 0.14, j ? secondary : edge);
if (alpine) {
  for (let i = 0; i < 13; i++) {
    const a = 0.23 + i * 0.22;
    spruce(
      Math.cos(a) * 4.52,
      -0.27,
      -Math.sin(a) * 4.52,
      1.2 + random() * 2.5,
    );
  }
} else if (vinyl) {
  for (let i = 0; i < 23; i++) {
    let x = (i - 11) * 0.36;
    box(
      x,
      1.42,
      -3.55,
      0.27,
      1.5 + random() * 3.5,
      0.37,
      i % 3 ? walnut : metal,
    );
  }
} else if (world === 6 || world === 8 || world === 5) {
  for (const sign of [-1, 1]) {
    leaf(sign * 3.65, -0.36, -2.45, 1.6);
    leaf(sign * 4.24, -0.36, -1.43, 0.96);
  }
  for (let i = -6; i <= 6; i++)
    box(i * 0.69, 2.56, -3.7, 0.23, 5.84, 0.22, world === 8 ? stone : walnut);
} else if (world === 7 || world === 9) {
  for (let j = 0; j < 4; j++)
    ring(
      0,
      2.9,
      -1.7 - j * 0.68,
      3.64 + j * 0.32,
      0.025,
      j % 2 ? edge : world === 7 ? pink : metal,
    );
} else {
  for (let j = 0; j < 10; j++) {
    const a = j * 0.34;
    mesh(
      new THREE.ConeGeometry(0.73, 2 + random() * 2, 8),
      Math.cos(a) * 4,
      1,
      -Math.sin(a) * 4,
      green,
    );
  }
}
group = main;
// A portrait is mounted in the scene only when its owner enables it.
const portrait = chapters[0].photo;
if (portrait) {
  const panel = new THREE.Group();
  main.add(panel);
  function mount() {
    const t = new THREE.Texture(portrait);
    t.colorSpace = THREE.SRGBColorSpace;
    t.needsUpdate = true;
    const circle = stage.dataset.round === "true";
    const m = new THREE.Mesh(
      circle
        ? new THREE.CircleGeometry(1.35, 72)
        : new THREE.PlaneGeometry(2.7, 2.7),
      new THREE.MeshBasicMaterial({ map: t, toneMapped: false }),
    );
    panel.add(m);
    const border = new THREE.Mesh(
      circle
        ? new THREE.CircleGeometry(1.44, 72)
        : new THREE.PlaneGeometry(2.87, 2.87),
      metal,
    );
    border.position.z = -0.05;
    panel.add(border);
    panel.position.set(
      alpine ? -4.25 : vinyl ? -3.32 : -1.95,
      alpine ? 2.1 : 2.48,
      3.38,
    );
    panel.rotation.y = alpine ? -0.23 : 0.24;
    panel.rotation.x = -0.22;
    panel.scale.setScalar(Number(stage.dataset.size || 66) / 66);
    schedule();
  }
  if (portrait.complete && portrait.naturalWidth) mount();
  else portrait.addEventListener("load", mount);
}
function select() {
  const c = chapters[current];
  main.visible = current === 0;
  exhibit.visible = bases.visible = !main.visible;
  if (currentProp) currentProp.visible = false;
  const first = c.entries?.[0];
  engrave(
    first
      ? {
          title: read(first, "h3") || c.title,
          sub: read(first, "b"),
          label: c.label,
        }
      : c,
  );
  currentProp = current === 0 ? null : make(c.label);
  if (currentProp) currentProp.visible = true;
  compose();
}
function visit(to, direction = to > current ? 1 : -1) {
  current = (to + chapters.length) % chapters.length;

  yaw = 0;
  tilt = 0;
  zoom = 1;
  dir = direction;
  flight = low ? 0 : options.movement === "Subtle" ? 0.46 : 1;
  select();
  schedule();
}
function step(d) {
  visit(current + d, d);
}
function schedule() {
  if (!raf) raf = requestAnimationFrame(draw);
}
function draw(now) {
  raf = 0;
  const dt = Math.min(0.065, (now - previous) / 1000);
  previous = now;
  const w = stage.clientWidth,
    h = stage.clientHeight;
  if (w < 2 || h < 2) return;
  if (
    canvas.width !== Math.floor(w * renderer.getPixelRatio()) ||
    canvas.height !== Math.floor(h * renderer.getPixelRatio())
  )
    renderer.setSize(w, h, false);
  const vertical = mobile(),
    ratio = w / h;
  flight = Math.max(0, flight - dt * 1.64);
  const k = flight ** 3,
    offset = dir * k;
  cam.aspect = ratio;
  cam.updateProjectionMatrix();
  cam.position.set(offset * 1.75, 0, 16 + 2.7 * k);
  cam.lookAt(0, 0, 0);
  const vh = 2 * 16 * Math.tan((cam.fov * Math.PI) / 360),
    vw = vh * ratio;
  const scale =
    ((vertical
      ? Math.min(vw * 0.066, vh * 0.042)
      : Math.min(vw * 0.0365, vh * 0.077)) *
      zoom *
      options.sceneScale) /
    100;
  const x = vertical ? 0 : vw * (options.mirrored ? -0.225 : 0.225),
    y = vertical ? vh * 0.212 : 0;
  for (const g of [main, exhibit, plaza]) {
    g.scale.setScalar(scale);
    g.rotation.order = "XYZ";
    g.rotation.x =
      (current === 0
        ? vinyl
          ? 0.58
          : alpine
            ? 0.29
            : [0, 0, 0, 0, 0.51, 0.43, 0.32, 0.27, 0.32, 0.44][world]
        : 0.24) + tilt;
    g.rotation.y =
      (current === 0
        ? -initial
        : (world === 7 ? -0.19 : -0.28) - (options.angle * Math.PI) / 180) +
      yaw +
      offset * 0.88 +
      (currentProp && g === exhibit ? Math.sin(current * 2) * 0.12 : 0);
    g.position.set(
      x + offset * vw * 0.33,
      y - scale * (current === 0 ? 1.74 : 2.18),
      0,
    );
  }
  sun.position.set(x + 5, y + 8, 5);
  sun.target.position.set(x, y, 0);
  sun.target.updateMatrixWorld();
  renderer.render(scene, cam);
  if (flight > 0) schedule();
}
let startX = 0,
  startY = 0,
  lastWheel = 0;
canvas.onpointerdown = (e) => {
  drag = [e.clientX, e.clientY];
  startX = e.clientX;
  startY = e.clientY;
  canvas.setPointerCapture(e.pointerId);
};
canvas.onpointermove = (e) => {
  if (!drag) return;
  yaw += (e.clientX - drag[0]) * 0.009;
  if (!current && [5, 6, 8].includes(world))
    yaw = Math.max(-1.29 + initial, Math.min(0.48 + initial, yaw));
  tilt = Math.max(-0.29, Math.min(0.63, tilt + (e.clientY - drag[1]) * 0.006));
  drag = [e.clientX, e.clientY];
  schedule();
};
canvas.onpointerup = (e) => {
  if (Math.hypot(startX - e.clientX, startY - e.clientY) < 6) step(1);
  drag = null;
};
canvas.onlostpointercapture = () => (drag = null);
canvas.onwheel = (e) => {
  if (Math.abs(e.deltaY) < 10 || e.ctrlKey) return;
  e.preventDefault();
  const t = performance.now();
  if (t - lastWheel > 650) {
    lastWheel = t;
    step(Math.sign(e.deltaY));
  }
};
byId("next").onclick = () => step(1);
byId("prev").onclick = () => step(-1);
byId("plus").onclick = () => {
  zoom = Math.min(1.55, zoom + 0.15);
  schedule();
};
byId("minus").onclick = () => {
  zoom = Math.max(0.6, zoom - 0.15);
  schedule();
};
byId("reset").onclick = () => {
  zoom = 1;
  tilt = yaw = 0;
  schedule();
};
view.onclick = () => {
  root.classList.toggle("immersed");
  view.textContent = root.classList.contains("immersed")
    ? "Text view"
    : "Return to 3D";
  window.scrollTo(0, 0);
  schedule();
};
window.addEventListener("keydown", (e) => {
  if (
    !root.classList.contains("immersed") ||
    ((e.key === "ArrowDown" || e.key === "ArrowUp") &&
      panelText.contains(e.target))
  )
    return;
  if (["ArrowLeft", "ArrowRight", "ArrowDown", "ArrowUp"].includes(e.key)) {
    e.preventDefault();
    step(["ArrowLeft", "ArrowUp"].includes(e.key) ? -1 : 1);
  }
});
root.classList.remove("loading");
root.classList.add("immersed");
new ResizeObserver(() => {
  schedule();
}).observe(stage);
select();
schedule();

function compactNavigation(nav) {
  const menu = document.createElement("select");
  menu.id = "sectionPicker";
  menu.setAttribute("aria-label", "Portfolio section");
  const items = Array.from(nav.querySelectorAll("button"));
  items.forEach((b, i) =>
    menu.add(new Option(i + 1 + " / " + b.textContent, String(i))),
  );
  menu.onchange = () => items[menu.selectedIndex]?.click();
  menu.onkeydown = (e) => e.stopPropagation();
  nav.after(menu);
  const sync = () => {
    let i = items.findIndex((b) => b.getAttribute("aria-current") === "true");
    if (i >= 0) menu.selectedIndex = i;
  };
  new MutationObserver(sync).observe(nav, {
    subtree: true,
    attributes: true,
    attributeFilter: ["aria-current"],
  });
  const style = document.createElement("style");
  style.textContent =
    "#sectionPicker{display:none}@media(max-width:920px){html.immersed #museum #chapters{display:none!important}#museum #sectionPicker{display:block;position:absolute;left:4%;top:13px;max-width:calc(94% - 120px);width:206px;border-radius:22px;background:#11192bea;border:1px solid #ffffff4f;color:white;font:600 14px Arial;padding:10px 12px;z-index:3}}";
  document.head.append(style);
}
