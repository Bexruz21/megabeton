import * as THREE from "three";
type Params = {
  dims: number[];
  strip: boolean;
  reset: number;
  valid: boolean;
  cm: string;
  m: string;
};
export type Viewer = ReturnType<typeof createViewer>;

// Deterministic surface so the aggregate doesn't shimmer when the dimensions change.
function concrete() {
  const tex = document.createElement("canvas");
  tex.width = tex.height = 768;
  const c = tex.getContext("2d")!;
  let seed = 876;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  c.fillStyle = "#b8b8b8";
  c.fillRect(0, 0, 768, 768);
  for (const size of [128, 64, 32, 16, 8, 4, 2, 1]) {
    c.globalAlpha = size < 4 ? 0.19 : 0.075;
    const temp = document.createElement("canvas");
    temp.width = temp.height = 768 / size;
    const raw = temp.getContext("2d")!;
    const data = raw.createImageData(temp.width, temp.height);
    for (let k = 0; k < data.data.length; k += 4) {
      data.data[k] = data.data[k + 1] = data.data[k + 2] = 80 + rand() * 175;
      data.data[k + 3] = 255;
    }
    raw.putImageData(data, 0, 0);
    c.drawImage(temp, 0, 0, 768, 768);
  }
  for (let i = 0; i < 9800; i++) {
    c.globalAlpha = 0.22 + rand() * 0.38;
    c.fillStyle = rand() > 0.45 ? "#54514c" : "#fffdfb";
    c.beginPath();
    c.arc(rand() * 768, rand() * 768, rand() ** 6 * 2.5 + 0.35, 0, Math.PI * 2);
    c.fill();
  }
  const t = new THREE.CanvasTexture(tex);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
export function createViewer(el: HTMLDivElement, start: Params) {
  const canvas = document.createElement("canvas");
  const gl = canvas.getContext("webgl2", {
    alpha: true,
    antialias: true,
    powerPreference: "low-power",
  });
  const renderer = gl
    ? new THREE.WebGLRenderer({
        canvas,
        context: gl,
        alpha: true,
        antialias: true,
      })
    : null;
  const flat = !gl ? canvas.getContext("2d") : null;
  const overlay = document.createElement("canvas");
  const ctx = overlay.getContext("2d")!;
  el.appendChild(canvas);
  el.appendChild(overlay);
  const scene = new THREE.Scene(),
    camera = new THREE.OrthographicCamera(-5, 5, 5, -5, 0.1, 100);
  const base = new THREE.Group();
  const texture = concrete();
  const mat = new THREE.MeshStandardMaterial({
    map: texture,
    color: 0xf2f2ef,
    roughness: 1,
    bumpMap: texture,
    bumpScale: 0.042,
    side: THREE.DoubleSide,
  });
  const edge = new THREE.LineBasicMaterial({
    color: 0xfaf6ee,
    opacity: 0.56,
    transparent: true,
  });
  const sun = new THREE.DirectionalLight(0xfff9ef, 2.35);
  sun.position.set(-4, 8, 3);
  scene.add(base, sun, new THREE.HemisphereLight(0xffffff, 0x777985, 1.47));
  const rim = new THREE.DirectionalLight(0xddeeff, 1.35);
  rim.position.set(0, 4, -6);
  scene.add(rim);
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const initialYaw = 0.62,
    initialPitch = 0.61;
  let yaw = initialYaw,
    pitch = initialPitch,
    goalYaw = initialYaw,
    goalPitch = initialPitch;
  let params = start,
    frame = 0,
    W = 1,
    H = 1,
    down = false,
    px = 0,
    py = 0;
  let sx = 1,
    sz = 1,
    sy = 1,
    gx = 1,
    gy = 1,
    gz = 1;
  let oldRatio = "",
    shape: THREE.ExtrudeGeometry,
    outline: THREE.EdgesGeometry;
  function rebuild(x: number, z: number, b: number) {
    const innerX = Math.min(0.495, Math.max(0.023, b / x)),
      innerZ = Math.min(0.495, Math.max(0.023, b / z));
    const key = params.strip ? innerX + "-" + innerZ : "plate";
    if (oldRatio === key) return;
    oldRatio = key;
    shape?.dispose();
    outline?.dispose();
    base.clear();
    const rect = new THREE.Shape();
    rect.moveTo(-0.5, -0.5);
    rect.lineTo(-0.5, 0.5);
    rect.lineTo(0.5, 0.5);
    rect.lineTo(0.5, -0.5);
    rect.closePath();
    if (params.strip) {
      const a = 0.5 - innerX,
        d = 0.5 - innerZ;
      const hole = new THREE.Path();
      hole.moveTo(-a, -d);
      hole.lineTo(a, -d);
      hole.lineTo(a, d);
      hole.lineTo(-a, d);
      hole.closePath();
      rect.holes.push(hole);
    }
    shape = new THREE.ExtrudeGeometry(rect, { depth: 1, bevelEnabled: false });
    shape.rotateX(-Math.PI / 2);
    outline = new THREE.EdgesGeometry(shape);
    base.add(new THREE.Mesh(shape, mat), new THREE.LineSegments(outline, edge));
  }
  function project(x: number, y: number, z: number) {
    const v = new THREE.Vector3(x, y, z).project(camera);
    return [((v.x + 1) * W) / 2, ((1 - v.y) * H) / 2];
  }
  // Keep the same orbit, measurements and dimensions on devices without WebGL.
  function drawFaces(c: CanvasRenderingContext2D) {
    c.clearRect(0, 0, W, H);
    if (!params.valid) return;
    const x = sx / 2,
      z = sz / 2;
    const [l, w, , b] = params.dims;
    const ix = x - sx * Math.min(0.495, Math.max(0.023, b / 100 / l));
    const iz = z - sz * Math.min(0.495, Math.max(0.023, b / 100 / w));
    const corners = (a: number, d: number, h: number) => [
      project(-a, h, -d),
      project(a, h, -d),
      project(a, h, d),
      project(-a, h, d),
    ];
    const trace = (ps: number[][]) => {
      c.moveTo(ps[0][0], ps[0][1]);
      ps.slice(1).forEach((p) => c.lineTo(p[0], p[1]));
      c.closePath();
    };
    function wall(a: number, d: number, inside: boolean) {
      const low = corners(a, d, 0),
        high = corners(a, d, sy);
      const faces = [
        -Math.cos(yaw),
        Math.sin(yaw),
        Math.cos(yaw),
        -Math.sin(yaw),
      ];
      for (let i = 0; i < 4; i++) {
        if (faces[i] > 0 === inside) continue;
        const j = (i + 1) % 4;
        c.beginPath();
        trace([low[i], low[j], high[j], high[i]]);
        c.fillStyle = inside ? "#626267" : i % 2 ? "#828183" : "#a8a6a4";
        c.fill();
        c.stroke();
      }
    }
    c.strokeStyle = "#ffffff66";
    c.lineWidth = 0.8;
    if (params.strip) wall(ix, iz, true);
    wall(x, z, false);
    c.beginPath();
    trace(corners(x, z, sy));
    if (params.strip) trace(corners(ix, iz, sy));
    c.fillStyle = "#dedbd4";
    c.fill("evenodd");
    c.save();
    c.clip("evenodd");
    c.globalAlpha = 0.47;
    c.drawImage(texture.image as HTMLCanvasElement, 0, 0, W, H);
    c.restore();
    c.stroke();
  }
  function ruler(a: number[], b: number[], label: string, gap: number) {
    const dx = b[0] - a[0],
      dy = b[1] - a[1],
      len = Math.hypot(dx, dy) || 1;
    const mx = (b[0] + a[0]) / 2,
      my = (b[1] + a[1]) / 2;
    const sign = -dy * (mx - W / 2) + dx * (my - H / 2) < 0 ? -1 : 1;
    const nx = (-dy / len) * sign,
      ny = (dx / len) * sign;
    const red = "#ff3441";
    ctx.lineWidth = 1.35;
    ctx.strokeStyle = red;
    ctx.fillStyle = red;
    ctx.beginPath();
    ctx.moveTo(a[0] + nx * gap, a[1] + ny * gap);
    ctx.lineTo(b[0] + nx * gap, b[1] + ny * gap);
    ctx.stroke();
    for (const p of [a, b]) {
      ctx.beginPath();
      ctx.moveTo(p[0] + nx * (gap - 4), p[1] + ny * (gap - 4));
      ctx.lineTo(p[0] + nx * (gap + 4), p[1] + ny * (gap + 4));
      ctx.stroke();
    }
    const x = mx + nx * (gap + 3),
      y = my + ny * (gap + 3);
    ctx.font = "600 " + (W < 440 ? 13 : 15) + "px Onest, sans-serif";
    const width = ctx.measureText(label).width + 16;
    const tx = Math.max(width / 2, Math.min(W - width / 2, x));
    const ty = Math.max(14, Math.min(H - 14, y));
    ctx.fillStyle = "#222429";
    ctx.beginPath();
    ctx.roundRect(tx - width / 2, ty - 13, width, 26, 5);
    ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(label, tx, ty + 1);
  }
  function paint() {
    frame = 0;
    const step = reduced ? 1 : down ? 0.35 : 0.155;
    yaw += (goalYaw - yaw) * step;
    pitch += (goalPitch - pitch) * step;
    sx += (gx - sx) * step;
    sy += (gy - sy) * step;
    sz += (gz - sz) * step;
    base.scale.set(sx, sy, sz);
    base.visible = params.valid;
    const width = Math.min(11.1, H > W ? 9.7 : 10.9);
    const height = Math.max(
      3,
      Math.hypot(sx, sz) * Math.sin(pitch) + sy * Math.cos(pitch),
    );
    const unit = Math.min(
      (W - (W < 430 ? 68 : 85)) / (width * 0.82),
      (H - 80) / height,
    );
    if (unit <= 0) return;
    camera.left = -W / 2 / unit;
    camera.right = -camera.left;
    camera.top = H / 2 / unit;
    camera.bottom = -camera.top;
    camera.position.set(
      16 * Math.cos(pitch) * Math.sin(yaw),
      16 * Math.sin(pitch) + sy / 2,
      16 * Math.cos(pitch) * Math.cos(yaw),
    );
    camera.lookAt(0, sy / 2, 0);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    renderer?.render(scene, camera);
    if (flat) drawFaces(flat);
    ctx.clearRect(0, 0, W, H);
    if (params.valid) {
      const [l, w, d] = params.dims;
      const a = (sx / 2) * (Math.sin(yaw) < 0 ? -1 : 1),
        b = (sz / 2) * (Math.cos(yaw) < 0 ? -1 : 1);
      const label = (n: number, u: string) =>
        String(n).replace(".", ",") + " " + u;
      ruler(project(-a, 0, b), project(a, 0, b), label(l, params.m), 24);
      ruler(project(a, 0, -b), project(a, 0, b), label(w, params.m), 24);
      const corner = project(-a, sy, -b);
      const cx = corner[0],
        cy = corner[1];
      ctx.beginPath();
      ctx.arc(cx, cy, 3, 0, Math.PI * 2);
      ctx.fillStyle = "#ff3441";
      ctx.fill();
      ctx.strokeStyle = "#ff3441";
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx, cy - 15);
      ctx.stroke();
      ctx.fillStyle = "#fff";
      ctx.fillText(
        label(d, params.cm),
        Math.min(W - 33, Math.max(cx, 33)),
        Math.max(10, cy - 27),
      );
    }
    if (
      Math.abs(goalYaw - yaw) +
        Math.abs(goalPitch - pitch) +
        Math.abs(gx - sx) +
        Math.abs(gy - sy) +
        Math.abs(gz - sz) >
      0.0005
    )
      request();
  }
  function request() {
    if (!frame) frame = requestAnimationFrame(paint);
  }
  function update(p: Params) {
    if (p.reset !== params.reset) {
      goalYaw = initialYaw;
      goalPitch = initialPitch;
    }
    params = p;
    if (p.valid) {
      const [l, w, h, b] = p.dims;
      const norm = 7.45 / Math.hypot(l, w, h / 100);
      gx = Math.max(0.2, l * norm);
      gz = Math.max(0.2, w * norm);
      gy = Math.max(0.36, (h / 100) * norm);
      rebuild(l, w, b / 100);
    }
    request();
  }
  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = el.clientWidth;
    H = el.clientHeight;
    renderer?.setPixelRatio(dpr);
    renderer?.setSize(W, H, false);
    if (flat) {
      canvas.width = W * dpr;
      canvas.height = H * dpr;
      flat.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    overlay.width = W * dpr;
    overlay.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    request();
  }
  const obs = new ResizeObserver(resize);
  obs.observe(el);
  resize();
  update(start);
  const controller = new AbortController(),
    opts = { signal: controller.signal };
  function clamp(a: number) {
    return Math.max(0.26, Math.min(1.18, a));
  }
  el.addEventListener(
    "pointerdown",
    (e) => {
      if (!e.isPrimary) return;
      down = true;
      px = e.clientX;
      py = e.clientY;
      el.setPointerCapture(e.pointerId);
    },
    opts,
  );
  el.addEventListener(
    "pointermove",
    (e) => {
      if (!down || !e.isPrimary) return;
      goalYaw -= (e.clientX - px) * 0.012;
      goalPitch = clamp(goalPitch + (e.clientY - py) * 0.008);
      px = e.clientX;
      py = e.clientY;
      request();
    },
    opts,
  );
  el.addEventListener(
    "lostpointercapture",
    () => {
      down = false;
      request();
    },
    opts,
  );
  el.addEventListener(
    "keydown",
    (e) => {
      if (!e.key.startsWith("Arrow")) return;
      e.preventDefault();
      goalYaw +=
        e.key === "ArrowLeft" ? 0.14 : e.key === "ArrowRight" ? -0.14 : 0;
      goalPitch = clamp(
        goalPitch +
          (e.key === "ArrowUp" ? 0.1 : e.key === "ArrowDown" ? -0.1 : 0),
      );
      request();
    },
    opts,
  );
  return {
    update,
    destroy() {
      obs.disconnect();
      controller.abort();
      cancelAnimationFrame(frame);
      shape?.dispose();
      outline?.dispose();
      texture.dispose();
      edge.dispose();
      mat.dispose();
      renderer?.dispose();
      canvas.remove();
      overlay.remove();
    },
  };
}
