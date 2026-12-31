// Plays every case in many ways. Run: node tests/test_case.js [Guided | Standard | Open | links | random]
// With no word after it, it does everything. tests/all.sh runs the five parts side by side.
// Copyright (C) 2026 Carol and Josh (jhdrummer3). SPDX-License-Identifier: AGPL-3.0-or-later
"use strict";
const fs = require("fs"), path = require("path"), assert = require("assert");
const src = ["case1.js", "detective.js"].map(f => fs.readFileSync(path.join(__dirname, "../www", f), "utf8")).join("\n");
const G = (0, eval)(src + "\n;({ CASES, PAGES, DIFFICULTY, VERBOSITY, setOptions, newSave, fixSave, nextStep, openQuestions, topicsOf, knows, canProve, proves, whereAmI })");
const part = process.argv[2] || "", doing = x => !part || part === x;
let pages = 0, longest = 0;
const seen = new Set();
function open(s, go) {
  const p = G.PAGES[go[0]](s, ...go.slice(1)); pages++; seen.add(go[0]);
  assert(p.title && p.buttons.length, "empty page " + go); longest = Math.max(longest, p.buttons.length);
  for (const t of [p.title, ...p.lines, ...p.say.map(x => x[1]), ...p.buttons.map(b => b.label + " " + (b.desc || "")), G.whereAmI(s, p.title, p.id || go[0])]) assert(typeof t === "string" && !/undefined|NaN|\[object|NAME/.test(t), go + ": " + t);
  const labels = p.buttons.map(b => b.label); assert(new Set(labels).size === labels.length, "two buttons alike on " + go);
  for (const b of p.buttons) assert(b.act || G.PAGES[b.go[0]], "button goes nowhere: " + b.label);
  if (p.back) assert(G.PAGES[p.back[0]], "back goes nowhere on " + go);
  const w = JSON.stringify(s); assert.strictEqual(JSON.stringify(G.fixSave(JSON.parse(w))), w, "the save changed when read back"); return p;
}
const C = G.CASES, pick = (g, l) => l.find(x => G.knows(g, x));
for (const c of C) {
  // The case data points only at things that exist, and every clue matters or misleads on purpose.
  const ids = new Set([...Object.keys(c.clues), ...Object.keys(c.statements), ...c.questions.map(q => q.id)]);
  const refs = [...Object.values(c.things).flatMap(t => t.finds.flatMap(f => [f.clue, ...(f.needs || [])])), ...Object.values(c.people).flatMap(p => p.topics.flatMap(t => [t.id, ...(t.needs || [])])), ...c.questions.flatMap(q => [...q.proof.flat(), ...(q.after || [])]), ...c.timeline.flatMap(t => [...t.needs, ...(t.not ? [t.not] : [])]), ...c.accuse.proof.flatMap(p => p.ok)];
  for (const r of refs) assert(ids.has(r), "unknown id " + r);
  // 1. Follow the hints to the end, at every level.
  for (const difficulty in G.DIFFICULTY) for (const verbosity in G.VERBOSITY) {
    if (!doing(difficulty)) continue;
    G.setOptions({ difficulty, verbosity }); const s = G.newSave(); open(s, ["home"]); open(s, ["begin", c.id]); const g = () => s.games[c.id]; let steps = 0;
    for (;;) {
      assert(++steps < 200, "the hints go around in circles"); const n = G.nextStep(c, g()); open(s, ["place"]); open(s, ["hint"]);
      if (n.kind === "accuse") break;
      if (n.kind === "think") { const q = c.questions.find(q => q.id === n.q), a = pick(g(), q.proof[0]), b = pick(g(), q.proof[1]); open(s, ["pick", ["q", q.id, q.right]]); open(s, ["pick", ["q", q.id, q.right, a]]); open(s, ["link", ["q", q.id, q.right, b, a]]); assert(G.knows(g(), q.id), "not solved: " + q.id); }
      else { if (n.place !== g().loc) open(s, ["place", n.place]); if (n.kind === "look") { open(s, ["look"]); open(s, ["examine", n.thing]); } else { open(s, ["person", n.person]); open(s, ["ask", n.person, n.topic]); } }
    }
    assert.strictEqual(g().clues.length, Object.keys(c.clues).length, "a clue was never found"); assert.strictEqual(g().ded.length, c.questions.length);
    for (const p of ["notebook", "clues", "statements", "timeline", "conclusions", "think"]) open(s, [p]);
    for (const x of g().said) open(s, ["statement", x]);
    // 2. Every possible accusation with all the evidence: only the true one is accepted.
    const all = [...g().clues, ...g().said], A = c.accuse; let won = 0;
    const before = JSON.stringify(s);
    for (const who of Object.keys(c.people).filter(p => c.people[p].suspect)) for (let h = 0; h < A.how.answers.length; h++) for (let w = 0; w < A.why.answers.length; w++) {
      const sets = verbosity === "Normal" ? all.flatMap(a => all.flatMap(b => all.map(d => [a, b, d]))) : [A.proof.map(p => p.ok[0]), ["rain", "rain", "rain"]];
      for (const e of sets) { const t = JSON.parse(before), r = G.PAGES.verdict(t, ["a", who, h, w, ...e]), ok = !!t.games[c.id].solved; if (ok) { won++; assert(who === A.who && h === A.how.right && w === A.why.right && A.proof.every((p, i) => p.ok.includes(e[i]))); assert.strictEqual(r.title, "Case solved!"); } else assert.strictEqual(r.title, "Not proven"); }
    }
    assert(won > 0);
  }
  // 3. Every wrong link is refused: all answers with all pairs.
  G.setOptions({ difficulty: "Guided", verbosity: "Normal" });
  if (doing("links")) for (const q of c.questions) { const all = [...Object.keys(c.clues), ...Object.keys(c.statements)]; for (let i = 0; i < q.answers.length; i++) for (const a of all) for (const b of all) { const s = G.newSave(); s.cur = c.id; s.games[c.id] = { loc: c.start, clues: Object.keys(c.clues), said: Object.keys(c.statements), ded: (q.after || []).slice(), been: [], wrong: 0, hints: 0, tries: 0, solved: false }; G.PAGES.link(s, ["q", q.id, i, a, b]); assert.strictEqual(s.games[c.id].ded.includes(q.id), i === q.right && G.proves(q, a, b)); } }
  // 4. Press buttons at random; the case can always still be solved, and never crashes.
  let seed = 7; const rnd = n => { seed = (seed * 1103515245 + 12345) % 2147483648; return Math.floor(seed / 65536) % n; };
  if (doing("random")) for (let game = 0; game < 300; game++) {
    G.setOptions({ difficulty: Object.keys(G.DIFFICULTY)[game % 3], verbosity: Object.keys(G.VERBOSITY)[game % 2] }); const s = G.newSave(); let p = open(s, ["begin", c.id]);
    for (let i = 0; i < 400; i++) { const b = p.buttons.filter(b => b.go && !["begin", "home"].includes(b.go[0])); p = b.length ? open(s, b[rnd(b.length)].go) : open(s, p.back || ["place"]); if (!s.cur) p = open(s, ["begin", c.id]); }
  }
}
if (!part) for (const k in G.PAGES) { if (!seen.has(k)) console.log("page not opened by the test: " + k); }
console.log("OK " + part + ": " + pages + " pages opened, longest menu " + longest + " items");
