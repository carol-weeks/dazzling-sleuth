// SPDX-License-Identifier: AGPL-3.0-or-later
// Sona Detective Agency: simple pictures of the places and people, for players who can see them.
// Everything in them is also told in words. Copyright (C) 2026 Carol and Josh (jhdrummer3).
"use strict";
var drawScene = (function () {
  var DARK = [0.13, 0.15, 0.24], WOOD = [0.42, 0.27, 0.16], WOOD2 = [0.3, 0.19, 0.11], GOLD = [0.92, 0.74, 0.28], CREAM = [0.95, 0.91, 0.8], SKIN = [0.93, 0.76, 0.62], INK = [0.12, 0.1, 0.12];
  function rainOn(p, x, y, w, h, c) { for (var i = 0; i < 40; i++) { var a = x + (i * 53 % 97) / 97 * w, b = y + (i * 31 % 89) / 89 * h * 0.85; p.line(a, b, a - 3, b + h * 0.1, c || [0.55, 0.65, 0.8], 1.5); } }
  function clock(p, x, y, r, h, m) {
    p.circle(x, y, r, GOLD); p.circle(x, y, r * 0.86, CREAM); for (var i = 0; i < 12; i++) { var a = i * Math.PI / 6; p.circle(x + Math.sin(a) * r * 0.7, y - Math.cos(a) * r * 0.7, r * 0.05, INK); }
    var ha = (h + m / 60) * Math.PI / 6, ma = m * Math.PI / 30; p.line(x, y, x + Math.sin(ha) * r * 0.42, y - Math.cos(ha) * r * 0.42, INK, r * 0.1); p.line(x, y, x + Math.sin(ma) * r * 0.65, y - Math.cos(ma) * r * 0.65, INK, r * 0.06);
  }
  function windowAt(p, x, y, w, h) { p.rect(x - 5, y - 5, w + 10, h + 10, WOOD2); p.rect(x, y, w, h, DARK); rainOn(p, x + 4, y, w - 6, h); p.rect(x + w / 2 - 2, y, 4, h, WOOD2); p.rect(x, y + h / 2 - 2, w, 4, WOOD2); }
  function watch(p, x, y, r) { p.ring(x, y - r * 1.35, r * 0.28, GOLD, r * 0.12); clock(p, x, y, r, 8, 20); }
  function person(p, w, h, hair, coat, extra) {
    p.rect(0, 0, w, h, [0.36, 0.44, 0.5]); windowAt(p, w * 0.08, h * 0.12, w * 0.16, h * 0.5); var x = w / 2, r = h * 0.2, y = h * 0.4;
    p.poly([[x - r * 1.9, h], [x - r * 1.3, h * 0.7], [x - r * 0.4, h * 0.62], [x + r * 0.4, h * 0.62], [x + r * 1.3, h * 0.7], [x + r * 1.9, h]], coat); p.circle(x, y - r * 0.12, r * 1.16, hair); p.circle(x, y + r * 0.08, r, SKIN);
    p.circle(x - r * 0.36, y, r * 0.1, INK); p.circle(x + r * 0.36, y, r * 0.1, INK); p.line(x - r * 0.28, y + r * 0.5, x + r * 0.28, y + r * 0.5, [0.6, 0.25, 0.25], r * 0.08); extra(x, y, r);
  }
  var S = {
    clockroom: function (p, w, h) {
      p.rect(0, 0, w, h, [0.32, 0.4, 0.36]); p.rect(0, h * 0.75, w, h * 0.25, [0.86, 0.82, 0.72]); windowAt(p, w * 0.06, h * 0.14, w * 0.14, h * 0.44); clock(p, w * 0.3, h * 0.27, h * 0.12, 9, 35); clock(p, w * 0.7, h * 0.25, h * 0.1, 9, 35);
      p.rect(w * 0.42, h * 0.62, w * 0.16, h * 0.26, WOOD); p.rect(w * 0.43, h * 0.34, w * 0.14, h * 0.28, [0.72, 0.85, 0.9]); p.rect(w * 0.455, h * 0.54, w * 0.09, h * 0.06, [0.5, 0.12, 0.2]);
      p.rect(w * 0.82, h * 0.08, w * 0.12, h * 0.82, WOOD); p.rect(w * 0.84, h * 0.4, w * 0.08, h * 0.42, WOOD2); clock(p, w * 0.88, h * 0.23, h * 0.11, 8, 20); p.line(w * 0.88, h * 0.42, w * 0.88, h * 0.68, GOLD, 3); p.circle(w * 0.88, h * 0.7, h * 0.045, GOLD);
    },
    kitchen: function (p, w, h) {
      p.rect(0, 0, w, h, [0.88, 0.8, 0.62]); p.rect(0, h * 0.78, w, h * 0.22, [0.6, 0.45, 0.34]); p.rect(w * 0.05, h * 0.14, w * 0.14, h * 0.66, [0.24, 0.42, 0.32]); p.circle(w * 0.17, h * 0.5, 5, GOLD);
      p.rect(w * 0.7, h * 0.44, w * 0.22, h * 0.4, [0.2, 0.2, 0.22]); p.rect(w * 0.74, h * 0.58, w * 0.14, h * 0.14, [0.95, 0.5, 0.15]); p.circle(w * 0.8, h * 0.37, h * 0.08, [0.55, 0.6, 0.66]); p.line(w * 0.83, h * 0.36, w * 0.865, h * 0.3, [0.55, 0.6, 0.66], 6);
      p.rect(w * 0.27, h * 0.2, w * 0.06, h * 0.26, INK); p.line(w * 0.26, h * 0.2, w * 0.34, h * 0.2, INK, 10); p.circle(w * 0.3, h * 0.33, h * 0.045, CREAM);
      p.rect(w * 0.4, h * 0.6, w * 0.22, h * 0.05, WOOD); p.rect(w * 0.42, h * 0.65, w * 0.015, h * 0.2, WOOD); p.rect(w * 0.585, h * 0.65, w * 0.015, h * 0.2, WOOD); p.circle(w * 0.47, h * 0.55, h * 0.05, [0.3, 0.42, 0.7]); p.rect(w * 0.53, h * 0.5, w * 0.06, h * 0.1, [0.35, 0.2, 0.12]);
      for (var i = 0; i < 9; i++) p.circle(w * (0.2 + i * 0.056), h * (i % 2 ? 0.92 : 0.88), h * 0.018, [0.3, 0.2, 0.12]);
    },
    shed: function (p, w, h) {
      p.rect(0, 0, w, h, [0.4, 0.3, 0.2]); for (var i = 1; i < 12; i++) p.rect(w * i / 12, 0, 2, h, WOOD2); windowAt(p, w * 0.1, h * 0.16, w * 0.2, h * 0.34); p.rect(w * 0.36, h * 0.6, w * 0.5, h * 0.07, WOOD); p.rect(w * 0.4, h * 0.67, w * 0.03, h * 0.33, WOOD2); p.rect(w * 0.79, h * 0.67, w * 0.03, h * 0.33, WOOD2);
      p.rect(w * 0.46, h * 0.44, w * 0.04, h * 0.16, [0.5, 0.53, 0.58]); p.rect(w * 0.52, h * 0.44, w * 0.04, h * 0.16, [0.5, 0.53, 0.58]); p.rect(w * 0.45, h * 0.5, w * 0.14, h * 0.03, [0.35, 0.37, 0.4]); for (var k = 0; k < 9; k++) p.circle(w * (0.46 + k * 0.012), h * (0.585 + (k % 3) * 0.006), 2.5, GOLD);
      p.rect(w * 0.64, h * 0.55, w * 0.07, h * 0.05, [0.85, 0.35, 0.3]); p.rect(w * 0.74, h * 0.18, w * 0.09, h * 0.2, CREAM); p.circle(w * 0.785, h * 0.17, 3, INK); p.rect(w * 0.14, h * 0.76, w * 0.1, h * 0.16, [0.55, 0.6, 0.66]);
    },
    house: function (p, w, h) {
      p.rect(0, 0, w, h, DARK); p.rect(0, h * 0.82, w, h * 0.18, [0.12, 0.22, 0.16]); p.rect(w * 0.3, h * 0.36, w * 0.4, h * 0.48, [0.42, 0.36, 0.4]); p.poly([[w * 0.26, h * 0.38], [w * 0.5, h * 0.1], [w * 0.74, h * 0.38]], [0.25, 0.2, 0.26]);
      [0.35, 0.58].forEach(function (x) { p.rect(w * x, h * 0.48, w * 0.07, h * 0.15, [0.98, 0.85, 0.45]); }); p.rect(w * 0.465, h * 0.58, w * 0.07, h * 0.26, WOOD2); p.rect(w * 0.82, h * 0.62, w * 0.1, h * 0.22, WOOD); p.poly([[w * 0.8, h * 0.63], [w * 0.87, h * 0.5], [w * 0.94, h * 0.63]], WOOD2); rainOn(p, 0, 0, w, h);
    },
    office: function (p, w, h) {
      p.rect(0, 0, w, h, [0.24, 0.2, 0.28]); windowAt(p, w * 0.08, h * 0.14, w * 0.2, h * 0.46); p.rect(0, h * 0.78, w, h * 0.22, WOOD); watch(p, w * 0.78, h * 0.48, h * 0.2);
      p.circle(w * 0.5, h * 0.42, h * 0.27, GOLD); p.circle(w * 0.5, h * 0.42, h * 0.22, [0.78, 0.9, 0.95]); p.line(w * 0.5 + h * 0.19, h * 0.61, w * 0.5 + h * 0.38, h * 0.82, WOOD2, h * 0.07); p.line(w * 0.5 - h * 0.1, h * 0.34, w * 0.5 - h * 0.02, h * 0.27, [1, 1, 1], 5);
    },
    notebook: function (p, w, h) {
      p.rect(0, 0, w, h, WOOD); p.rect(w * 0.28, h * 0.08, w * 0.44, h * 0.84, [0.5, 0.12, 0.16]); p.rect(w * 0.295, h * 0.11, w * 0.2, h * 0.78, CREAM); p.rect(w * 0.505, h * 0.11, w * 0.2, h * 0.78, CREAM);
      for (var i = 0; i < 7; i++) { p.line(w * 0.31, h * (0.2 + i * 0.09), w * (0.44 + (i * 7 % 4) * 0.012), h * (0.2 + i * 0.09), [0.3, 0.35, 0.6], 2); p.line(w * 0.52, h * (0.2 + i * 0.09), w * (0.64 + (i * 5 % 4) * 0.014), h * (0.2 + i * 0.09), [0.3, 0.35, 0.6], 2); } p.line(w * 0.76, h * 0.2, w * 0.84, h * 0.75, GOLD, 8);
    },
    finch: function (p, w, h) { person(p, w, h, [0.85, 0.85, 0.88], [0.42, 0.25, 0.48], function (x, y, r) { p.circle(x, y - r * 1.2, r * 0.42, [0.85, 0.85, 0.88]); p.ring(x - r * 0.36, y, r * 0.24, GOLD, 2); p.ring(x + r * 0.36, y, r * 0.24, GOLD, 2); p.line(x - r * 0.4, y + r * 1.2, x, y + r * 1.9, GOLD, 3); p.line(x + r * 0.4, y + r * 1.2, x, y + r * 1.9, GOLD, 3); p.circle(x, y + r * 2, r * 0.13, GOLD); }); },
    rosalind: function (p, w, h) { person(p, w, h, [0.55, 0.22, 0.12], [0.18, 0.45, 0.5], function (x, y, r) { p.rect(x - r * 1.14, y, r * 0.3, r * 0.9, [0.55, 0.22, 0.12]); p.rect(x + r * 0.84, y, r * 0.3, r * 0.9, [0.55, 0.22, 0.12]); }); },
    walter: function (p, w, h) { person(p, w, h, [0.35, 0.33, 0.33], [0.24, 0.24, 0.3], function (x, y, r) { p.line(x - r * 0.4, y + r * 0.36, x + r * 0.4, y + r * 0.36, [0.35, 0.33, 0.33], r * 0.16); p.ring(x + r * 0.36, y, r * 0.26, INK, 3); p.rect(x - r * 0.1, y + r * 1.2, r * 0.2, r * 0.8, [0.6, 0.15, 0.18]); }); },
    oliver: function (p, w, h) { person(p, w, h, [0.25, 0.17, 0.1], [0.35, 0.42, 0.2], function (x, y, r) { p.rect(x - r * 1.1, y - r * 0.95, r * 2.2, r * 0.32, [0.45, 0.38, 0.24]); p.circle(x, y - r * 0.95, r * 0.72, [0.45, 0.38, 0.24]); for (var i = 0; i < 6; i++) p.line(x - r * 1.4 + i * r * 0.55, y + r * 1.7, x - r * 1.45 + i * r * 0.55, y + r * 2, [0.65, 0.78, 0.92], 3); }); }
  };
  // The people of the made cases, and more rooms.
  [["w1", [0.85, 0.85, 0.88], [0.42, 0.25, 0.48]], ["w2", [0.55, 0.22, 0.12], [0.18, 0.45, 0.5]], ["w3", [0.15, 0.12, 0.12], [0.65, 0.3, 0.25]], ["w4", [0.85, 0.65, 0.3], [0.3, 0.45, 0.25]]].forEach(function (x) { S[x[0]] = function (p, w, h) { person(p, w, h, x[1], x[2], function (a, y, r) { p.rect(a - r * 1.14, y, r * 0.3, r * 0.9, x[1]); p.rect(a + r * 0.84, y, r * 0.3, r * 0.9, x[1]); }); }; });
  [["m1", [0.35, 0.33, 0.33], [0.24, 0.24, 0.3]], ["m2", [0.25, 0.17, 0.1], [0.35, 0.42, 0.2]], ["m3", [0.75, 0.75, 0.76], [0.3, 0.22, 0.18]], ["m4", [0.5, 0.3, 0.15], [0.2, 0.3, 0.52]]].forEach(function (x) { S[x[0]] = function (p, w, h) { person(p, w, h, x[1], x[2], function (a, y, r) { p.rect(a - r * 0.1, y + r * 1.2, r * 0.2, r * 0.8, GOLD); }); }; });
  S.library = function (p, w, h) {
    p.rect(0, 0, w, h, [0.4, 0.26, 0.2]); p.rect(0, h * 0.82, w, h * 0.18, [0.55, 0.2, 0.2]); for (var s = 0; s < 3; s++) { p.rect(w * 0.05, h * (0.3 + s * 0.24), w * 0.32, 5, WOOD2); for (var i = 0; i < 15; i++) p.rect(w * (0.055 + i * 0.021), h * (0.12 + s * 0.24), w * 0.016, h * 0.18, [[0.6, 0.2, 0.2], [0.2, 0.4, 0.35], [0.75, 0.6, 0.3], [0.25, 0.3, 0.5]][(i * 7 + s) % 4]); }
    p.rect(w * 0.46, h * 0.3, w * 0.2, h * 0.52, [0.62, 0.6, 0.58]); p.rect(w * 0.49, h * 0.45, w * 0.14, h * 0.37, INK); p.poly([[w * 0.51, h * 0.82], [w * 0.55, h * 0.52], [w * 0.57, h * 0.65], [w * 0.59, h * 0.56], [w * 0.61, h * 0.82]], [0.96, 0.55, 0.15]); windowAt(p, w * 0.76, h * 0.14, w * 0.16, h * 0.46);
  };
  S.gallery = function (p, w, h) {
    p.rect(0, 0, w, h, [0.55, 0.42, 0.46]); p.rect(0, h * 0.78, w, h * 0.22, WOOD); [[0.06, [0.5, 0.7, 0.85]], [0.26, [0.75, 0.6, 0.35]], [0.62, [0.4, 0.6, 0.4]]].forEach(function (x) { p.rect(w * x[0], h * 0.16, w * 0.15, h * 0.36, GOLD); p.rect(w * (x[0] + 0.01), h * 0.2, w * 0.13, h * 0.28, x[1]); p.circle(w * (x[0] + 0.1), h * 0.28, h * 0.04, CREAM); });
    clock(p, w * 0.515, h * 0.3, h * 0.12, 9, 10); windowAt(p, w * 0.83, h * 0.14, w * 0.12, h * 0.5); p.rect(w * 0.36, h * 0.66, w * 0.28, h * 0.05, WOOD2); p.rect(w * 0.38, h * 0.71, w * 0.02, h * 0.2, WOOD2); p.rect(w * 0.6, h * 0.71, w * 0.02, h * 0.2, WOOD2);
  };
  S.garden = function (p, w, h) {
    p.rect(0, 0, w, h, DARK); rainOn(p, 0, 0, w, h); for (var i = 0; i <= 8; i++) p.rect(w * i / 8 - 2, 0, 4, h, [0.8, 0.85, 0.85]); p.rect(0, h * 0.35, w, 4, [0.8, 0.85, 0.85]); p.rect(0, h * 0.8, w, h * 0.2, WOOD);
    for (var k = 0; k < 7; k++) { var x = w * (0.09 + k * 0.137); p.poly([[x - 18, h * 0.66], [x + 18, h * 0.66], [x + 12, h * 0.82], [x - 12, h * 0.82]], [0.72, 0.38, 0.24]); p.circle(x, h * 0.54, h * 0.1, [0.25, 0.5, 0.28]); p.circle(x, h * 0.48, h * 0.035, [[0.9, 0.4, 0.5], [0.95, 0.8, 0.3], [0.7, 0.5, 0.85]][k % 3]); }
  };
  function draw(name, pen, w, h) { (S[name] || S.office)(pen, w, h); }
  draw.names = Object.keys(S); return draw;
})();
