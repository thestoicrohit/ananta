// cosmos3d.js — the 3D / WebGL universe (Three.js). A navigable cosmos of nested
// spheres: Mahā-Viṣṇu blazing at the centre, each reveal level a concentric shell of
// glowing bodies spread evenly over its sphere. Drag to orbit, scroll to fly in/out,
// click a body to open it. Loaded lazily so a Three.js fetch failure can't break the 2D app.

import * as THREE from "three";

const TYPE_COLOR = {
  deity: "#e8c07d", avatar: "#d8a657", character: "#c58a63", figure: "#b0a0b8",
  text: "#7fb0a6", story: "#d98f6d", place: "#86a878", loka: "#6f93a6", yuga: "#b38bc0",
};
const RING3D = [0, 36, 80, 132, 192, 262];     // sphere radius per reveal level
const GOLDEN = Math.PI * (3 - Math.sqrt(5));    // golden angle for even sphere spread

export class Cosmos3D {
  constructor(graph, mandala, handlers = {}) {
    this.graph = graph;
    this.mandala = mandala;      // Map id -> { rl, ... } from the 2D engine
    this.handlers = handlers;    // { onSelect(id) }
    this.canvas = document.getElementById("stage3d");
    this.tip = document.getElementById("tip3d");
    this.active = false;
    this._raf = null;

    this.renderer = new THREE.WebGLRenderer({ canvas: this.canvas, antialias: true, alpha: true });
    this.renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(58, 1, 0.1, 6000);
    this.cam = { theta: 0.7, phi: 1.15, radius: 470, tRadius: 470 };
    this.group = new THREE.Group();
    this.scene.add(this.group);
    this.scene.add(new THREE.AmbientLight(0xffffff, 0.7));
    this.glowTex = makeGlowTexture();
    this.raycaster = new THREE.Raycaster();

    this._build();
    this._bind();
    this._resize();
    window.addEventListener("resize", () => this._resize());
  }

  _rl(id) { return this.mandala.get(id)?.rl ?? 3; }

  _build() {
    // starfield
    const N = 1500, arr = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) {
      const r = 700 + Math.random() * 1800;
      const th = Math.random() * Math.PI * 2, ph = Math.acos(2 * Math.random() - 1);
      arr[i * 3] = r * Math.sin(ph) * Math.cos(th);
      arr[i * 3 + 1] = r * Math.cos(ph);
      arr[i * 3 + 2] = r * Math.sin(ph) * Math.sin(th);
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute("position", new THREE.BufferAttribute(arr, 3));
    this.scene.add(new THREE.Points(starGeo, new THREE.PointsMaterial({
      color: 0xa6bcc2, size: 1.4, sizeAttenuation: false, transparent: true, opacity: 0.7,
    })));

    // nodes grouped by reveal level, spread over concentric spheres
    const byLevel = new Map();
    for (const n of this.graph.all()) {
      const rl = this._rl(n.id);
      if (!byLevel.has(rl)) byLevel.set(rl, []);
      byLevel.get(rl).push(n);
    }
    const sphere = new THREE.SphereGeometry(1, 18, 18);
    this.cores = [];
    for (const [rl, list] of byLevel) {
      const R = RING3D[Math.min(rl, RING3D.length - 1)];
      list.sort((a, b) => (a.id < b.id ? -1 : 1));
      list.forEach((n, i) => {
        const pos = new THREE.Vector3();
        if (R === 0) pos.set(0, 0, 0);
        else {
          const t = list.length > 1 ? i / (list.length - 1) : 0.5;
          const y = 1 - t * 2;
          const rr = Math.sqrt(Math.max(0, 1 - y * y));
          const th = i * GOLDEN;
          pos.set(Math.cos(th) * rr, y, Math.sin(th) * rr).multiplyScalar(R);
        }
        const isCore = n.id === "maha-vishnu";
        const col = new THREE.Color(isCore ? "#fff2d4" : (TYPE_COLOR[n.type] || "#cccccc"));
        // each body's halo glows in the colour of its universe
        const dcol = (!isCore && this.handlers.domainColor)
          ? new THREE.Color(this.handlers.domainColor(n.id)) : col;
        const size = isCore ? 7 : rl === 1 ? 3.6 : rl === 2 ? 2.2 : 1.4;

        const mesh = new THREE.Mesh(sphere, new THREE.MeshBasicMaterial({ color: col }));
        mesh.scale.setScalar(size);
        mesh.position.copy(pos);
        mesh.userData.id = n.id;
        mesh.userData.base = size;
        this.group.add(mesh);
        this.cores.push(mesh);

        const glow = new THREE.Sprite(new THREE.SpriteMaterial({
          map: this.glowTex, color: isCore ? new THREE.Color("#ffe6a8") : dcol,
          blending: THREE.AdditiveBlending, depthWrite: false, transparent: true,
          opacity: isCore ? 0.95 : 0.55,
        }));
        glow.scale.setScalar(size * (isCore ? 11 : 6.5));
        glow.position.copy(pos);
        this.group.add(glow);
      });
    }
  }

  _bind() {
    const c = this.canvas;
    let dragging = false, moved = false, lx = 0, ly = 0;
    c.addEventListener("pointerdown", (e) => { dragging = true; moved = false; lx = e.clientX; ly = e.clientY; c.setPointerCapture(e.pointerId); });
    c.addEventListener("pointerup", (e) => {
      dragging = false;
      if (!moved) this._click(e);
    });
    c.addEventListener("pointermove", (e) => {
      if (dragging) {
        const dx = e.clientX - lx, dy = e.clientY - ly;
        if (Math.abs(dx) + Math.abs(dy) > 3) moved = true;
        this.cam.theta -= dx * 0.005;
        this.cam.phi = Math.max(0.2, Math.min(Math.PI - 0.2, this.cam.phi - dy * 0.005));
        lx = e.clientX; ly = e.clientY;
      } else {
        this._hover(e);
      }
    });
    c.addEventListener("wheel", (e) => {
      e.preventDefault();
      this.cam.tRadius = Math.max(14, Math.min(1400, this.cam.tRadius * Math.exp(e.deltaY * 0.0011)));
    }, { passive: false });
  }

  _ndc(e) {
    const r = this.canvas.getBoundingClientRect();
    return new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
  }
  _pick(e) {
    this.raycaster.setFromCamera(this._ndc(e), this.camera);
    const hits = this.raycaster.intersectObjects(this.cores, false);
    return hits.length ? hits[0].object : null;
  }
  _click(e) {
    const m = this._pick(e);
    if (m && this.handlers.onSelect) { this.select(m.userData.id); this.handlers.onSelect(m.userData.id); }
  }
  _hover(e) {
    const m = this._pick(e);
    if (m) {
      const n = this.graph.get(m.userData.id);
      this.tip.textContent = n ? n.name : "";
      this.tip.style.left = (e.clientX + 14) + "px";
      this.tip.style.top = (e.clientY + 14) + "px";
      this.tip.classList.add("show");
      this.canvas.style.cursor = "pointer";
    } else {
      this.tip.classList.remove("show");
      this.canvas.style.cursor = "grab";
    }
  }

  select(id) {
    for (const m of this.cores) {
      const on = m.userData.id === id;
      m.scale.setScalar(m.userData.base * (on ? 1.8 : 1));
      m.material.color.set(on ? "#ffffff" : (m.userData.id === "maha-vishnu" ? "#fff2d4" : (TYPE_COLOR[this.graph.get(m.userData.id)?.type] || "#cccccc")));
    }
    this._selected = id;
  }

  start() {
    this.active = true;
    this.canvas.classList.add("on");
    this._resize();
    if (!this._raf) this._loop();
  }
  stop() {
    this.active = false;
    this.canvas.classList.remove("on");
    this.tip.classList.remove("show");
    if (this._raf) { cancelAnimationFrame(this._raf); this._raf = null; }
  }

  _loop() {
    const f = () => {
      if (!this.active) { this._raf = null; return; }
      this.group.rotation.y += 0.0006;
      const c = this.cam;
      c.radius += (c.tRadius - c.radius) * 0.12;
      this.camera.position.set(
        c.radius * Math.sin(c.phi) * Math.cos(c.theta),
        c.radius * Math.cos(c.phi),
        c.radius * Math.sin(c.phi) * Math.sin(c.theta),
      );
      this.camera.lookAt(0, 0, 0);
      this.renderer.render(this.scene, this.camera);
      this._raf = requestAnimationFrame(f);
    };
    this._raf = requestAnimationFrame(f);
  }

  _resize() {
    const w = window.innerWidth, h = window.innerHeight;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  }
}

function makeGlowTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d");
  const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grd.addColorStop(0, "rgba(255,255,255,1)");
  grd.addColorStop(0.25, "rgba(255,255,255,0.55)");
  grd.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = grd;
  g.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}
