/* Home hero: a three.js "constellation" of drifting points that link up
   when they come close. The pointer acts as one more node.
   - Loaded as a module, so it never blocks the page from showing.
   - Pauses when the hero is off-screen or the tab is hidden.
   - Draws one still frame for visitors who prefer reduced motion.
   - Uses fewer points on small screens. If WebGL is missing, the olive band stays plain. */
import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.min.js";

const band = document.getElementById("hero-band");
const canvas = document.getElementById("hero-fx");

if (band && canvas) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
  } catch (e) {
    renderer = null;
  }
  if (renderer) start(renderer);
}

function start(renderer) {
  const BG = 0x22281a;      // --ink
  const DOT = 0x8bcc7b;     // --accent-bright
  const LINK = 2.6;         // max distance for a line between two points
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setClearColor(BG);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 100);
  camera.position.set(0, 0, 10);

  // Round dot sprite
  const dotCanvas = document.createElement("canvas");
  dotCanvas.width = dotCanvas.height = 64;
  const dctx = dotCanvas.getContext("2d");
  dctx.beginPath();
  dctx.arc(32, 32, 28, 0, Math.PI * 2);
  dctx.fillStyle = "#fff";
  dctx.fill();
  const dotTex = new THREE.CanvasTexture(dotCanvas);

  const N = window.innerWidth < 700 ? 60 : 110;
  const pos = new Float32Array(N * 3);
  const vel = new Float32Array(N * 3);
  let W = 10, H = 5.5;
  const D = 1.5;

  for (let i = 0; i < N; i++) {
    pos[i * 3] = (Math.random() - 0.5) * 2 * W;
    pos[i * 3 + 1] = (Math.random() - 0.5) * 2 * H;
    pos[i * 3 + 2] = (Math.random() - 0.5) * 2 * D;
    for (let a = 0; a < 3; a++) vel[i * 3 + a] = (Math.random() - 0.5) * 0.6;
  }

  const pointGeo = new THREE.BufferGeometry();
  pointGeo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  scene.add(new THREE.Points(pointGeo, new THREE.PointsMaterial({
    color: DOT, size: 0.16, map: dotTex, alphaTest: 0.5, transparent: true
  })));

  const maxSegs = (N * (N + 1)) / 2;
  const linePos = new Float32Array(maxSegs * 6);
  const lineCol = new Float32Array(maxSegs * 6);
  const lineGeo = new THREE.BufferGeometry();
  lineGeo.setAttribute("position", new THREE.BufferAttribute(linePos, 3));
  lineGeo.setAttribute("color", new THREE.BufferAttribute(lineCol, 3));
  scene.add(new THREE.LineSegments(lineGeo, new THREE.LineBasicMaterial({ vertexColors: true })));

  const cDot = new THREE.Color(DOT);
  const cBg = new THREE.Color(BG);
  const tmp = new THREE.Color();

  // Pointer in world units, smoothed
  const mouse = { x: 0, y: 0, tx: 0, ty: 0, on: false };

  function resize() {
    const w = band.clientWidth, h = band.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    // Fit the point field to the visible area at z = 0
    const halfH = camera.position.z * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const newW = halfH * camera.aspect, newH = halfH;
    for (let i = 0; i < N; i++) {
      pos[i * 3] *= newW / W;
      pos[i * 3 + 1] *= newH / H;
    }
    W = newW; H = newH;
    if (!running) frame(0);
  }

  function step(dt) {
    const lim = [W, H, D];
    for (let i = 0; i < N * 3; i++) {
      pos[i] += vel[i] * dt;
      const l = lim[i % 3];
      if (pos[i] > l) { pos[i] = l; vel[i] = -Math.abs(vel[i]); }
      else if (pos[i] < -l) { pos[i] = -l; vel[i] = Math.abs(vel[i]); }
    }
    pointGeo.attributes.position.needsUpdate = true;

    let n = 0;
    const add = (ax, ay, az, bx, by, bz, d) => {
      tmp.copy(cDot).lerp(cBg, Math.min(1, d / LINK));
      const o = n * 6;
      linePos[o] = ax; linePos[o + 1] = ay; linePos[o + 2] = az;
      linePos[o + 3] = bx; linePos[o + 4] = by; linePos[o + 5] = bz;
      lineCol[o] = lineCol[o + 3] = tmp.r;
      lineCol[o + 1] = lineCol[o + 4] = tmp.g;
      lineCol[o + 2] = lineCol[o + 5] = tmp.b;
      n++;
    };
    const mx = mouse.x * W, my = mouse.y * H;
    for (let i = 0; i < N; i++) {
      const ax = pos[i * 3], ay = pos[i * 3 + 1], az = pos[i * 3 + 2];
      for (let j = i + 1; j < N; j++) {
        const bx = pos[j * 3], by = pos[j * 3 + 1], bz = pos[j * 3 + 2];
        const d = Math.hypot(ax - bx, ay - by, az - bz);
        if (d < LINK) add(ax, ay, az, bx, by, bz, d);
      }
      if (mouse.on) {
        const d = Math.hypot(ax - mx, ay - my);
        if (d < LINK * 1.3) add(ax, ay, az, mx, my, 0, d / 1.3);
      }
    }
    lineGeo.setDrawRange(0, n * 2);
    lineGeo.attributes.position.needsUpdate = true;
    lineGeo.attributes.color.needsUpdate = true;
  }

  function frame(dt) {
    mouse.x += (mouse.tx - mouse.x) * 0.08;
    mouse.y += (mouse.ty - mouse.y) * 0.08;
    step(dt);
    renderer.render(scene, camera);
  }

  // Run only while the hero is visible and the tab is open
  let running = false, onScreen = true, last = 0, raf = 0;
  function loop(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    frame(dt);
    raf = requestAnimationFrame(loop);
  }
  function update() {
    const should = !reduce && onScreen && !document.hidden;
    if (should && !running) {
      running = true;
      last = performance.now();
      raf = requestAnimationFrame(loop);
    } else if (!should && running) {
      running = false;
      cancelAnimationFrame(raf);
    }
  }

  new ResizeObserver(resize).observe(band);
  new IntersectionObserver((entries) => {
    onScreen = entries[0].isIntersecting;
    update();
  }).observe(band);
  document.addEventListener("visibilitychange", update);

  if (!reduce) {
    band.addEventListener("pointermove", (e) => {
      const r = band.getBoundingClientRect();
      mouse.tx = ((e.clientX - r.left) / r.width) * 2 - 1;
      mouse.ty = -(((e.clientY - r.top) / r.height) * 2 - 1);
      mouse.on = true;
    });
    band.addEventListener("pointerleave", () => {
      mouse.on = false;
    });
  }

  resize();
  // Spread the points out before the first frame, so the still frame looks natural
  for (let k = 0; k < 4; k++) step(0.25);
  frame(0);
  canvas.classList.add("ready");
  update();
}
