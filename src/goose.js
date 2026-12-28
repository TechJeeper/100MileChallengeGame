// Foreman Gary and the rest of the union: scanned geese with moving necks, legs and wings.
import * as THREE from 'three';
import { Kit } from './models.js';
import { bird } from './stock.js';
export function goose(o = {}) {
  const { root: b, at, wings, vest } = bird(o.grey ? 'gander' : 'goose'), r = new THREE.Group(); r.add(b);
  if (o.band) vest(o.band);
  if (o.hat) { const q = new Kit(); q.add(new THREE.SphereGeometry(.058, 22, 10, 0, 6.2832, 0, 1.571), '#f2c21a', 0, .066, .03, { sy: .95, sz: 1.2, rx: -.05, m: 'paint' }).add(new THREE.CylinderGeometry(.072, .078, .008, 28), '#f2c21a', 0, .064, .04, { sz: 1.22, rx: -.05, m: 'paint' }).add(new THREE.TorusGeometry(.0575, .005, 6, 18, 3.1416), '#e0ad0c', 0, .066, .03, { ry: 1.5708, sx: 1.2, sy: .95, m: 'paint' }); at.Head.add(q.done()); }
  const N = [at.Neck, at.Neck1, at.Neck2, at.Head], neck = (a, b, c, d) => { N[0].rotation.x = a; N[1].rotation.x = b; N[2].rotation.x = c; N[3].rotation.x = d; }, ph = Math.random() * 9;
  return { root: r, pose(t, st, v) { t += ph; const mad = st === 'mad' || st === 'fly' || st === 'on', f = Math.sin(t * 21);
    wings.forEach((w, i) => { const e = i ? 1 : -1; w.visible = mad; w.rotation.z = e * (.3 + f * .62); w.rotation.y = e * (st === 'fly' ? .15 : .4); w.rotation.x = -.12; }); const W = st === 'fly' ? 0 : v || (st === 'mad' ? 1 : 0), k = t * (st === 'mad' ? 20 : 7); [at.L_Thigh, at.R_Thigh].forEach((l, i) => { const s = Math.sin(k + i * 3.1416); l.rotation.x = st === 'fly' ? .9 : s * .55 * W; }); [at.L_Foot, at.R_Foot].forEach((l, i) => l.rotation.x = st === 'fly' ? .8 : Math.max(0, Math.cos(k + i * 3.1416)) * .7 * W);
    if (st === 'mad') neck(.75, .35 + Math.sin(t * 9) * .1, -.1, -.85); else if (st === 'on') neck(.25 + Math.sin(t * 13) * .25, .15, 0, -.2 + Math.sin(t * 13 + 1) * .3); else if (st === 'fly') neck(.7, .4, .0, -1); else { const g = Math.max(0, Math.sin(t * .37)) ** 10, l = Math.sin(t * .9) * .5; neck(g * 1.25 + Math.sin(k) * .05 * W, g * .8, g * .35, -g * .5); N[2].rotation.y = l * .5 * (1 - g); N[3].rotation.y = l * .6 * (1 - g); } if (at.Tail) at.Tail.rotation.y = Math.max(0, Math.sin(t * .8)) ** 14 * Math.sin(t * 30) * .4; } };
}
