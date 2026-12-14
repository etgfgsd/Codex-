import * as T from "three";
import { height, clamp, type Point } from "./terrain";
export class View {
  camera = new T.PerspectiveCamera(45, 1, 0.09, 1800);
  target = new T.Vector3(0, 1, 0);
  yaw = 0.46;
  pitch = 0.54;
  range = innerWidth < 700 ? 46 : 37;
  follow?: Point;
  cinema = false;
  keys = new Set<string>();
  constructor(canvas: HTMLCanvasElement, tap: (x: number, y: number) => void) {
    let touches = new Map<number, PointerEvent>(),
      moved = 0;
    canvas.oncontextmenu = (e) => e.preventDefault();
    canvas.onwheel = (e) => {
      this.zoom(Math.exp(e.deltaY * 0.001));
      e.preventDefault();
    };
    canvas.onpointerdown = (e) => {
      canvas.setPointerCapture(e.pointerId);
      touches.set(e.pointerId, e);
      moved = touches.size > 1 ? 10 : 0;
    };
    canvas.onpointermove = (e) => {
      let p = touches.get(e.pointerId);
      if (!p) return;
      const dx = e.clientX - p.clientX,
        dy = e.clientY - p.clientY;
      moved += Math.abs(dx) + Math.abs(dy);
      if (touches.size > 1) {
        let q = [...touches.values()].find((x) => x !== p)!;
        const delta = (a: PointerEvent) =>
          new T.Vector2(a.clientX - q.clientX, a.clientY - q.clientY);
        this.zoom(delta(p).length() / Math.max(1, delta(e).length()));
        this.yaw -= delta(e).angle() - delta(p).angle();
        this.pitch = clamp(this.pitch + dy * 0.004, 0.055, 1.49);
      } else if (e.buttons > 1 || e.shiftKey) {
        this.yaw -= dx * 0.008;
        this.pitch = clamp(this.pitch + dy * 0.006, 0.055, 1.49);
      } else if (moved > 4)
        this.pan(
          (-dx * this.range) / innerHeight,
          (-dy * this.range) / innerHeight,
        );
      touches.set(e.pointerId, e);
    };
    canvas.onpointerup = (e) => {
      touches.delete(e.pointerId);
      if (moved < 6) tap(e.clientX, e.clientY);
    };
    canvas.onpointercancel = (e) => touches.delete(e.pointerId);
    window.addEventListener("keydown", (e) =>
      this.keys.add(e.key.toLowerCase()),
    );
    window.onkeyup = (e) => this.keys.delete(e.key.toLowerCase());
    window.onblur = () => this.keys.clear();
  }
  desired?: number;
  zoom(f: number) {
    this.desired = clamp((this.desired ?? this.range) * f, 2, 580);
  }
  pan(x: number, z: number) {
    this.follow = undefined;
    this.target.x += x * Math.cos(this.yaw) + z * Math.sin(this.yaw);
    this.target.z += z * Math.cos(this.yaw) - x * Math.sin(this.yaw);
  }
  update(dt: number, seed: number) {
    if (this.desired !== undefined) {
      this.range += (this.desired - this.range) * (1 - Math.exp(-dt * 14));
      if (Math.abs(this.range - this.desired) < 0.02) {
        this.range = this.desired;
        this.desired = undefined;
      }
    }
    const k = (x: string) => +this.keys.has(x);
    this.yaw += dt * (k("q") - k("e") + (this.cinema ? 0.105 : 0));
    const dx = k("d") - k("a"),
      dz = k("s") - k("w");
    if (dx || dz)
      this.pan(dx * dt * this.range * 0.55, dz * dt * this.range * 0.55);
    const t = this.target;
    if (this.follow) {
      t.x = this.follow.x;
      t.z = this.follow.z;
    }
    t.x = clamp(t.x, -960, 960);
    t.z = clamp(t.z, -960, 960);
    t.y = Math.max(0, height(t.x, t.z, seed)) + 1.12;
    const r = this.range * Math.cos(this.pitch),
      p = this.camera.position;
    p.set(
      t.x + r * Math.sin(this.yaw),
      t.y + this.range * Math.sin(this.pitch),
      t.z + r * Math.cos(this.yaw),
    );
    p.y = Math.max(p.y, height(p.x, p.z, seed) + 1);
    this.camera.lookAt(t);
    this.camera.updateMatrixWorld();
  }
}
