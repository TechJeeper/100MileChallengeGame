// A small rigid body on four springs. Bouncy on purpose: the real ones are.
import { ground, cx, cy, slope, width, grip, water, clamp, lerp, MI } from './trail.js';
const G = 12.5, V = (x = 0, y = 0, z = 0) => ({ x, y, z }), dot = (a, b) => a.x * b.x + a.y * b.y + a.z * b.z, cross = (a, b) => V(a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x);
const p0 = c => clamp(c.p.z / 6000, 0, 1);
export class Car {
  constructor(rig, up = {}, ease = 1) {
    this.rig = rig; this.up = up; this.ease = ease; const [hw, hh, hl] = rig.size, u = k => up[k] || 0; this.hw = hw; this.hh = hh; this.hl = hl;
    this.power = rig.power * (1 + .16 * u('motor')); this.top = rig.top * (1 + .07 * u('motor')); this.mu = rig.grip * (1 + .09 * u('tires')); this.soft = 1 / ((1 + .3 * u('lift')) * rig.tough); this.axleK = 1 / (1 + .38 * u('diff'));
    this.cap = 1 + .28 * u('batt'); this.gen = .40 + .13 * u('gen'); this.rest = rig.rest + .05 * u('lift'); this.rad = rig.rad;
    this.wheels = [[hw, hl * .8], [-hw, hl * .8], [hw, -hl * .8], [-hw, -hl * .8]].map(([x, z], i) => ({ x: rig.tri && i < 2 ? x * .32 : x, z, c: 0, on: false, spin: 0, front: i < 2, y: 0, was: false }));
    this.axle = 1; this.steerHp = 1; this.charge = 1; this.gas = 1; this.send = .35; this.bumps = []; this.slow = 0; this.ice = 0; this.reset(0);
  }
  reset(z, d = 0) { const x = cx(z) + d; this.p = V(x, ground(x, z) + this.rest + this.rad + .15, z); this.v = V(); this.w = V(); this.q = { x: 0, y: Math.sin(Math.atan(slope(z)) / 2), z: 0, w: Math.cos(Math.atan(slope(z)) / 2) }; this.steer = 0; this.air = 0; this.t = this.t || 0; this.axes(); }
  axes() { const { x, y, z, w } = this.q; this.X = V(1 - 2 * (y * y + z * z), 2 * (x * y + z * w), 2 * (x * z - y * w)); this.Y = V(2 * (x * y - z * w), 1 - 2 * (x * x + z * z), 2 * (y * z + x * w)); this.Z = V(2 * (x * z + y * w), 2 * (y * z - x * w), 1 - 2 * (x * x + y * y)); }
  world(x, y, z) { const { p, X, Y, Z } = this; return V(p.x + X.x * x + Y.x * y + Z.x * z, p.y + X.y * x + Y.y * y + Z.y * z, p.z + X.z * x + Y.z * y + Z.z * z); }
  height(x, z) { let h = ground(x, z); for (const b of this.bumps) { if (b.gone) continue; const dx = x - b.x, dz = z - b.z; if (b.t === 'ramp') { if (Math.abs(dx) < b.wd && dz > 0 && dz < b.len) h += b.h * (dz / b.len) ** 1.25; } else if (b.t === 'log') { const q = dz / .8; if (Math.abs(dx) < b.len / 2 && q * q < 1) h += .36 * (1 - q * q); } else { const q = (dx * dx + dz * dz) / (b.r * b.r); if (q < 1) h += b.h * (1 - q) * (1 - q * .4); } } return h; }
  push(f, r) { const { v, w, X, Y, Z, I } = this; v.x += f.x; v.y += f.y; v.z += f.z; const t = cross(r, f), a = dot(t, X) * I[0], b = dot(t, Y) * I[1], c = dot(t, Z) * I[2]; w.x += X.x * a + Y.x * b + Z.x * c; w.y += X.y * a + Y.y * b + Z.y * c; w.z += X.z * a + Y.z * b + Z.z * c; }
  velAt(r) { const { v, w } = this, c = cross(w, r); return V(v.x + c.x, v.y + c.y, v.z + c.z); }
  get speed() { return dot(this.v, this.Z); }
  get flipped() { return this.Y.y < .35; }
  get mile() { return this.p.z / MI; }
  // gas and brake 0..1, steer -1 (left) .. 1 (right)
  step(dt, inp, ev) {
    const n = Math.max(1, Math.ceil(dt / .0085)), h = dt / n; this.t += dt; this.I = this.I || [1.9, 1.5, 2.6]; let peak = 0, peakFront = false;
    const wob = this.steerHp < .75 ? (1 - this.steerHp) * (.30 * Math.sin(this.t * 1.7) + .16 * Math.sin(this.t * 4.1)) : 0, want = clamp(inp.steer + wob + (inp.panic || 0) * .35 * Math.sin(this.t * 13), -1, 1);
    this.steer += clamp(want - this.steer, -dt * 5.5, dt * 5.5);
    for (let k = 0; k < n; k++) {
      this.axes(); const { p, v, w, X, Y, Z } = this, sp = dot(v, Z), wet = water(p.z) > p.y - this.rest - this.rad * .4 && Math.abs(p.x - cx(p.z)) < 40, roll = this.Y.y;
      v.y -= G * h; let on = 0; const lock = lerp(.62, .17, clamp(Math.abs(sp) / 15, 0, 1)) * (.6 + .4 * this.steerHp), ang = -this.steer * lock, ca = Math.cos(ang), sa = Math.sin(ang);
      const surf = grip(p.z) * (Math.abs(p.x - cx(p.z)) > width(p.z) + .6 ? .86 : 1) * (this.ice > 0 ? .28 : 1), mu = Math.min(1.5, this.mu * 1.25 * lerp(surf, 1, Math.min(.5, (this.up.tires || 0) * .13)));
      for (const W of this.wheels) {
        const a = this.world(W.x, -this.hh * .35, W.z), g = this.height(a.x, a.z), L = this.rest + this.rad, c = L - (a.y - g); W.c = c; W.g = g; W.on = c > 0 && roll > .1; if (!W.on) { W.was = false; continue; } on++;
        const nx = -(this.height(a.x + .25, a.z) - this.height(a.x - .25, a.z)) / .5, nz = -(this.height(a.x, a.z + .25) - this.height(a.x, a.z - .25)) / .5, nl = Math.hypot(nx, 1, nz), N = V(nx / nl, 1 / nl, nz / nl);
        const r = V(a.x - p.x, g - p.y, a.z - p.z), u = this.velAt(r), un = dot(u, N); let F = c * 62 - un * 5.2; if (c > L * .62) { F += (c - L * .62) * 210; if (un < 0) { F -= un * 5; if (-un > peak) { peak = -un; peakFront = W.front; } } } if (!W.was && -un > 5.2 && -un * .8 > peak) { peak = -un * .8; peakFront = W.front; } W.was = true; F = clamp(F, 0, 75);
        let f = W.front ? V(Z.x * ca + X.x * sa, Z.y * ca + X.y * sa, Z.z * ca + X.z * sa) : Z; const fn = dot(f, N); f = V(f.x - N.x * fn, f.y - N.y * fn, f.z - N.z * fn); const fl = Math.hypot(f.x, f.y, f.z) || 1; f.x /= fl; f.y /= fl; f.z /= fl; const s = cross(N, f), us = dot(u, s), uf = dot(u, f);
        let fs = -us * 7.5, ff = 0; const top = this.top * (inp.send ? 1.42 : 1) * (.62 + .38 * this.axle) * (this.quirk === 'track' ? .35 : this.quirk === 'hot' ? .4 : this.quirk === 'clutch' ? .38 : 1) * (this.charge <= 0 ? .16 : 1) * (wet ? .62 : 1);
        if (inp.gas > 0) ff += inp.gas * this.power * (inp.send ? 1.75 : 1) * clamp((top - uf) / (top * .28), 0, 1) * .25 * (this.charge <= 0 ? .75 : 1) * 1.12;
        if (inp.brake > 0) ff += uf > .6 ? -inp.brake * 2.6 * (this.rig.tri ? .7 : 1) : inp.gas ? 0 : -clamp((4.5 + uf) * .8, 0, 1.3); ff -= uf * (wet ? .22 : .035) + this.slow * uf * .3; if (!inp.gas && !inp.brake) ff -= clamp(uf * 1.2, -.9, .9) * (Math.abs(uf) < 1.2 ? 2 : .35);
        const lim = mu * Math.max(F, 1) * 1.05, m = Math.hypot(fs, ff); this.skid = m > lim && Math.abs(us) > 1.6; if (m > lim) { fs *= lim / m; ff *= lim / m; }
        // sideways force acts a little above the ground, which keeps a top-heavy truck on its wheels most of the time
        const hi = V(r.x - s.x * 0, r.y + (this.rig.tri ? .52 : .46) * Math.max(.2, -r.y), r.z); this.push(V(N.x * F * h, N.y * F * h, N.z * F * h), r); this.push(V((s.x * fs + f.x * ff) * h, (s.y * fs + f.y * ff) * h, (s.z * fs + f.z * ff) * h), hi); W.spin += uf / this.rad * h;
      }
      // roof, corners and belly
      for (const [bx, by, bz] of [[1, 1, .7], [-1, 1, .7], [1, 1, -.7], [-1, 1, -.7], [1, -.45, 1], [-1, -.45, 1], [1, -.45, -1], [-1, -.45, -1]]) { const a = this.world(bx * this.hw * 1.05, by * this.hh, bz * this.hl), g = this.height(a.x, a.z), c = g - a.y; if (c <= 0) continue; const r = V(a.x - p.x, a.y - p.y, a.z - p.z), u = this.velAt(r), F = clamp(c * 160 - u.y * 7, 0, 60); if (by > 0 && -u.y > 3 && -u.y * .8 > peak) peak = -u.y * .8; this.push(V(-u.x * 1.6 * h, F * h, -u.z * 1.2 * h), r); }
      this.on = on; const dr = 1 - h * (.02 + (wet ? .25 : 0)); v.x *= dr; v.z *= dr; const wd = 1 - h * (on ? 1.5 : 1.1); w.x *= wd; w.y *= on ? 1 - h * 2.6 : wd; w.z *= wd;
      if (!on && roll > 0) { const lv = cross(Y, V(0, 1, 0)); w.x += lv.x * 5 * h; w.z += lv.z * 5 * h; const pt = (inp.brake - inp.gas * .4) * 1.1 * h; w.x -= X.x * pt; w.z -= X.z * pt; w.y -= this.steer * 1.2 * h; }
      if (on && Math.abs(inp.steer) < .12 && sp > 3) { const e = Math.atan2(Z.x, Z.z) - Math.atan(slope(p.z + sp * .35)); w.y -= clamp(e, -.5, .5) * (this.ease < 1 ? 4.2 : 2.4) * h; } // the ruts pull you along the road a little
      const ml = Math.hypot(w.x, w.y, w.z); if (ml > 9) { w.x *= 9 / ml; w.y *= 9 / ml; w.z *= 9 / ml; }
      p.x += v.x * h; p.y += v.y * h; p.z += v.z * h; const q = this.q, H = h * .5, a = q.x, b = q.y, c = q.z, d = q.w; q.x += H * (w.x * d + w.y * c - w.z * b); q.y += H * (w.y * d + w.z * a - w.x * c); q.z += H * (w.z * d + w.x * b - w.y * a); q.w += H * (-w.x * a - w.y * b - w.z * c); const l = Math.hypot(q.x, q.y, q.z, q.w); q.x /= l; q.y /= l; q.z /= l; q.w /= l; const fl = ground(p.x, p.z) - .3; if (p.y < fl) { p.y = fl + .3; v.y = Math.max(0, v.y); } this.wet = wet;
    }
    this.axes(); this.ice -= dt; this.air = this.on ? 0 : this.air + dt; this.cool = (this.cool || 0) - dt;
    if (peak > 3.9 && this.cool < 0) { this.cool = .35; const d = Math.min(.34, .04 + (peak - 3.9) * .085) * this.soft * this.ease * (.7 + p0(this) * .8); this.hurt(d * this.axleK, peakFront ? d * .55 : d * .15); ev?.('hit', peak); }
    const load = inp.gas * (.45 + .55 * clamp(Math.abs(this.speed) / this.top, .25, 1)) * (inp.send ? 1.25 : 1); this.charge = clamp(this.charge - dt * load * .027 * this.rig.use / this.cap * (this.ease < 1 ? .85 : 1), 0, 1);
    if (this.gas > 0 && this.quirk !== 'gen') { this.gas = Math.max(0, this.gas - dt * .0052); this.charge = Math.min(1, this.charge + dt * .026 * this.gen / this.cap); }
    if (inp.send) this.send = Math.max(0, this.send - dt * .24);
  }
  hurt(a, s) { this.axle = Math.max(0, this.axle - a); this.steerHp = Math.max(.12, this.steerHp - s); }
  // bump into something solid; returns how hard
  bonk(x, z, r, give = 0) { const p = this.p, R = r + this.hw * 1.15; let best = 0; for (const o of [this.hl * .62, -this.hl * .62]) { const ax = p.x + this.Z.x * o, az = p.z + this.Z.z * o, dx = ax - x, dz = az - z, d = Math.hypot(dx, dz); if (d >= R || d < 1e-4) continue; const nx = dx / d, nz = dz / d, vn = this.v.x * nx + this.v.z * nz; p.x += nx * (R - d) * (1 - give); p.z += nz * (R - d) * (1 - give); if (vn < 0) { const j = -vn * (1.32 - give); this.v.x += nx * j; this.v.z += nz * j; this.w.y += clamp((nx * this.Z.z - nz * this.Z.x) * o, -1, 1) * -vn * -.16; best = Math.max(best, -vn); } } return best; }
}
