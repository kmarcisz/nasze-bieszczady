import * as T from "./three.js";
import { OrbitControls } from "./three.js";
import d from "./outline.js";
const stage = document.querySelector("#stage");
const r = new T.WebGLRenderer({
  antialias: true,
  powerPreference: "low-power",
});
stage.prepend(r.domElement);
r.shadowMap.enabled = true;
r.shadowMap.type = T.PCFSoftShadowMap;
const s = new T.Scene(),
  cam = new T.PerspectiveCamera(41, 1, 0.03, 150),
  ctrl = new OrbitControls(cam, r.domElement);
ctrl.enableDamping = true;
ctrl.maxPolarAngle = Math.PI * 0.491;
ctrl.minDistance = 0.85;
ctrl.maxDistance = 16;
const sky = document.createElement("canvas");
sky.width = 4;
sky.height = 512;
let ctx = sky.getContext("2d"),
  g = ctx.createLinearGradient(0, 0, 0, 512);
g.addColorStop(0, "#abbfc3");
g.addColorStop(0.48, "#f6d4ac");
g.addColorStop(1, "#e6bc99");
ctx.fillStyle = g;
ctx.fillRect(0, 0, 4, 512);
s.background = new T.CanvasTexture(sky);
s.background.colorSpace = T.SRGBColorSpace;
s.fog = new T.FogExp2(0xe4c6ab, 0.032);
s.add(new T.HemisphereLight(0xfff3db, 0xb0a68c, 1.8));
const sun = new T.DirectionalLight(0xffdcaa, 2);
sun.position.set(-7, 10, 6);
sun.target.position.set(1, 0, -3);
s.add(sun, sun.target);
sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024);
Object.assign(sun.shadow.camera, {
  left: -12,
  right: 12,
  top: 12,
  bottom: -12,
});
sun.shadow.normalBias = 0.015;
function mesh(geo, color, x, y, z) {
  let o = new T.Mesh(
    geo,
    new T.MeshStandardMaterial({ color, flatShading: true }),
  );
  o.position.set(x, y, z);
  o.castShadow = o.receiveShadow = true;
  s.add(o);
  return o;
}
function box(x, y, z, w, h, l, c) {
  return mesh(new T.BoxGeometry(w, h, l), c, x, y, z);
}
function bar(a, b, w, l, c) {
  let A = new T.Vector3(...a),
    B = new T.Vector3(...b),
    v = B.clone().sub(A),
    m = A.addScaledVector(v, 0.5),
    o = box(m.x, m.y, m.z, w, v.length(), l, c);
  o.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), v.normalize());
  return o;
}
let seed = 39;
function rand() {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return seed / 4294967296;
}
function rock(x, y, z, w, h, l, c) {
  let m = mesh(new T.IcosahedronGeometry(1, 0), c, x, y, z);
  m.scale.set(w, h, l);
  m.rotation.y = rand() * 6;
  return m;
}
box(0, -0.18, 0, 180, 0.1, 180, 0x638f94);
let shore = mesh(
  new T.CylinderGeometry(1, 1.04, 0.35, 56),
  0x827e54,
  8,
  -0.17,
  1,
);
shore.scale.set(15, 1, 16);
for (let i = 0; i < 130; i++) {
  let x = rand() * 70 - 50,
    z = -rand() * 34 - 4;
  if (((x - 8) / 15) ** 2 + ((z - 1) / 16) ** 2 > 1.05)
    box(x, -0.122, z, rand() * 1.9 + 0.4, 0.008, 0.035, 0xa7bdaf);
}
// Distant layered ridges, with a continuous silhouette rather than isolated peaks.
for (let j = 0; j < 3; j++) {
  let pts = [];
  for (let i = 0; i <= 80; i++) {
    let x = i * 2 - 80;
    pts.push([
      x,
      3 +
        3 * Math.sin(0.13 * x + j) +
        2 * Math.sin(0.29 * x - j) +
        rand() * 1.8 +
        j * 1.3,
    ]);
  }
  let sh = new T.Shape();
  sh.moveTo(-80, -2);
  pts.forEach((p) => sh.lineTo(...p));
  sh.lineTo(80, -2);
  let o = mesh(
    new T.ShapeGeometry(sh),
    [0x687e76, 0x84948d, 0xa2aba1][j],
    0,
    0,
    -34 - j * 7,
  );
  o.castShadow = false;
}
function pine(x, z, h) {
  box(x, h * 0.23, z, h * 0.07, h * 0.46, h * 0.07, 0x655141);
  for (let i = 0; i < 3; i++) {
    let o = mesh(
      new T.ConeGeometry(h * (0.235 - 0.045 * i), h * (0.51 - 0.065 * i), 7),
      [0x324e44, 0x405d4b, 0x52705a][i],
      x,
      h * (0.4 + i * 0.2),
      z,
    );
    o.rotation.y = i * 0.4;
  }
}
for (let i = 0; i < 85; i++) {
  let x = rand() * 47 - 23,
    z = -18 - rand() * 10;
  pine(x, z, 2 + rand() * 4);
}
for (const [x, z, h] of [
  [-4, -6, 3.4],
  [-5, -4, 3.8],
  [8, -5, 4],
  [9, -8, 4.6],
  [-2, -10, 3.2],
  [-4.7, -11, 4],
])
  pine(x, z, h);
// Traditional forest estate: broad cross-gabled wings, quarried stone and oak joinery.
const stone = 0x8f8578,
  oak = 0x614637,
  trim = 0x715442,
  plaster = 0xe1cfab,
  slate = 0x414d50;
function fieldstone(x, y, z, w, h, cols, rows) {
  box(x, y + h / 2, z, w, h, 0.12, 0x7b7368);
  let palette = [0xa99a85, 0x928878, 0xb4a792, 0x9e9181];
  for (let j = 0; j < rows; j++) {
    let start = -w / 2;
    for (let i = 0; start < w / 2 - 0.01; i++) {
      let len = Math.min(
        w / 2 - start,
        (w / cols) * (i === 0 && j % 2 ? 0.52 : 0.84 + rand() * 0.33),
      );
      box(
        x + start + len / 2,
        y + ((j + 0.5) * h) / rows,
        z + 0.065,
        len - 0.012,
        h / rows - 0.018,
        0.032,
        palette[Math.floor(rand() * 4)],
      );
      start += len;
    }
  }
}
function gable(x, z, w, dep, wall, rise, body = plaster) {
  let front = z + dep / 2;
  box(x, wall / 2, z, w, wall, dep, body);
  let sh = new T.Shape();
  sh.moveTo(-w / 2, 0);
  sh.lineTo(w / 2, 0);
  sh.lineTo(0, rise);
  sh.closePath();
  mesh(
    new T.ExtrudeGeometry(sh, { depth: dep, bevelEnabled: false }),
    body,
    x,
    wall,
    z - dep / 2,
  );
  let run = w / 2 + 0.26,
    angle = Math.atan2(rise, w / 2),
    roofY = wall + rise - (run * Math.tan(angle)) / 2;
  for (let side of [-1, 1]) {
    let a = box(
      x + (side * run) / 2,
      roofY,
      z,
      run / Math.cos(angle),
      0.15,
      dep + 0.66,
      slate,
    );
    a.rotation.z = -side * angle;
    for (let i = 1; i < 8; i++) {
      let off = (run * i) / 8;
      box(
        x + side * off,
        wall + rise - off * Math.tan(angle) + 0.09,
        z,
        0.052,
        0.039,
        dep + 0.68,
        0x535c5b,
      );
    }
    bar(
      [x, wall + rise, front + 0.35],
      [x + side * run, wall + rise - run * Math.tan(angle), front + 0.35],
      0.14,
      0.12,
      oak,
    );
  }
  box(x, wall + 0.03, front + 0.075, w, 0.14, 0.13, oak);
  box(x, wall + rise * 0.5, front + 0.08, 0.14, rise, 0.14, oak);
  for (let side of [-1, 1])
    bar(
      [x + side * w * 0.33, wall + 0.1, front + 0.09],
      [x + side * w * 0.12, wall + rise * 0.69, front + 0.09],
      0.105,
      0.12,
      trim,
    );
  return front;
}
function windowBay(x, y, z, w, h) {
  box(x, y, z, w + 0.2, h + 0.22, 0.13, oak);
  let pane = box(x, y, z + 0.081, w, h, 0.04, 0xffcd8b);
  pane.material.emissive.setHex(0xf7a44d);
  pane.material.emissiveIntensity = 0.27;
  for (let i = 1; i < 4; i++)
    box(x + w * (i / 4 - 0.5), y, z + 0.12, 0.035, h, 0.047, trim);
  for (let t of [-0.18, 0.2])
    box(x, y + t * h, z + 0.12, w, 0.043, 0.046, trim);
  box(x, y - h / 2 - 0.12, z + 0.11, w + 0.36, 0.11, 0.21, stone);
}
let cx = 2.45,
  cz = -12.25;
let f = gable(cx, cz, 5.0, 6, 4.15, 2.25);
let lf = gable(-0.9, -12.8, 2.7, 5.35, 2.99, 1.48);
let rf = gable(6.24, -12.45, 3.25, 5.5, 3.5, 1.92, 0xd6c3a0);
for (let [x, z, w, top] of [
  [cx, f, 5, 4.15],
  [-0.9, lf, 2.7, 2.99],
  [6.24, rf, 3.25, 3.5],
]) {
  fieldstone(x, 0.04, z + 0.08, w, 0.79, Math.round(w * 1.9), 4);
  for (let side of [-1, 1])
    box(
      x + side * (w / 2 - 0.085),
      (top + 0.8) / 2,
      z + 0.09,
      0.14,
      top - 0.8,
      0.12,
      trim,
    );
}
windowBay(-0.9, 1.87, lf + 0.09, 1.86, 1.42);
windowBay(6.24, 2, rf + 0.09, 2.32, 1.59);
windowBay(cx, 3.52, f + 0.09, 1.28, 0.78);
for (let side of [-1, 1])
  windowBay(cx + side * 1.62, 1.62, f + 0.09, 1.15, 1.3);
// Recessed double doors under a projecting timber-truss portico.
box(cx, 1.28, f + 0.11, 1.43, 2.32, 0.16, oak);
for (let side of [-1, 1]) {
  let x = cx + side * 0.335;
  box(x, 1.29, f + 0.215, 0.625, 2.14, 0.09, 0x805639);
  windowBay(x, 1.91, f + 0.27, 0.4, 0.57);
  box(x, 0.88, f + 0.28, 0.41, 0.67, 0.06, trim);
  box(cx + side * 0.09, 1.15, f + 0.32, 0.035, 0.2, 0.06, 0xcda96b);
}
let porch = f + 1.94;
box(cx, 0.14, f + 0.95, 3.65, 0.28, 2.28, stone);
for (let i = 0; i < 3; i++)
  box(
    cx,
    0.038 * (3 - i),
    porch + 0.26 + i * 0.26,
    2.29,
    0.076 * (3 - i),
    0.3,
    stone,
  );
for (let side of [-1, 1]) {
  let x = cx + side * 1.52;
  box(x, 0.52, porch, 0.41, 0.81, 0.43, stone);
  box(x, 1.71, porch, 0.23, 1.67, 0.23, oak);
  bar([x, 2.08, porch], [x - side * 0.44, 2.54, porch], 0.12, 0.13, oak);
}
box(cx, 2.54, porch, 3.48, 0.2, 0.21, oak);
for (let side of [-1, 1]) {
  let a = box(cx + side * 0.91, 3.12, (porch + f) / 2, 2.23, 0.14, 2.57, slate);
  a.rotation.z = -side * 0.612;
  bar(
    [cx, 3.76, porch + 0.25],
    [cx + side * 1.83, 2.47, porch + 0.25],
    0.15,
    0.16,
    oak,
  );
}
box(cx, 3.1, porch + 0.2, 0.14, 1.14, 0.13, trim);
for (let side of [-1, 1]) {
  let x = cx + side * 0.93;
  let lantern = box(x, 2.1, f + 0.24, 0.18, 0.35, 0.18, 0xffcb7d);
  lantern.material.emissive.setHex(0xffae48);
  box(x, 2.32, f + 0.24, 0.26, 0.08, 0.26, 0x474341);
  box(x, 1.9, f + 0.24, 0.21, 0.06, 0.21, 0x474341);
}
box(4.27, 3.35, -13.75, 0.85, 6.7, 0.89, stone);
fieldstone(4.27, 4.45, -13.28, 0.87, 2.2, 3, 9);
box(4.27, 6.73, -13.75, 1.02, 0.19, 1.08, 0x655e57);
for (let [x, z, h] of [
  [-3, -12, 5],
  [-4, -13, 6.2],
  [9, -10, 5.1],
  [9.8, -12, 6.1],
  [8.5, -15, 5.4],
])
  pine(x, z, h);
for (let [x, z] of [
  [-0.7, -8.9],
  [5.4, -7.9],
  [6.2, -8.1],
  [7.2, -8.3],
]) {
  rock(x, 0.23, z, 0.48, 0.39, 0.42, 0x607255);
  rock(x + 0.36, 0.18, z, 0.33, 0.28, 0.32, 0x6c7954);
}
for (let i = 0; i < 15; i++) {
  let t = i / 14;
  rock(
    1.0 + 1.45 * t + 0.23 * Math.sin(t * 6),
    0.014,
    2 - 8.25 * t,
    0.47,
    0.065,
    0.31,
    0xb5a48a,
  );
}
for (let i = 0; i < 90; i++) {
  let x = rand() * 13 - 5,
    z = rand() * 10 - 8;
  if (Math.abs(x - 3) < 1.5 || (Math.abs(x) < 1.1 && Math.abs(z) < 1)) continue;
  rock(
    x,
    0.01,
    z,
    0.07 + rand() * 0.13,
    0.07,
    0.09,
    rand() > 0.5 ? 0x928b70 : 0x6b7452,
  );
}
// Actual approved slab proportions, in metres. The sign hangs from two short iron links.
const k = 1.21285 / 769,
  pts = d.pts.map(([x, y]) => new T.Vector2((x - 429) * k, (345.5 - y) * k)),
  outline = new T.Shape(pts),
  geo = new T.ShapeGeometry(outline),
  p = geo.attributes.position,
  uv = geo.attributes.uv;
for (let i = 0; i < p.count; i++)
  uv.setXY(i, 0.5 + p.getX(i) / (778 * k), 0.5 + p.getY(i) / (407 * k));
let tex = new T.TextureLoader().load(
  new URL("oak.jpg", import.meta.url).href,
  () => {
    dirty = true;
    stage.classList.add("ready");
  },
  undefined,
  window.showFallback,
);
tex.colorSpace = T.SRGBColorSpace;
tex.anisotropy = r.capabilities.getMaxAnisotropy();
let face = new T.Mesh(geo, new T.MeshBasicMaterial({ map: tex }));
face.position.set(0, 1.43, 0.043);
s.add(face);
let edge = mesh(
  new T.ExtrudeGeometry(outline, { depth: 0.055, bevelEnabled: false }),
  0x846647,
  0,
  1.43,
  -0.014,
);
box(-0.83, 1.09, 0, 0.145, 2.18, 0.15, 0x66503b);
box(-0.06, 2.08, 0, 1.86, 0.135, 0.16, 0x7a5e42);
bar([-0.82, 1.64, -0.01], [-0.39, 2.04, -0.01], 0.076, 0.09, 0x6d533c);
for (let [x, b] of [
  [-0.34, 1.59],
  [0.39, 1.545],
]) {
  bar([x, 2.02, 0.027], [x, b, 0.027], 0.012, 0.012, 0x454139);
  let bolt = mesh(new T.SphereGeometry(0.016, 10, 6), 0x574b39, x, b, 0.05);
}
const views = {
  Entrance: [
    [-0.59, 1.68, 3.36],
    [0.46, 1.62, -1.18],
  ],
  Lakeside: [
    [-2.0, 2.18, 6.65],
    [1.1, 2.05, -3.25],
  ],
  Detail: [
    [0.03, 1.46, 1.64],
    [0, 1.42, 0],
  ],
};
let dirty = true;
ctrl.addEventListener("change", () => (dirty = true));
let orbit = false;
function preset(name) {
  orbit = false;
  document.querySelector("#pan").textContent = "Panorama";
  cam.position.fromArray(views[name][0]);
  ctrl.target.fromArray(views[name][1]);
  ctrl.update();
}
document
  .querySelectorAll("[data-v]")
  .forEach((b) => (b.onclick = () => preset(b.dataset.v)));
document.querySelector("#pan").onclick = () => {
  orbit = !orbit;
  document.querySelector("#pan").textContent = orbit ? "Pause" : "Panorama";
};
function resize() {
  const w = stage.clientWidth,
    h = stage.clientHeight;
  cam.aspect = w / h;
  cam.fov =
    (180 / Math.PI) *
    (2 *
      Math.atan(
        Math.tan((41 * Math.PI) / 360) * Math.max(1, 1.14 / cam.aspect),
      ));
  cam.updateProjectionMatrix();
  r.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  r.setSize(w, h);
  dirty = true;
}
new ResizeObserver(resize).observe(stage);
resize();
preset("Entrance");
r.shadowMap.autoUpdate = false;
r.shadowMap.needsUpdate = true;
let last = 0;
r.setAnimationLoop((now) => {
  ctrl.autoRotate = orbit;
  ctrl.autoRotateSpeed = 0.8;
  ctrl.update(Math.min(0.05, (now - last) / 1000));
  last = now;
  if (dirty) {
    r.render(s, cam);
    dirty = false;
  }
});
