// The trail as pure maths: no drawing in here, so the test bot in tools/ can drive it without a browser.
// Forward is +z. The driver's right is -x. One "mile" on the sign is 60 real metres.
export const MI = 60, END = 100 * MI, CH = 40;
export const clamp = (x, a, b) => x < a ? a : x > b ? b : x, lerp = (a, b, t) => a + (b - a) * t, smooth = t => (t = clamp(t, 0, 1), t * t * (3 - 2 * t));
export const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const hash = (x, y) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
export const noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g); return lerp(lerp(hash(i, j), hash(i + 1, j), u), lerp(hash(i, j + 1), hash(i + 1, j + 1), u), v) * 2 - 1; };

// hill: size of the ups and downs, bend: how twisty, w: half width, rough: bumps, mu: grip
export const ZONES = [
  { id: 'town', name: 'Downtown Sandpile', from: -10, hill: .12, bend: .18, w: 5.4, rough: .012, mu: 1.0, side: .02, tree: .25 },
  { id: 'forest', name: 'Two-Track 9', from: 3, hill: .85, bend: 1, w: 4.6, rough: .10, mu: .9, side: 1, tree: 1 },
  { id: 'swamp', name: 'The Troubled Swamp', from: 21, hill: .0, bend: .7, w: 4.4, rough: .11, mu: .78, side: .10, tree: .55 },
  { id: 'rock', name: 'Diff Breaker Ridge', from: 36, hill: 1, bend: .85, w: 4.8, rough: .17, mu: .92, side: 1.15, tree: .5 },
  { id: 'desert', name: 'Organ Desert', from: 52, hill: .75, bend: .75, w: 5.8, rough: .12, mu: .82, side: .35, tree: .35 },
  { id: 'snow', name: 'The Storm Everyone Mentioned', from: 70, hill: .7, bend: .8, w: 4.8, rough: .09, mu: .62, side: .8, tree: .9 },
  { id: 'mountain', name: 'Ethanol’s Mountain', from: 86, hill: .45, bend: .9, w: 4.6, rough: .13, mu: .88, side: 1.2, tree: .8 },
];
export const zoneAt = mi => { let k = 0; while (k < ZONES.length - 1 && mi >= ZONES[k + 1].from) k++; return k; };
// which two zones, and how far between them
export const mix = mi => { const k = zoneAt(mi), a = ZONES[k], n = ZONES[k + 1], p = ZONES[k - 1]; if (n && n.from - mi < .8) return [k, k + 1, smooth(.5 * (1 - (n.from - mi) / .8))]; if (p && mi - a.from < .8) return [k - 1, k, smooth(.5 + .5 * (mi - a.from) / .8)]; return [k, k, 0]; };
const val = (z, key) => { const [a, b, t] = mix(z / MI); return lerp(ZONES[a][key], ZONES[b][key], t); };

const STEP = 2, Z0 = -400, N = Math.ceil((END + 900 - Z0) / STEP), T = { x: new Float32Array(N), y: new Float32Array(N), w: new Float32Array(N), r: new Float32Array(N), mu: new Float32Array(N), sL: new Float32Array(N), sR: new Float32Array(N) };
{ let hy = 0, cx = 0;
  for (let i = 0; i < N; i++) {
    const z = Z0 + i * STEP, mi = z / MI, H = val(z, 'hill'), B = val(z, 'bend'), S = val(z, 'side');
    // slopes are added up instead of heights, so a change of zone never makes a cliff
    let dy = H * (.105 * Math.cos(z / 66) + .13 * Math.cos(z / 29 + 1) + .05 * Math.cos(z / 210 + 2));
    if (mi > 86) dy += smooth((mi - 86) / 1) * smooth((99.6 - mi) / .8) * (.12 + .11 * Math.max(0, Math.sin(z / 58)));
    if (mi > 23 && mi < 35) dy += .10 * Math.cos(z / 9.55); // shallow dips that hold water
    let dx = B * (.30 * Math.cos(z / 88 + .4) + .26 * Math.cos(z / 41) + .15 * Math.cos(z / 250)); dx *= 1 - .85 * smooth((mi - 98.4) / 1);
    hy += dy * STEP; cx += dx * STEP; T.x[i] = cx; T.y[i] = hy; T.w[i] = val(z, 'w') + 5 * smooth((mi - 99.2) / .5); T.r[i] = val(z, 'rough') * (1 - .8 * smooth((mi - 99.3) / .4)); T.mu[i] = val(z, 'mu');
    const k = Math.sin(z / 170 + 1.1), j = noise(z / 60, 7) * .5; T.sL[i] = S * (.75 * k + j); T.sR[i] = S * (-.75 * k + j); if (mi > 98.6) { T.sL[i] = lerp(T.sL[i], -.6, smooth((mi - 98.6) / .8)); T.sR[i] = lerp(T.sR[i], .3, smooth((mi - 98.6) / .8)); const k = smooth((mi - 99.6) / .3) * smooth((100.75 - mi) / .3); T.sL[i] = lerp(T.sL[i], -.02, k); }
  }
}
const at = (A, z) => { const f = clamp((z - Z0) / STEP, 0, N - 1.001), i = f | 0; return A[i] + (A[i + 1] - A[i]) * (f - i); };
export const cx = z => at(T.x, z), cy = z => at(T.y, z), width = z => at(T.w, z), grip = z => at(T.mu, z), slope = z => (cx(z + 1.5) - cx(z - 1.5)) / 3;
export const SWAMP = { from: 22.2 * MI, to: 35.6 * MI }; { let s = 0, n = 0; for (let z = SWAMP.from + 60; z < SWAMP.to - 60; z += 2) { s += cy(z); n++; } SWAMP.y = s / n - .28; }
export const BRIDGE = [27.2 * MI, 27.75 * MI]; for (let z = BRIDGE[0] - 10; z < BRIDGE[1] + 10; z += STEP) { const i = Math.round((z - Z0) / STEP), k = smooth(Math.min(z - BRIDGE[0] + 10, BRIDGE[1] + 10 - z) / 10); T.y[i] = lerp(T.y[i], SWAMP.y + .5, k); T.r[i] *= 1 - k * .97; }
export const water = z => z > SWAMP.from && z < SWAMP.to ? SWAMP.y : -1e9;
// the bare ground, without loose rocks and ramps
export function ground(x, z) {
  const f = clamp((z - Z0) / STEP, 0, N - 1.001), i = f | 0, t = f - i, g = A => A[i] + (A[i + 1] - A[i]) * t, d = x - g(T.x), a = Math.abs(d), w = g(T.w), r = g(T.r); let h = g(T.y);
  const e = a - w; h += r * (noise(x * .55, z * .42) * .9 + noise(x * .21 + 9, z * .17) * 1.1) * (e > 0 ? 1.6 : 1); if (r > .05) h -= .09 * Math.exp(-((a - 1) ** 2) * 3);
  if (e > 0) { const s = d > 0 ? g(T.sL) : g(T.sR), p = e * e / (e + 5); h += s > 0 ? s * p * .72 : -15 * (1 - Math.exp(s * p * .72 / 15)); h += Math.min(1, e / 12) * (noise(x * .06, z * .06) * 2.6 + noise(x * .017 + 4, z * .017) * Math.min(26, e * .32)) * Math.min(1, Math.abs(s) * 2 + .25); }
  return h;
}

// ---- what is lying on the road. Chunks are built from a few fair patterns, always with a way through ----
export const CAMPS = [20, 40, 60, 80];
const POOL = {
  town: ['traffic', 'traffic', 'cones', 'holes', 'geese'], forest: ['rocks', 'log', 'ramp', 'gate', 'geese', 'holes', 'rocks', 'bear'], swamp: ['log', 'holes', 'geese', 'gate', 'bear', 'rocks', 'geese'],
  rock: ['rocks', 'slalom', 'gate', 'ramp', 'rocks', 'log', 'geese'], desert: ['ramp', 'rocks', 'traffic', 'geese', 'slalom', 'ramp', 'holes'], snow: ['ice', 'gate', 'log', 'ice', 'geese', 'rocks', 'bear', 'ramp'], mountain: ['rocks', 'gate', 'slalom', 'log', 'geese', 'rocks', 'bear'],
};
export function features(i, seed) {
  const R = rng(i * 7919 + seed * 104729 + 13), z0 = i * CH, mi = z0 / MI, out = [], add = (t, d, dz, o = {}) => { const z = z0 + dz; out.push({ t, z, d, x: cx(z) + d, ...o }); }; if (mi < 0 || mi > 99) return out;
  const zone = ZONES[zoneAt(mi)].id, w = width(z0 + 20) - .9, side = R() < .5 ? -1 : 1, heat = clamp(mi / 90, 0, 1), camp = CAMPS.some(c => Math.abs(c * MI - (z0 + CH / 2)) < CH * .85);
  const rock = (d, dz, s) => add('rock', d, dz, { r: s, h: s * .52, k: R() }), boulder = (d, dz, s) => add('boulder', d, dz, { r: s, k: R() });
  const P = camp || mi < .55 ? '' : POOL[zone][Math.floor(R() * POOL[zone].length)];
  let lane = (R() * 2 - 1) * w * .7; // where the goodies go: a line that is always open
  if (P === 'rocks') { const n = 3 + Math.floor(R() * 3 + heat * 3); for (let k = 0; k < n; k++) rock((R() * 2 - 1) * w, 3 + k * 34 / n + R() * 2, .5 + R() * (.35 + heat * .35)); }
  if (P === 'gate') { const g = -side * w * .45; boulder(g + 2.5 + .5 * R(), 18, .95 + R() * .4); boulder(g - 2.5 - .5 * R(), 18 + R() * 3, .9 + R() * .4); lane = g; }
  if (P === 'slalom') { for (let k = 0; k < 3; k++) boulder(side * (k % 2 ? -1 : 1) * w * .55, 5 + k * 13, 1 + R() * .35); lane = 0; }
  if (P === 'log') { add('log', side * w * .62, 16, { len: w * 1.12 }); lane = -side * w * .6; }
  if (P === 'holes') { const n = 3 + Math.floor(R() * 3); for (let k = 0; k < n; k++) add('hole', (R() * 2 - 1) * w, 3 + k * 34 / n, { r: 1 + R() * .7, h: -.26 - .12 * R() }); }
  if (P === 'cones') { for (let k = 0; k < 5; k++) add('cone', side * (w - k * .95), 8 + k * 3.2); lane = -side * w * .6; }
  if (P === 'ice') { for (let k = 0; k < 2; k++) add('ice', (R() * 2 - 1) * w * .4, 8 + k * 17, { r: 3.4 }); }
  if (P === 'ramp') { const d = side * w * .4; add('ramp', d, 12, { len: 7, h: 1.15 + R() * .35, wd: 1.9 }); lane = d; for (let k = 0; k < 3; k++) add('cash', d, 22 + k * 3.4, { up: 2.6 - Math.abs(k - .6) * .5 }); }
  if (P === 'geese') add('geese', (R() * 2 - 1) * 2, 20, { n: 3 + Math.floor(R() * 2 + heat * 2) });
  if (P === 'traffic') { add('traffic', 2.5, 34, { v: -7 - R() * 4, k: R() }); if (R() < .6) add('traffic', -2.5, 26, { v: 4.5 + R() * 2, k: R() }); lane = -.6; }
  if (P === 'bear') add('bear', side * (w + 3), 22, { v: -side });
  if (P && P !== 'ramp') { const n = 2 + (R() < .4); for (let k = 0; k < n; k++) add('cash', lane, 6 + k * 3 + R() * 14 * (P === 'rocks')); }
  if (i % 7 === 4 && !camp) add('gas', (R() * 2 - 1) * w * .75, 36); if (i % 10 === 6 && !camp) add('tape', (R() * 2 - 1) * w * .75, 2);
  if (R() < .26 && P) add('mac', (R() * 2 - 1) * w * .8, 30 + R() * 6); if (i % 31 === 17) add('donut', side * w * .8, 24);
  if (i % 27 === 9 && i < 140) add('duckling', side * (w + .4), 12, { n: (i / 27) | 0 }); // five of them in the whole trip
  if (i === 46) add('shovel', -side * (w - .2), 20);
  if (R() < .5) add('trash', side * (w + .3), 8 + R() * 20, { k: R() });
  return out;
}

// Trees and scrub. Shared, because you can hit the ones by the road.
export function trees(i) {
  const R = rng(i * 6151 + 77), out = [], z0 = i * CH, mi = z0 / MI, id = ZONES[zoneAt(clamp(mi, 0, 99))].id, n = Math.round(46 * val(z0 + 20, 'tree')); if (mi > 99.7) return out;
  for (let k = 0; k < n; k++) { const z = z0 + R() * CH, s = R() < .5 ? -1 : 1, e = 1.6 + R() * R() * 75, x = cx(z) + s * (width(z) + e), y = ground(x, z), a = R(), b = R(), c = R(); if (y < water(z) + .1 || id === 'town' && e < 12 || mi > 98.8 && e < 16 || out.some(t => (t.x - x) ** 2 + (t.z - z) ** 2 < (id === 'desert' ? 2 : 5))) continue; out.push({ x, y, z, e, s: .7 + a * .75, a: b * 6.28, k: c, id }); } return out;
}
