// One attempt at the 100 miles: rules only, no drawing. Tells the outside what happened through this.ev(name, data).
import { MI, END, CH, CAMPS, features, trees, ground, cx, width, slope, clamp, rng, zoneAt } from './trail.js';
import { Car } from './car.js';
import { MARKS } from './data.js';
export const EASE = { easy: { name: 'Support truck follows', dmg: .5, geese: .6, winch: 5 }, normal: { name: 'On our own', dmg: 1, geese: 1, winch: 2 }, hard: { name: 'Edwon’t’s luck', dmg: 1.45, geese: 1.4, winch: 1 } };
export class Run {
  constructor(o) {
    this.o = o; this.E = EASE[o.ease] || EASE.normal; this.car = new Car(o.rig, o.up, this.E.dmg); this.ev = o.ev || (() => { }); this.R = rng(o.seed * 31 + 5); this.chunks = new Map(); this.feats = []; this.geese = []; this.movers = []; this.trees = [];
    this.winch = this.E.winch + (o.up.winch || 0); this.cash = 0; this.trash = 0; this.time = 0; this.quirk = null; this.taps = 0; this.qCool = 12; this.stuck = 0; this.canWinch = false; this.empty = 0; this.over = null; this.tows = o.tows || 0; this.start = o.start || 0; this.zone = -1; this.camps = CAMPS.filter(c => c > this.start); this.marks = MARKS.filter(m => m.mi > this.start); this.honks = 0; this.air = 0; this.nAir = 0; this.nGeese = 0; this.ducks = 0; this.count = {}; this.heat = 0; this.trailQ = 0; this.stick = 0; this.maxZ = 0; this.gDone = 0;
    this.car.reset(this.start * MI + 2); if (o.car) Object.assign(this.car, o.car); this.load();
  }
  get mile() { return clamp(this.car.p.z / MI, 0, 100); }
  load() {
    const c = Math.floor(this.car.p.z / CH), a = c - 1, b = c + 8; if (this.loaded === c) return; this.loaded = c;
    for (const k of this.chunks.keys()) if (k < a || k > b) this.chunks.delete(k);
    for (let k = Math.max(0, a); k <= b; k++) if (!this.chunks.has(k)) { const F = features(k, this.o.seed); for (const f of F) { f.y = ground(f.x, f.z); f.id = k + ':' + F.indexOf(f); if (f.t === 'geese') for (let j = 0; j < f.n; j++) this.geese.push({ home: f, x: f.x + (this.R() - .5) * 4, z: f.z + (this.R() - .5) * 4, y: 0, a: this.R() * 6, st: 'idle', t: this.R() * 3, sp: .9 + this.R() * .2, id: Math.random() }); if (f.t === 'traffic') this.movers.push({ t: 'traffic', x: f.x, z: f.z, d: f.d, v: f.v, k: f.k, a: 0, y: f.y }); if (f.t === 'bear') this.movers.push({ t: 'bear', x: f.x, z: f.z, d: f.d, dir: f.v, a: 0, y: f.y, st: 'wait' }); } this.chunks.set(k, { F, T: trees(k) }); }
    this.feats = [...this.chunks.values()].flatMap(q => q.F); this.trees = [...this.chunks.values()].flatMap(q => q.T).filter(t => t.e < 14 && t.id !== 'desert');
    const z = this.car.p.z; this.geese = this.geese.filter(g => g.st === 'on' || g.z > z - 70); this.movers = this.movers.filter(m => m.z > z - 60); this.ev('chunks');
  }
  say(k, p = 1) { if (this.R() < p) this.ev('say', k); }
  honk() { this.ev('honk'); const p = this.car.p; let on = this.geese.filter(g => g.st === 'on'); if (this.o.rig.dump) { this.ev('tip', on.length); if (on.length) { for (const g of on) this.drop(g); this.gain(.08); this.say('tip', .7); } } else if (on.length && ++this.honks >= 3) { this.honks = 0; const g = on[0]; this.drop(g); } for (const g of this.geese) if (g.st === 'idle' && g.z > p.z && g.z - p.z < 45) { g.st = 'part'; g.side = Math.sign(g.x - p.x) || 1; } for (const m of this.movers) if (m.t === 'bear' && m.z - p.z < 40) m.st = 'run'; }
  drop(g) { g.st = 'fly'; g.t = 0; g.side = this.R() < .5 ? -1 : 1; this.gDone++; this.ev('gooseoff'); }
  fix() { if (!this.quirk) return; if (++this.taps >= this.quirk.n) { this.car.quirk = null; this.ev('fixed', this.quirk); this.quirk = null; this.qCool = 16; this.heat = 0; } else this.ev('tap', this.taps); }
  breakIt() { if (this.quirk || this.qCool > 0) return; this.quirk = this.o.rig.quirk; this.taps = 0; this.car.quirk = this.quirk.id; this.ev('quirk', this.quirk); }
  rescue() {
    if (!this.canWinch) return; const c = this.car, free = this.winch > 0; if (free) this.winch--; else c.charge = Math.max(.02, c.charge - .14); let z = c.p.z, best = 0, bd = -1;
    for (let k = 0; k < 14; k++) { const zz = z + (k >> 1) * 1.6, w = width(zz) - 1.2, d = (k & 1 ? .5 : -.5) * w * (k % 4 < 2 ? 1 : .2), x = cx(zz) + d; let m = 9; for (const f of this.feats) if (!f.gone && (f.t === 'boulder' || f.t === 'log' || f.t === 'rock')) m = Math.min(m, Math.hypot(f.x - x, f.z - zz) - (f.r || 1.6)); if (m > bd + .3) { bd = m; best = [zz, d]; } }
    c.reset(best[0], best[1]); this.stuck = 0; this.canWinch = false; this.ev('winched', free);
  }
  gain(a) { const c = this.car; c.send = Math.min(1, c.send + a); }
  update(dt, inp) {
    if (this.over || this.hold) return; const c = this.car, p = c.p; this.time += dt; this.qCool -= dt;
    const on = this.geese.filter(g => g.st === 'on').length, I = { ...inp, panic: on ? Math.min(1, .4 + on * .3) * this.E.geese : 0 }; if (c.quirk === 'stick') { I.gas = 1; } I.send = inp.send && c.send > .01 && c.charge > 0; if (I.send) I.gas = Math.max(I.gas, 1); this.sending = I.send; if (I.send && !this.wasSend) this.ev('send'); this.wasSend = I.send;
    c.bumps = this.feats.filter(f => (f.t === 'rock' || f.t === 'hole' || f.t === 'ramp' || f.t === 'log') && Math.abs(f.z - p.z) < 11);
    c.step(dt, I, (n, v) => { this.ev(n, v); if (v > 6.4 && this.R() < .55 && this.o.rig.quirk.id !== 'stick') this.breakIt(); this.say(v > 9 ? 'big' : 'hit', .4); });
    this.load(); const sp = c.speed, z = p.z; if (z > this.maxZ) this.maxZ = z;
    // rig quirks that come from driving, not from bumps
    this.trailQ += Math.abs(sp) * dt; if (this.o.rig.quirk.id === 'stick' && this.trailQ > 520 && sp > 6) { this.trailQ = 0; this.breakIt(); } if (this.o.rig.quirk.id === 'hot') { this.heat = clamp(this.heat + dt * (inp.gas > .9 ? .022 : -.09), 0, 1); if (this.heat >= 1) this.breakIt(); }
    if (!c.on && c.air > .1) this.air = c.air; else if (this.air) { if (this.air > .5 && c.Y.y > .5) { this.gain(this.air * .22); this.nAir++; this.ev('air', this.air); this.say('air', .5); for (const g of this.geese) if (g.st === 'on' && this.air > .7) this.drop(g); } this.air = 0; }
    this.things(dt, inp); this.birds(dt); this.moving(dt);
    // stuck, upside down or off in the trees
    const off = Math.abs(p.x - cx(z)) - width(z); this.lost = off > 15; if (c.flipped && Math.abs(sp) < 2.5) this.stuck += dt * 1.6; else if ((inp.gas > 0 || I.gas > 0) && Math.abs(sp) < .45 && c.charge > .01) this.stuck += dt; else if (off > 17) this.stuck += dt * 2; else this.stuck = Math.max(0, this.stuck - dt * 3); if (c.flipped && !this.wasFlip) { this.ev('roll'); c.hurt(.05 * this.E.dmg * c.axleK * c.soft, .05 * this.E.dmg); this.say('roll'); } this.wasFlip = c.flipped;
    const cw = this.stuck > 1.6; if (cw && !this.canWinch) this.ev('stuck'); if (cw) this.canWinch = true; else if (this.stuck === 0) this.canWinch = false;
    if (c.wet && !this.wasWet) { this.ev('splash', Math.abs(sp)); this.say('water', .25); } this.wasWet = c.wet; if (c.charge < .2 && !this.low) { this.low = true; this.ev('low'); this.say('low'); } if (c.charge > .35) this.low = false;
    const k = zoneAt(z / MI); if (k !== this.zone) { this.zone = k; this.ev('zone', k); }
    while (this.marks.length && z / MI >= this.marks[0].mi) this.ev('mark', this.marks.shift());
    if (this.camps.length && z / MI >= this.camps[0]) { const m = this.camps.shift(); this.hold = true; this.ev('camp', m); }
    this.empty = c.charge < .004 ? this.empty + dt : Math.max(0, this.empty - dt); if (c.axle <= 0) this.end('axle'); else if (this.empty > 7 && Math.abs(sp) < 3.2) this.end('power'); if (z >= END) this.end('win');
  }
  end(why) { this.over = why; this.ev('over', why); }
  things(dt, inp) {
    const c = this.car, p = c.p, by = p.y - c.hh; const sp = Math.abs(c.speed);
    for (const f of this.feats) {
      if (f.gone || Math.abs(f.z - p.z) > 9) continue; const dx = f.x - p.x, dz = f.z - p.z, d2 = dx * dx + dz * dz;
      switch (f.t) {
        case 'boulder': { if (d2 > 20) break; if (c.rig.plow && c.quirk !== 'track' && d2 < (f.r + 1.3) ** 2 && c.speed > 1.2) { f.gone = 'plow'; c.v.x *= .72; c.v.z *= .72; this.gain(.05); this.ev('plow', f); this.say('plow', .3); break; } if (by > f.y + f.r) break; const j = c.bonk(f.x, f.z, f.r * .92); if (j > 2) this.crash(j, f); break; }
        case 'rock': case 'log': if (c.rig.plow && c.quirk !== 'track' && c.speed > 1 && Math.abs(dz) < 1.7 && Math.abs(dx) < (f.len / 2 || f.r) + .6) { f.gone = 'plow'; this.gain(.02); this.ev('plow', f); this.say('plow', .2); } break;
        case 'cone': if (d2 < 1.1) { f.gone = 'hit'; this.ev('cone', f); this.say('cone', .3); } break;
        case 'ice': if (d2 < f.r * f.r && c.on) c.ice = .25; break;
        case 'cash': case 'gas': case 'tape': case 'mac': case 'donut': case 'trash': case 'duckling': case 'shovel': if (d2 < 3.6 && Math.abs(p.y - f.y - .5 - (f.up || 0)) < 1.9) { f.gone = 'got'; this.got(f); } break;
      }
    }
    for (const t of this.trees) { const dz = t.z - p.z; if (Math.abs(dz) > 3 || Math.abs(t.x - p.x) > 3) continue; const j = c.bonk(t.x, t.z, .28 * t.s); if (j > 2) { this.crash(j, t); } }
  }
  crash(j, o) { const c = this.car; if (this.cr > this.time) return; this.cr = this.time + .5; const d = Math.min(.42, .05 + j * .042) * (.7 + this.mile * .008) * this.E.dmg / c.rig.tough; c.hurt(d * .55 * c.axleK, d); this.ev('crash', j); this.say(j > 7 ? 'big' : 'hit', .6); if (j > 6 && this.R() < .5 && this.o.rig.quirk.id !== 'stick') this.breakIt(); }
  got(f) {
    const c = this.car; this.count[f.t] = (this.count[f.t] || 0) + 1;
    if (f.t === 'cash') { this.cash += this.o.rig.dump ? 3 : 2; this.gain(.012); } if (f.t === 'gas') { c.gas = Math.min(1, c.gas + .5); c.charge = Math.min(1, c.charge + .2 / c.cap); this.say('gas', .6); } if (f.t === 'tape') { c.axle = Math.min(1, c.axle + .16); c.steerHp = Math.min(1, c.steerHp + .25); this.say('tape', .7); }
    if (f.t === 'mac') { this.gain(.3); this.say('mac', .7); } if (f.t === 'donut') { this.gain(1); this.say('donut'); } if (f.t === 'trash') { this.trash++; this.cash += this.o.rig.dump ? 8 : 4; this.say('trash', .15); } if (f.t === 'duckling') this.ducks++; this.ev('got', f);
  }
  birds(dt) {
    const c = this.car, p = c.p, vest = this.o.up.vest ? .5 : 1; let slot = 0;
    for (const g of this.geese) {
      g.t += dt; const dx = p.x - g.x, dz = p.z - g.z, d = Math.hypot(dx, dz);
      if (g.st === 'idle') { g.a += Math.sin(g.t * .9 + g.sp * 40) * dt * .8; g.x += Math.sin(g.a) * .35 * dt; g.z += Math.cos(g.a) * .35 * dt; if (d < 13 && dz < 3) { g.st = 'mad'; g.t = 0; if (!g.home.told) { g.home.told = 1; this.nGeese++; this.ev('geese'); this.say('goose'); } } }
      else if (g.st === 'part') { const e = g.x - cx(g.z); g.x += g.side * 4.6 * dt; g.a = g.side * 1.57; if (Math.abs(e) > width(g.z) + 1.5 && Math.sign(e) === g.side) { g.st = 'calm'; } }
      else if (g.st === 'calm') { g.a += dt * .3; }
      else if (g.st === 'mad') { const v = Math.max(6.5, Math.min(13.5, Math.abs(c.speed) * 1.0 + 1.6)) * g.sp * (g.t < .5 ? .2 : 1); g.a = Math.atan2(dx, dz); if (d > .1) { g.x += dx / d * v * dt; g.z += dz / d * v * dt; } g.up = Math.min(.9, g.t * .6); if (d < 1.25 && g.t > .5) { if (this.geese.filter(q => q.st === 'on').length < 1 && !g.home.on) { g.home.on = 1; g.st = 'on'; g.t = 0; this.honks = 0; this.ev('gooseon'); this.say('on'); } else { g.st = 'fly'; g.t = 0; g.side = 1; } } else if (d < 1.6 && !g.hop) { g.hop = 1; this.ev('hop'); } if (g.t > 7.5 * this.E.geese * vest || d > 40) { g.st = 'fly'; g.t = 0; g.side = g.sp > 1 ? 1 : -1; this.gDone++; this.ev('gooselost'); this.gain(.06); } }
      else if (g.st === 'on') { g.slot = slot++; g.x = p.x; g.z = p.z; c.send = Math.max(0, c.send - dt * .03 * this.E.geese); if (g.t > 10 * vest) this.drop(g); }
      else if (g.st === 'fly') { g.up = (g.up || 0) + dt * 2.6; g.x += g.side * 5 * dt; g.z += 3 * dt; g.a = g.side; if (g.t > 4) g.st = 'dead'; }
      if (g.st !== 'on' && g.st !== 'fly') g.y = ground(g.x, g.z) + (g.st === 'mad' ? g.up * .7 : 0); else if (g.st === 'fly') g.y = Math.max(g.y + dt * 2, ground(g.x, g.z) + g.up);
    } this.geese = this.geese.filter(g => g.st !== 'dead');
  }
  moving(dt) {
    const c = this.car, p = c.p;
    for (const m of this.movers) {
      const far = m.z - p.z; if (m.t === 'traffic') { if (far > 130) continue; m.z += m.v * dt; m.x = cx(m.z) + m.d; const b = Math.atan(slope(m.z)); m.a = m.v < 0 ? b + Math.PI : b; m.y = ground(m.x, m.z); if (Math.abs(far) < 6) { for (const o of [-1.5, 0, 1.5]) { const j = c.bonk(m.x + Math.sin(b) * o, m.z + o, 1.15); if (j > 0 || Math.hypot(m.x - p.x, m.z + o - p.z) < 1.9) { if (!m.hit) { m.hit = 1; this.ev('honked'); this.crash(Math.max(4, Math.abs(c.speed - m.v) * .6), m); this.say('traffic'); } c.v.z += Math.sign(m.v) * 1.5; } } if (!m.hit && !m.near && Math.abs(far) < 2) { m.near = 1; this.gain(.05); this.ev('near'); } } }
      else { if (m.st === 'wait' && far < 34) { m.st = 'walk'; this.ev('bear'); this.say('bear'); } if (m.st === 'walk' || m.st === 'run') { const v = m.st === 'run' ? 6 : 1.9; m.d += m.dir * v * dt; m.x = cx(m.z) + m.d; m.a = m.dir * 1.57; m.w = v; if (Math.abs(m.d) > 22) m.st = 'gone'; } m.y = ground(m.x, m.z); if (Math.abs(far) < 4 && m.st !== 'gone') { const j = c.bonk(m.x, m.z, .85); if (j > .5 && !m.hit) { m.hit = 1; m.st = 'run'; c.send = Math.max(0, c.send - .4); this.crash(j * .7, m); this.ev('bearhit'); this.say('bearhit'); } } }
    }
  }
  // what you do at camp: two picks
  camp(what) { const c = this.car; if (what === 'weld') { c.axle = Math.min(1, c.axle + .4); c.steerHp = 1; } if (what === 'charge') { c.charge = Math.min(1, c.charge + .55); c.gas = 1; } if (what === 'mac') { const n = this.R(); this.gain(1); return n < .45 ? 'spiral' : n < .8 ? 'skinny' : 'soup'; } if (what === 'cast') { this.cash += 45; } if (what === 'winch') this.winch += 2; }
  get pay() { return Math.round(this.cash + Math.max(0, this.mile - this.start) * 4.2 + this.nAir * 3 + this.gDone * 2); }
}
