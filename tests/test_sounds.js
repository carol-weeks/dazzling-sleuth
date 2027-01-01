// SPDX-License-Identifier: AGPL-3.0-or-later. Copyright (C) 2026 Carol and Josh (jhdrummer3).
// The rain must be a steady, soft hiss: it may never repeat itself quickly, or be loud.
"use strict";
const SK = (0, eval)(require("fs").readFileSync(require("path").join(__dirname, "../www/sounds.js"), "utf8") + "\n;SK");
const x = SK.makeMusic("rain").l, n = 48000;
let all = 0; for (let i = 0; i < x.length; i++) all += x[i] * x[i];
const loud = 10 * Math.log10(all / x.length);
let worst = 0;
for (let lag = 2000; lag < 30000; lag++) { let a = 0, b = 0, c = 0; for (let i = 0; i < n; i += 5) { a += x[i] * x[i + lag]; b += x[i] * x[i]; c += x[i + lag] * x[i + lag]; } worst = Math.max(worst, a / Math.sqrt(b * c)); }
if (worst > 0.3 || loud > -24) { console.error("RAIN FAILED repeats " + worst.toFixed(2) + ", loudness " + loud.toFixed(1)); process.exit(1); }
console.log("sounds ok: the rain repeats " + worst.toFixed(2) + ", loudness " + loud.toFixed(1) + " dB");
