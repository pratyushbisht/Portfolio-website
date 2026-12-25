import {
  ACESFilmicToneMapping,
  Color,
  DirectionalLight,
  DoubleSide,
  Fog,
  Group,
  Mesh,
  MeshBasicMaterial,
  PCFSoftShadowMap,
  PMREMGenerator,
  PerspectiveCamera,
  PlaneGeometry,
  Raycaster,
  RepeatWrapping,
  Scene,
  ShadowMaterial,
  Texture,
  Vector2,
  Vector3,
  WebGLRenderer,
  type Material,
  type Object3D,
} from "three";
import type { RingModel } from "@/lib/projects";
import { canvasTexture, createModels } from "./ringModels";

export type ProjectRing = {
  /** Turn to a position. Counts up or down without wrapping, so it always takes the short way. */
  turnTo: (target: number, color: string) => void;
  dispose: () => void;
};

type Options = {
  stage: HTMLElement;
  /** Selection box drawn over the front object. */
  selection: HTMLElement;
  models: RingModel[];
  target: number;
  color: string;
  calm: boolean;
  compact: boolean;
  fontFamily: string;
  onStep: (delta: number) => void;
  /** WebGL went away after it had started. */
  onLost: () => void;
};

const RADIUS = 3.15;
const TURN = Math.PI * 2;

/** Throws when WebGL is not available. */
export function createProjectRing(options: Options): ProjectRing {
  const { stage, selection, models, calm, compact } = options;
  const n = models.length;
  /** Shortest signed distance on the ring. */
  const wrap = (d: number) => {
    const m = ((d % n) + n) % n;
    return m > n / 2 ? m - n : m;
  };

  const canvas = document.createElement("canvas");
  canvas.className = "ring-canvas";
  canvas.setAttribute("aria-hidden", "true");
  // Asked for here rather than by three.js, which logs an error when it is unavailable.
  const attributes: WebGLContextAttributes = { antialias: true, alpha: true };
  const context = canvas.getContext("webgl2", attributes) ?? canvas.getContext("webgl", attributes);
  if (!context) throw new Error("WebGL is not available");
  const renderer = new WebGLRenderer({ canvas, context, ...attributes });
  stage.prepend(canvas);
  renderer.setPixelRatio(Math.min(compact ? 1.5 : 2, window.devicePixelRatio));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFSoftShadowMap;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;

  const scene = new Scene();
  const camera = new PerspectiveCamera(32, 1, 0.1, 60);

  // Soft studio reflections: three bright panels baked into an environment map.
  const studio = new Scene();
  studio.background = new Color("#3a4052");
  for (const [x, y, z, w, h, power] of [
    [0, 6, 2, 7, 3, 9],
    [-7, 2, 3, 2, 6, 5],
    [7, 2, 1, 2, 6, 3],
  ]) {
    const panel = new Mesh(
      new PlaneGeometry(w, h),
      new MeshBasicMaterial({ color: new Color(power, power, power), side: DoubleSide }),
    );
    panel.position.set(x, y, z);
    panel.lookAt(0, 0, 0);
    studio.add(panel);
  }
  const pmrem = new PMREMGenerator(renderer);
  const environment = pmrem.fromScene(studio, 0.03);
  scene.environment = environment.texture;
  pmrem.dispose();

  const sun = new DirectionalLight("#fff4e2", 2.6);
  sun.position.set(-4, 9, 6);
  sun.castShadow = true;
  sun.shadow.mapSize.setScalar(compact ? 1024 : 2048);
  Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7 });
  sun.shadow.radius = 7;
  sun.shadow.bias = -0.0006;
  scene.add(sun);

  const ring = new Group();
  scene.add(ring);
  const build = createModels(compact ? 0.5 : 1, options.fontFamily);
  const holders = models.map((model, i) => {
    const holder = new Group();
    const a = (i / n) * TURN;
    holder.add(build[model]());
    holder.position.set(Math.sin(a) * RADIUS, 0, Math.cos(a) * RADIUS);
    ring.add(holder);
    return holder;
  });

  const floor = new Mesh(new PlaneGeometry(60, 60), new ShadowMaterial({ opacity: 0.42 }));
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  const dotMap = canvasTexture(64, 64, (x) => {
    x.fillStyle = "rgba(255,255,255,.34)";
    x.beginPath();
    x.arc(32, 32, 3.6, 0, 7);
    x.fill();
  });
  dotMap.wrapS = dotMap.wrapT = RepeatWrapping;
  dotMap.repeat.set(110, 110);
  const dots = new Mesh(
    new PlaneGeometry(60, 60),
    new MeshBasicMaterial({ map: dotMap, transparent: true, depthWrite: false, toneMapped: false }),
  );
  dots.rotation.x = -Math.PI / 2;
  dots.position.y = 0.002;
  scene.add(floor, dots);

  // Background and fog share one colour that eases between projects.
  const wanted = new Color(options.color);
  const shown = wanted.clone();
  scene.background = shown;
  scene.fog = new Fog(shown, 9.5, 19);

  let width = 1;
  let height = 1;
  let target = options.target;
  let position = target;
  let drag: number | null = null;
  let offset = 0;
  let moved = 0;
  let raf = 0;
  let last = 0;
  let visible = true;

  const corner = new Vector3();
  const placeSelection = (settled: boolean) => {
    selection.classList.toggle("is-on", settled);
    if (!settled) return;
    ring.updateMatrixWorld(true);
    let [x0, y0, x1, y1] = [Infinity, Infinity, -Infinity, -Infinity];
    holders[((target % n) + n) % n].traverse((o) => {
      if (!(o instanceof Mesh)) return;
      if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
      const { min, max } = o.geometry.boundingBox!;
      for (let k = 0; k < 8; k++) {
        corner
          .set(k & 1 ? max.x : min.x, k & 2 ? max.y : min.y, k & 4 ? max.z : min.z)
          .applyMatrix4(o.matrixWorld)
          .project(camera);
        const x = ((corner.x + 1) / 2) * width;
        const y = ((1 - corner.y) / 2) * height;
        x0 = Math.min(x0, x);
        y0 = Math.min(y0, y);
        x1 = Math.max(x1, x);
        y1 = Math.max(y1, y);
      }
    });
    selection.style.transform = `translate(${x0 - 10}px, ${y0 - 10}px)`;
    selection.style.width = `${x1 - x0 + 20}px`;
    selection.style.height = `${y1 - y0 + 20}px`;
  };

  const frame = (t: number) => {
    raf = 0;
    const dt = Math.min(0.05, last ? (t - last) / 1000 : 0.016);
    last = t;
    position = calm ? target : position + (target - position) * (1 - Math.exp(-dt * 5));
    shown.lerp(wanted, calm ? 1 : 1 - Math.exp(-dt * 5));
    (scene.fog as Fog).color.copy(shown);

    const p = position + offset;
    ring.rotation.y = (-p * TURN) / n;
    holders.forEach((holder, i) => {
      const d = wrap(i - p);
      const front = Math.max(0, 1 - Math.abs(d));
      holder.scale.setScalar(1 + 0.2 * front);
      const sway = calm ? -0.25 * front : front * (Math.sin(t / 1900) * 0.3 - 0.12);
      holder.rotation.y = (p * TURN) / n + (1 - front) * d * 0.35 + sway;
    });
    placeSelection(Math.abs(target - position) < 0.02 && !offset);
    renderer.render(scene, camera);
    // With reduced motion nothing sways, so one frame per change is enough.
    if (!calm) wake();
  };
  const wake = () => {
    if (!raf && visible && !document.hidden) raf = requestAnimationFrame(frame);
  };
  const sleep = () => {
    cancelAnimationFrame(raf);
    raf = last = 0;
  };

  const resize = () => {
    width = stage.clientWidth;
    height = stage.clientHeight;
    renderer.setSize(width, height, false);
    const narrow = width < 760;
    camera.aspect = width / height;
    // Sideways phones: step back so the front object clears the buttons.
    const short = !narrow && height < 500;
    camera.position.set(0, narrow ? 4.6 : 4, narrow ? 14.6 : short ? 14 : 12);
    camera.lookAt(0, narrow ? -0.6 : short ? 0 : 0.42, narrow ? 0 : 0.4);
    camera.updateProjectionMatrix();
    wake();
  };

  const onDown = (e: PointerEvent) => {
    if (e.button) return;
    drag = e.clientX;
    moved = 0;
    canvas.setPointerCapture(e.pointerId);
  };
  const onMove = (e: PointerEvent) => {
    if (drag === null) return;
    offset = (drag - e.clientX) / (width * 0.34);
    moved = Math.max(moved, Math.abs(drag - e.clientX));
    wake();
  };
  const onUp = (e: PointerEvent) => {
    if (drag === null) return;
    drag = null;
    // A cancelled touch means the browser took over to scroll the page: just settle back.
    const cancelled = e.type === "pointercancel";
    const delta =
      cancelled || Math.abs(offset) < 0.12 ? 0 : Math.sign(offset) * Math.max(1, Math.round(Math.abs(offset)));
    position += offset;
    offset = 0;
    wake();
    if (delta) return options.onStep(delta);
    if (cancelled || moved >= 5) return;
    // A click: bring the object under the pointer to the front.
    const r = canvas.getBoundingClientRect();
    const ray = new Raycaster();
    ray.setFromCamera(
      new Vector2(((e.clientX - r.left) / width) * 2 - 1, 1 - ((e.clientY - r.top) / height) * 2),
      camera,
    );
    let hit: Object3D | null = ray.intersectObjects(ring.children, true)[0]?.object ?? null;
    while (hit && hit.parent !== ring) hit = hit.parent;
    if (!hit) return;
    const steps = wrap(holders.indexOf(hit as Group) - target);
    if (steps) options.onStep(steps);
  };
  const onLost = (e: Event) => {
    e.preventDefault();
    options.onLost();
  };
  const onVisibility = () => (document.hidden ? sleep() : wake());

  canvas.addEventListener("pointerdown", onDown);
  canvas.addEventListener("pointermove", onMove);
  canvas.addEventListener("pointerup", onUp);
  canvas.addEventListener("pointercancel", onUp);
  canvas.addEventListener("webglcontextlost", onLost);
  document.addEventListener("visibilitychange", onVisibility);
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(stage);
  const viewObserver = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) wake();
    else sleep();
  });
  viewObserver.observe(stage);
  resize();

  return {
    turnTo: (next, color) => {
      target = next;
      wanted.set(color);
      wake();
    },
    dispose: () => {
      sleep();
      resizeObserver.disconnect();
      viewObserver.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      canvas.removeEventListener("webglcontextlost", onLost);
      for (const root of [scene, studio]) {
        root.traverse((o) => {
          if (!(o instanceof Mesh)) return;
          o.geometry.dispose();
          for (const material of ([] as Material[]).concat(o.material)) {
            for (const value of Object.values(material)) if (value instanceof Texture) value.dispose();
            material.dispose();
          }
        });
      }
      sun.dispose();
      environment.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
      selection.classList.remove("is-on");
    },
  };
}
