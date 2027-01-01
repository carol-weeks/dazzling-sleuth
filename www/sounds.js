// SPDX-License-Identifier: AGPL-3.0-or-later
// Dazzling Sleuth: every sound effect and tune is made here, by a small
// synthesizer, at 48,000 samples a second in stereo. The Linux app saves them
// as 24-bit WAV files; the phone and Windows app plays them with Web Audio.
// Copyright (C) 2026 Carol and Josh (jhdrummer3). All tunes are original.
"use strict";
// The whole kit is one function, so the apps can also run it in the background
// (a Web Worker on phones and Windows, a helper process on Linux).
function SonaSoundKit() {
var SOUND_RATE = 48000;

function sbuf(sec) { const n = Math.max(1, Math.ceil(sec * SOUND_RATE)); return { l: new Float32Array(n), r: new Float32Array(n) }; }
function mtof(m) { return 440 * Math.pow(2, (m - 69) / 12); }
var WAVES = {
  square: x => x < 0.5 ? 0.55 : -0.55,
  pulse: x => x < 0.25 ? 0.55 : -0.55,
  tri: x => 4 * Math.abs(x - 0.5) - 1,
  saw: x => 2 * x - 1,
  organ: x => 0.6 * Math.sin(6.2832 * x) + 0.3 * Math.sin(12.566 * x) + 0.15 * Math.sin(25.13 * x),
  sine: x => Math.sin(6.2832 * x)
};
// One note. env: "pluck" fades away, "pad" swells, else short attack and release.
function tone(b, t0, dur, f0, f1, kind, vol, pan, env, vib) {
  const R = SOUND_RATE, s0 = Math.floor(t0 * R), n = Math.min(Math.floor(dur * R), b.l.length - s0);
  if (n <= 0) return;
  const w = WAVES[kind] || WAVES.sine, L = b.l, Rr = b.r;
  const gl = vol * Math.min(1, 1 - (pan || 0)), gr = vol * Math.min(1, 1 + (pan || 0));
  const full = Math.floor(dur * R);
  const att = env === "pad" ? Math.min(0.25, dur / 3) * R : 0.004 * R, rel = Math.min(0.06, dur / 4) * R;
  const decay = env === "pluck" ? Math.exp(-5 / full) : 1, df = (f1 - f0) / full / R;
  let ph = 0, e2 = 1, f = f0 / R, vm = 1;
  for (let i = 0; i < n; i++) {
    if (vib && (i & 31) === 0) vm = 1 + vib * Math.sin(2 * Math.PI * 5.5 * i / R);
    ph += f * vm; if (ph >= 1) ph -= 1;
    f += df;
    let e = e2; e2 *= decay;
    if (i < att) e *= i / att;
    if (i > full - rel) e *= (full - i) / rel;
    const v = w(ph) * e, k = s0 + i;
    L[k] += v * gl; Rr[k] += v * gr;
  }
}
function noise(b, t0, dur, vol, pan, bright, decay) {
  const R = SOUND_RATE, s0 = Math.floor(t0 * R), n = Math.floor(dur * R);
  let last = 0, seed = 12345 + s0;
  const gl = vol * Math.min(1, 1 - (pan || 0)), gr = vol * Math.min(1, 1 + (pan || 0));
  for (let i = 0; i < n; i++) {
    const k = s0 + i; if (k >= b.l.length) break;
    seed = (Math.imul(seed, 1103515245) + 12345) & 0x7fffffff;
    const w = seed / 0x3fffffff - 1;
    const v = bright ? w - last * 0.9 : last * 0.9 + w * 0.1 * 3;
    last = w;
    const e = Math.exp(-(decay || 8) * i / R) * (i < 48 ? i / 48 : 1) * (i > n - 200 ? (n - i) / 200 : 1);
    b.l[k] += v * e * gl; b.r[k] += v * e * gr;
  }
}
function kick(b, t, v) { tone(b, t, 0.18, 120, 40, "sine", v || 0.7, 0, "pluck"); }
function snare(b, t, v, p) { noise(b, t, 0.14, v || 0.25, p || 0, true, 22); tone(b, t, 0.08, 220, 180, "tri", (v || 0.25) * 0.6, 0, "pluck"); }
function hat(b, t, v, p) { noise(b, t, 0.04, v || 0.12, p === undefined ? 0.3 : p, true, 80); }
function arp(b, t0, notes, step, kind, vol, pan, len) { notes.forEach((m, i) => tone(b, t0 + i * step, len || step * 1.6, mtof(m), mtof(m), kind, vol, pan, "pluck")); }

// ---- Weather, clocks and footsteps --------------------------------------------------------
// Math.imul keeps every digit. Without it the numbers came around again five times a second, and the rain was a loud, pulsing noise.
function rnd(seed) { let a = seed | 1; return () => { a = (Math.imul(a, 1103515245) + 12345) & 0x7fffffff; return a / 0x3fffffff - 1; }; }
// Steady rain for the whole length: soft hiss, slow gusts, and single drops. tin: drops ring on a metal roof.
function rain(b, vol, drops, tin, seed) {
  const n = b.l.length, r = rnd(seed), R = SOUND_RATE; let a1 = 0, a2 = 0, b1 = 0, b2 = 0;
  for (let i = 0; i < n; i++) {
    const g = vol * (1 + 0.22 * Math.sin(2 * Math.PI * 3 * i / n) + 0.13 * Math.sin(2 * Math.PI * 7 * i / n + 1)), x = r(), y = r();
    a1 += 0.32 * (x - a1); a2 += 0.02 * (x - a2); b1 += 0.32 * (y - b1); b2 += 0.02 * (y - b2);
    b.l[i] += (a1 - a2) * g; b.r[i] += (b1 - b2) * g;
  }
  const sec = n / R;
  for (let k = 0; k < drops * sec; k++) { const t = (r() + 1) / 2 * (sec - 0.2), p = r() * 0.9, f = tin ? 900 + 900 * (r() + 1) : 500 + 700 * (r() + 1), v = (tin ? 0.05 : 0.025) * (1.2 + r()); tone(b, t, tin ? 0.07 : 0.03, f, f * 0.8, "sine", v, p, "pluck"); }
}
function ticktock(b, step, vol, pan, low, from) { for (let t = from || 0, i = 0; t < b.l.length / SOUND_RATE - 0.12; t += step, i++) { const f = (i % 2 ? 1500 : 1900) * low; noise(b, t, 0.02, vol, pan, true, 160); tone(b, t, 0.04, f, f * 0.8, "tri", vol * 0.6, pan, "pluck"); tone(b, t, 0.06, f / 5, f / 6, "sine", vol * 0.5, pan, "pluck"); } }
function footstep(b, t, pan, v) { tone(b, t, 0.1, 120, 65, "sine", 0.5 * v, pan, "pluck"); noise(b, t, 0.06, 0.3 * v, pan, false, 40); noise(b, t + 0.09, 0.04, 0.12 * v, pan, false, 60); }
function bell(b, t, f, v, d, pan) { tone(b, t, d, f, f, "sine", v, pan, "pluck"); tone(b, t, d * 0.6, f * 2.76, f * 2.76, "sine", v * 0.35, pan, "pluck"); tone(b, t, d * 0.35, f * 5.4, f * 5.4, "sine", v * 0.15, pan, "pluck"); }

// ---- Sound effects ---------------------------------------------------------------
var SOUNDS = {
  click: b => { tone(b, 0, 0.03, 1500, 1200, "sine", 0.22, 0, "pluck"); },
  wrap: b => { tone(b, 0, 0.05, 700, 700, "sine", 0.2, 0, "pluck"); tone(b, 0.07, 0.06, 1050, 1050, "sine", 0.2, 0, "pluck"); },
  page: b => { noise(b, 0, 0.25, 0.2, -0.5, false, 9); noise(b, 0.1, 0.2, 0.1, 0.5, true, 18); },
  steps: b => { for (let i = 0; i < 4; i++) footstep(b, i * 0.34, i % 2 ? 0.25 : -0.25, 1); },
  door: b => { for (let i = 0; i < 3; i++) { tone(b, i * 0.2, 0.14, 210, 130, "tri", 0.5, 0, "pluck"); noise(b, i * 0.2, 0.05, 0.25, 0, false, 50); } tone(b, 1.0, 0.7, 260, 390, "saw", 0.05, 0.2, "pad", 0.05); },
  find: b => { arp(b, 0, [76, 81, 88], 0.09, "tri", 0.28, 0.1, 0.4); },
  link: b => { arp(b, 0, [64, 69, 72, 76, 81], 0.1, "tri", 0.26, 0, 0.5); bell(b, 0.5, mtof(88), 0.16, 0.8, 0.2); },
  wrong: b => { tone(b, 0, 0.35, 247, 233, "tri", 0.32, 0, "pluck"); tone(b, 0.16, 0.45, 208, 196, "tri", 0.32, 0, "pluck"); },
  hello: b => { bell(b, 0, mtof(76), 0.3, 0.7, -0.3); bell(b, 0.3, mtof(72), 0.3, 1.0, 0.3); },
  phone: b => { for (let k = 0; k < 2; k++) for (let i = 0; i < 16; i++) { const t = k * 1.0 + i * 0.04; tone(b, t, 0.09, i % 2 ? 1250 : 1000, i % 2 ? 1250 : 1000, "sine", 0.16, 0.2, "pluck"); tone(b, t, 0.06, i % 2 ? 3300 : 2700, i % 2 ? 3300 : 2700, "sine", 0.05, 0.2, "pluck"); } },
  // Something to know each person by.
  cue_finch: b => { bell(b, 0, 1320, 0.2, 0.5, -0.2); bell(b, 0.14, 1760, 0.16, 0.6, 0.1); },
  cue_rosalind: b => { arp(b, 0, [69, 73, 76, 81], 0.11, "sine", 0.3, 0.2, 0.5); },
  cue_walter: b => { for (let i = 0; i < 9; i++) { noise(b, i * 0.07, 0.02, 0.15, 0, true, 150); tone(b, i * 0.07, 0.03, 1700 + i * 40, 1500, "tri", 0.2, 0, "pluck"); } },
  cue_oliver: b => { footstep(b, 0, -0.2, 0.9); footstep(b, 0.35, 0.2, 0.9); noise(b, 0.35, 0.2, 0.15, 0, false, 14); },
  cue_w3: b => { arp(b, 0, [81, 76, 72], 0.13, "sine", 0.28, -0.2, 0.5); },
  cue_w4: b => { arp(b, 0, [84, 88, 84, 91], 0.07, "tri", 0.2, 0.2, 0.3); },
  cue_m3: b => { for (let i = 0; i < 3; i++) { tone(b, i * 0.2, 0.12, 330, 250, "tri", 0.4, 0.1, "pluck"); noise(b, i * 0.2, 0.03, 0.12, 0.1, true, 90); } },
  cue_m4: b => { arp(b, 0, [57, 64, 60], 0.12, "tri", 0.34, -0.1, 0.4); },
  solved: b => { [[57, 0], [60, 0.25], [64, 0.5], [69, 0.75], [73, 1.1], [76, 1.35], [81, 1.6]].forEach(x => { tone(b, x[1], 0.7, mtof(x[0]), mtof(x[0]), "tri", 0.22, -0.2, "pluck"); tone(b, x[1], 0.7, mtof(x[0] + 12), mtof(x[0] + 12), "sine", 0.1, 0.3, "pluck"); }); for (const m of [57, 64, 69, 73, 76]) tone(b, 1.9, 1.3, mtof(m), mtof(m), "organ", 0.09, 0, "pad", 0.003); bell(b, 1.9, mtof(93), 0.12, 1.2, 0.2); }
};
Object.assign(SOUNDS, { cue_w1: SOUNDS.cue_finch, cue_w2: SOUNDS.cue_rosalind, cue_m1: SOUNDS.cue_walter, cue_m2: SOUNDS.cue_oliver });
var SOUND_LEN = { cue_w1: 0.9, cue_w2: 0.9, cue_w3: 0.9, cue_w4: 0.7, cue_m1: 0.8, cue_m2: 0.7, cue_m3: 0.7, cue_m4: 0.8, steps: 1.4, door: 1.8, find: 0.7, link: 1.4, wrong: 0.7, hello: 1.4, phone: 1.8, cue_finch: 0.9, cue_rosalind: 0.9, cue_walter: 0.8, cue_oliver: 0.7, solved: 3.3 };
var SOUND_NAMES = Object.keys(SOUNDS);
function finish(b, gain) { for (const ch of [b.l, b.r]) for (let i = 0; i < ch.length; i++) ch[i] = Math.tanh(ch[i] * 1.1) * 0.92 * gain; return b; }
function makeSound(name) { const b = sbuf(SOUND_LEN[name] || 0.5); if (SOUNDS[name]) SOUNDS[name](b); return finish(b, 0.7); }

// ---- What you hear all the time: a tune for the menus, and the air of each place.
// An original tune, slow and a little mysterious, over a ticking clock.
function theme(b) {
  const bt = 0.6, low = [45, 41, 38, 40], ch = [[57, 60, 64], [57, 60, 65], [57, 62, 65], [56, 59, 64]];
  const tune = [[76, 0, 2], [72, 2, 1], [74, 3, 1], [76, 4, 3], [69, 8, 1.5], [72, 9.5, 0.5], [77, 10, 2], [76, 12, 3], [74, 16, 2], [77, 18, 1], [76, 19, 1], [74, 20, 1.5], [72, 21.5, 0.5], [69, 22, 2], [71, 24, 2], [68, 26, 1], [71, 27, 1], [76, 28, 3.5]];
  for (let rep = 0; rep < 2; rep++) for (let k = 0; k < 4; k++) {
    const t = (rep * 32 + k * 8) * bt;
    for (const x of [0, 3, 4, 7]) tone(b, t + x * bt, bt * 1.6, mtof(low[k]), mtof(low[k]), "tri", 0.2, 0, "pluck");
    for (let i = 0; i < 8; i++) tone(b, t + (i + 0.5) * bt, 0.4, mtof(ch[k][i % 3]), mtof(ch[k][i % 3]), "sine", 0.1, i % 2 ? 0.4 : -0.4, "pluck");
    for (const m of ch[k]) tone(b, t, 8 * bt, mtof(m), mtof(m), "sine", 0.03, 0, "pad", 0.002);
  }
  for (let rep = 0; rep < 2; rep++) for (const [m, at, d] of tune) { const t = (rep * 32 + at) * bt; tone(b, t, d * bt, mtof(m - (rep ? 0 : 12)), mtof(m - (rep ? 0 : 12)), "tri", 0.15, 0.1, "", 0.005); }
  ticktock(b, bt, 0.035, 0.3, 1);
}
var AIR = {
  theme: { len: 38.4, make: theme },
  rain: { len: 30, gain: 0.45, make: b => rain(b, 0.5, 14, false, 11) },
  clockroom: { len: 30, make: b => { rain(b, 0.13, 3, false, 21); ticktock(b, 1, 0.16, -0.5, 0.8); ticktock(b, 0.5, 0.06, 0.6, 1.5, 0.13); } },
  kitchen: { len: 30, make: b => { rain(b, 0.17, 4, false, 31); const r = rnd(5); for (let i = 0; i < 90; i++) { const t = (r() + 1) / 2 * 29, f = 240 + 120 * (r() + 1); tone(b, t, 0.08, f, f * 1.7, "sine", 0.05, 0.5, "pluck"); } } },
  // A small fire: soft rumble, crackles here and there, and the rain far away.
  fire: { len: 30, gain: 0.7, make: b => { rain(b, 0.09, 2, false, 51); const r = rnd(77); let lp = 0; for (let i = 0; i < b.l.length; i++) { lp += 0.012 * (r() - lp); const v = lp * 0.9 * (1 + 0.4 * Math.sin(2 * Math.PI * 9 * i / b.l.length)); b.l[i] += v; b.r[i] += v; } for (let i = 0; i < 170; i++) { const t = (r() + 1) / 2 * 29.5, v = 0.05 + 0.09 * (r() + 1); noise(b, t, 0.012 + 0.01 * (r() + 1), v, r() * 0.4, true, 200); } } },
  shed: { len: 30, gain: 0.5, make: b => { rain(b, 0.4, 45, true, 41); for (let t = 0.7; t < 29; t += 2.1) tone(b, t, 0.16, 520, 1100, "sine", 0.22, -0.5, "pluck"); } }
};
var MUSIC_NAMES = Object.keys(AIR);
function makeMusic(name) { const A = AIR[name]; if (!A) return sbuf(0.1); const b = sbuf(A.len); A.make(b); return finish(b, A.gain || 1); }

// 24-bit PCM WAV, 48,000 Hz, two channels.
function wavBytes(b) {
  const n = b.l.length, data = n * 6, out = new Uint8Array(44 + data), v = new DataView(out.buffer);
  const str = (o, s) => { for (let i = 0; i < s.length; i++) out[o + i] = s.charCodeAt(i); };
  str(0, "RIFF"); v.setUint32(4, 36 + data, true); str(8, "WAVE"); str(12, "fmt ");
  v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 2, true);
  v.setUint32(24, SOUND_RATE, true); v.setUint32(28, SOUND_RATE * 6, true); v.setUint16(32, 6, true); v.setUint16(34, 24, true);
  str(36, "data"); v.setUint32(40, data, true);
  let o = 44;
  for (let i = 0; i < n; i++) for (const ch of [b.l, b.r]) {
    let s = Math.round(Math.max(-1, Math.min(1, ch[i])) * 8388607); if (s < 0) s += 16777216;
    out[o++] = s & 255; out[o++] = (s >> 8) & 255; out[o++] = (s >> 16) & 255;
  }
  return out;
}

return { SOUND_RATE: SOUND_RATE, SOUND_LEN: SOUND_LEN, SOUND_NAMES: SOUND_NAMES, MUSIC_NAMES: MUSIC_NAMES, makeSound: makeSound, makeMusic: makeMusic, wavBytes: wavBytes };
}
var SK = SonaSoundKit();
