import * as T from "./three.js";
import { OrbitControls } from "./three.js";
import d from "./outline.js";
const stage = document.querySelector("#stage");
const r = new T.WebGLRenderer({ antialias: true, alpha: true });
stage.prepend(r.domElement);
const scene = new T.Scene(),
  camera = new T.PerspectiveCamera(32, 1, 0.1, 500),
  controls = new OrbitControls(camera, r.domElement);
controls.enableDamping = true;
controls.minDistance = 10;
controls.maxDistance = 420;
const [x, y, X, Y] = d.crop,
  k = 47.75 / (815 - 46),
  pts = d.pts.map(
    ([u, v]) => new T.Vector2((u - (X + x) / 2) * k, ((Y + y) / 2 - v) * k),
  ),
  shape = new T.Shape(pts),
  geom = new T.ShapeGeometry(shape),
  p = geom.attributes.position,
  uv = geom.attributes.uv;
for (let i = 0; i < p.count; i++)
  uv.setXY(i, 0.5 + p.getX(i) / ((X - x) * k), 0.5 + p.getY(i) / ((Y - y) * k));
const texture = new T.TextureLoader().load(
  new URL("oak.jpg", import.meta.url).href,
  () => {
    dirty = true;
    stage.classList.add("ready");
  },
  undefined,
  window.showFallback,
);
texture.colorSpace = T.SRGBColorSpace;
texture.anisotropy = r.capabilities.getMaxAnisotropy();
scene.add(
  new T.Mesh(
    geom,
    new T.MeshBasicMaterial({
      map: texture,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    }),
  ),
);
const edge = new T.Mesh(
  new T.ExtrudeGeometry(shape, { depth: 1.5, bevelEnabled: false }),
  new T.MeshStandardMaterial({ color: 0x816449, roughness: 1 }),
);
edge.position.z = -1.51;
scene.add(edge, new T.HemisphereLight(0xfff4e1, 0x9a8068, 2));
const light = new T.DirectionalLight(0xffffff, 2);
light.position.set(-16, 25, 35);
scene.add(light);
let dirty = true;
controls.addEventListener("change", () => (dirty = true));
let view = "Face";
function fit(v) {
  view = v;
  controls.target.set(0, 0, 0);
  const dist = Math.max(51, 94 / camera.aspect);
  camera.up.set(0, 1, 0);
  camera.position.copy(
    new T.Vector3(...(v === "Face" ? [0, 0, 1] : [-0.065, -0.48, 1]))
      .normalize()
      .multiplyScalar(dist),
  );
  controls.update();
}
function resize() {
  r.setPixelRatio(Math.min(devicePixelRatio, 2));
  r.setSize(stage.clientWidth, stage.clientHeight);
  camera.aspect = stage.clientWidth / stage.clientHeight;
  camera.updateProjectionMatrix();
  fit(view);
}
new ResizeObserver(resize).observe(stage);
resize();
document
  .querySelectorAll("[data-view]")
  .forEach((b) => (b.onclick = () => fit(b.dataset.view)));
r.setAnimationLoop(() => {
  controls.update();
  if (dirty) {
    r.render(scene, camera);
    dirty = false;
  }
});
