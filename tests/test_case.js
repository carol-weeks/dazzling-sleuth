// Plays every case in many ways. Run: node tests/test_case.js [Guided | Standard | Open | links | random | made1 to made3 | puzzles | days1 to days4 | holmes]
// With no word after it, it does everything. tests/all.sh runs the five parts side by side.
// Copyright (C) 2026 Carol and Josh (jhdrummer3). SPDX-License-Identifier: AGPL-3.0-or-later
"use strict";
const fs = require("fs"), path = require("path"), assert = require("assert");
const src = ["case1.js", "casemaker.js", "detective.js", "trivia.js", "puzzles.js", "famous.js", "sherlock.js", "voice.js"].map(f => fs.readFileSync(path.join(__dirname, "../www", f), "utf8")).join("\n");
const G = (0, eval)(src + "\n;({ CASES, PAGES, DIFFICULTY, VERBOSITY, setOptions, newSave, fixSave, nextStep, openQuestions, topicsOf, knows, canProve, proves, whereAmI, madeCase, caseRules, puzzle, GAMES, rise, quest, dayNumber, setToday: t => { TODAY = t; }, lockScore, lockRules, WORDS, TRIVIA, FAMOUS, HOLMES, SHELVES, TALES, TALE_ORDER, tale, pageOf, SDAVoice })");
G.HOLMES.load = id => fs.readFileSync(path.join(__dirname, "../www/holmes", id + ".txt"), "utf8");
const part = process.argv[2] || "", doing = x => !part || part === x;
let pages = 0, longest = 0;
const seen = new Set();
function open(s, go) {
  const p = G.PAGES[go[0]](s, ...go.slice(1)); pages++; seen.add(go[0]);
  assert(p.title && p.buttons.length, "empty page " + go); if (!p.grid) longest = Math.max(longest, p.buttons.length);
  for (const t of [p.title, ...p.lines, ...p.say.map(x => x[1]), ...p.buttons.map(b => b.label + " " + (b.desc || "")), G.whereAmI(s, p.title, p.id || go[0])]) assert(typeof t === "string" && !/undefined|NaN|\[object|NAME/.test(t), go + ": " + t);
  const labels = p.buttons.map(b => b.label); assert(!p.grid || p.grid.n <= p.buttons.length); assert(new Set(labels).size === labels.length, "two buttons alike on " + go);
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
// 5. Made cases: play them by the hints, and work out the thief from the facts alone.
const solve = (c, s) => {
  open(s, ["case", c.id]); open(s, ["begin", c.id]); const g = () => s.games[c.id]; let steps = 0;
  for (;;) {
    assert(++steps < 200); const n = G.nextStep(c, g()); open(s, ["place"]); if (n.kind === "accuse") break;
    if (n.kind === "think") { const q = c.questions.find(q => q.id === n.q); open(s, ["think"]); open(s, ["question", q.id]); assert.strictEqual(open(s, ["link", ["q", q.id, q.right, pick(g(), q.proof[0]), pick(g(), q.proof[1])]]).title, "That fits!"); }
    else { if (n.place !== g().loc) open(s, ["place", n.place]); if (n.kind === "look") { open(s, ["look"]); open(s, ["examine", n.thing]); } else { open(s, ["person", n.person]); open(s, ["ask", n.person, n.topic]); } }
  }
  const A = c.accuse; assert.strictEqual(g().clues.length, Object.keys(c.clues).length); assert.strictEqual(g().ded.length, c.questions.length);
  for (const p of ["clues", "timeline", "conclusions"]) open(s, [p]);
  for (const who of Object.keys(c.people).filter(p => c.people[p].suspect && p !== A.who)) assert.strictEqual(open(s, ["verdict", ["a", who, A.how.right, A.why.right, ...A.proof.map(p => p.ok[0])]]).title, "Not proven");
  assert.strictEqual(open(s, ["verdict", ["a", A.who, A.how.right, A.why.right, ...A.proof.map(p => p.ok[0])]]).title, "Case solved!");
};
const facts = c => {
  // Read the records and the traces from the words the player hears, not from the maker's own notes.
  const W = {}, H = "one two three four five six seven eight nine ten eleven".split(" "); H.forEach((h, i) => { const n = (i + 1) * 60; W[h + " o'clock"] = n; for (const [m, t] of [[5, "five"], [10, "ten"], [15, "a quarter"], [20, "twenty"], [25, "twenty-five"]]) { W[t + " past " + h] = n + m; W[t + " to " + h] = n - m; } W["half past " + h] = n + 30; });
  const T = W[c.questions.find(q => q.id === "q_time").answers[c.questions.find(q => q.id === "q_time").right].slice(3)]; assert(T, "time");
  const list = c.clues.k_list.text, trace = c.clues.k_trace.text, left = Object.keys(c.people).filter(p => c.people[p].suspect).filter(p => {
    const t = c.clues["k_" + p].text, m = /beginning at (.+?) and ending at (.+?)\./.exec(t.slice(t.indexOf(c.people[p].name))) ; assert(m && W[m[1]] && W[m[2]], t);
    const line = list.split(". ").find(x => x.startsWith(c.people[p].name)); assert(line, list); const v = /(blue|red|green|gray|yellow|star|diamond|circle|wave|cross|lavender|lemon|rose|peppermint|honey|purple|brown|black)/.exec(line.slice(c.people[p].name.length))[1];
    return new RegExp("\\b" + v + "\\b").test(trace) && !(W[m[1]] <= T && T <= W[m[2]]);
  });
  assert.deepStrictEqual(left, [c.accuse.who], c.id + ": the facts do not leave one person");
};
for (let k = 1; k <= 3; k++) if (doing("made" + k)) {
  const s = G.newSave(); s.lv = k; let was = 0;
  for (let L = k; L <= 600; L += 3) { G.setOptions({ difficulty: Object.keys(G.DIFFICULTY)[L % 3 === 0 ? 0 : (L >> 2) % 3], verbosity: "Normal" }); const c = G.madeCase("g" + L); facts(c); s.lv = Math.max(s.lv, L); solve(c, s); assert.strictEqual(s.lv, L + 1); }
  for (const L of [1e3, 123456, 999999999]) { const c = G.madeCase("g" + L); facts(c); solve(c, G.newSave()); }
  for (const p of ["home", "cases", "progress", "quest"]) open(s, [p]); open(s, ["levels", 1]); open(s, ["levels", s.lv - 6]); open(s, ["skip"]);
  const hard = L => { const R = G.caseRules(L); return R.suspects * 10 + R.places * 3 + R.sums * 2 + R.liar * 2 + R.shared * 3 + R.herrings * 2 - R.gap / 5; }; for (let L = 1; L < 200; L++) { assert(hard(L) >= was); was = hard(L); if (L > 25) assert.strictEqual(hard(L), hard(25)); }
}
// The trivia questions: four different answers each, no question twice, and none again too soon.
if (doing("puzzles")) {
  const all = G.TRIVIA.flat(); assert.strictEqual(new Set(all.map(t => t.ask)).size, all.length); console.log("trivia questions: " + G.TRIVIA.map(p => p.length).join(" + "));
  for (const t of all) { assert(t.ask.endsWith("?") && t.why && t.why.endsWith(".") || t.why.endsWith("?"), t.ask); assert.strictEqual(new Set([t.right, ...t.wrong]).size, 4, t.ask); }
  for (const L of [1, 5, 10, 25]) { const s = G.newSave(), last = {}; for (let i = 0; i < 100; i++) { G.PAGES.pznew(s, "trivia", L); assert.strictEqual(new Set(s.pz.q).size, 5); for (const q of s.pz.q) { if (q in last) assert(i - last[q] >= 5, "asked again after " + (i - last[q]) + " rounds"); last[q] = i; } } assert(s.tv.length <= all.length); }
}
// The Sherlock Holmes stories: every page of every story opens, no word is lost between the pages, and the place is kept.
if (doing("holmes")) {
  G.setOptions({ difficulty: "Standard", verbosity: "Normal" }); const s = G.newSave(); let most = 0, words = 0;
  assert.strictEqual(G.TALE_ORDER.length, 60); assert.strictEqual(new Set(G.TALE_ORDER).size, 60); assert.deepStrictEqual(fs.readdirSync(path.join(__dirname, "../www/holmes")).sort(), G.TALE_ORDER.map(x => x + ".txt").sort()); assert.deepStrictEqual(G.SHELVES.map(x => x[2].length), [4, 12, 12, 13, 7, 12]);
  open(s, ["tales"]); G.SHELVES.forEach((x, i) => open(s, ["shelf", i]));
  for (const id of G.TALE_ORDER) {
    const raw = G.HOLMES.load(id).trim(), T = G.tale(id), got = []; assert(!/[_|\r\t]|Gutenberg|Illustration/.test(raw), id); words += raw.split(/\s+/).length; open(s, ["tale", id]); if (T.chapters.length) open(s, ["chapters", id]);
    let go = ["story", id, 0], n = 0;
    while (go[0] === "story") {
      const p = open(s, go.concat(n > 0)); got.push(...p.lines); most = Math.max(most, p.lines.join(" ").length); assert.strictEqual(G.pageOf(id, s.marks[id]), n); assert.strictEqual(open(s, ["story", id, -1]).place, p.place);
      // Everything but signs reaches the voice, and in short pieces.
      for (const l of p.lines) { const v = G.SDAVoice.split(l); assert(!/[“”‘’—£º_]/.test(v.join(" ")), l); assert(v.length || !/[A-Za-z0-9]/.test(l), l); assert(v.every(x => x.length < 420), v.find(x => x.length >= 420)); }
      go = p.turn; n++;
    }
    assert.strictEqual(got.join("\n"), raw.replace(/^# /gm, "")); open(s, ["tales"]); open(s, ["famous"]); open(s, go); assert(s.heard.includes(id) && !(id in s.marks) && s.tale === null); open(s, ["tale", id]);
  }
  open(s, ["tales"]); open(s, ["progress"]); console.log("60 stories,", words, "words, longest page", most, "letters");
}
// The famous detectives: every page opens, and each one is marked as read once.
if (doing("puzzles")) { const s = G.newSave(); open(s, ["famous"]); open(s, ["famouslist", 0]); open(s, ["famouslist", 1]); assert.strictEqual(new Set(G.FAMOUS.map(f => f.id)).size, G.FAMOUS.length); for (const f of G.FAMOUS) { open(s, ["detective", f.id]); f.parts.forEach((p, i) => { assert(/[.]$/.test(p[1])); open(s, ["history", f.id, i]); }); open(s, ["history", f.id, -1]); } assert.strictEqual(s.read.length, G.FAMOUS.length); open(s, ["progress"]); }
// 6. The puzzles: every game, many levels, played by a robot to the end.
if (doing("puzzles")) for (const gm of G.GAMES) {
  const s = G.newSave(); open(s, ["games"]); G.setOptions({ difficulty: "Standard", verbosity: "Normal" });
  for (let L = 1; L <= 150; L++) {
    open(s, ["game", gm.id]); let p = open(s, ["pznew", gm.id, L]); const z = s.pz, d = G.puzzle(z); open(s, ["pz"]); open(s, ["pz", "hint"]);
    if (gm.id === "match") { assert(d.cards.length <= 16); const by = {}; d.cards.forEach((c, i) => (by[c[1]] = by[c[1]] || []).push(i)); open(s, ["pz", "flip", by[0][0]]); open(s, ["pz", "hint"]); open(s, ["pz", "flip", by[1][0]]); assert.strictEqual(z.st.length, 0); for (const k in by) { open(s, ["pz", "flip", by[k][0]]); p = open(s, ["pz", "flip", by[k][1]]); } }
    else if (gm.id === "words") { assert(d.size <= 8); open(s, ["pz", "list"]); open(s, ["pz", "cell", 0]); open(s, ["pz", "cell", 0]); for (const w of d.words) { assert.strictEqual(w.at.map(i => d.letters[i]).join(""), w.w); open(s, ["pz", "cell", w.from]); p = open(s, ["pz", "cell", w.to]); } }
    else if (gm.id === "lock") {
      // A player who only uses the answers must get there in time.
      const R = G.lockRules(L); let all = [[]]; for (let i = 0; i < R.n; i++) all = all.flatMap(a => Array.from({ length: R.max }, (_, k) => k + 1).filter(k => !a.includes(k)).map(k => [...a, k]));
      while (!z.over) { const g = all[0]; for (const n of g) p = open(s, ["pz", "num", n]); if (!z.over) { open(s, ["pz", "tries"]); open(s, ["pz", "num", 1]); open(s, ["pz", "clear"]); } const sc = G.lockScore(d.secret, g).join(); all = all.filter(a => a !== g && G.lockScore(a, g).join() === sc); }
      assert(z.won, "the lock could not be opened in time");
    } else {
      assert.strictEqual(d.qs.length, 5); for (const q of d.qs) { assert(q.choices.length >= 3 && q.choices.filter(c => c === q.right).length === 1 && new Set(q.choices).size === q.choices.length, JSON.stringify(q));
        if (q.check) { const n = q.choices.length, ok = q.choices.filter((_, w) => q.check.S.filter(x => (x[0] === w) === x[1]).length === (q.check.one ? 1 : n - 1)); assert.deepStrictEqual(ok, [q.right]); }
        p = open(s, ["pz", "pick", q.choices.indexOf(q.right)]); }
    }
    assert.strictEqual(p.title, "You did it!", gm.id + " " + L); assert.strictEqual(s.pl[gm.id], L + 1);
    if (["code", "odd", "trivia"].includes(gm.id)) { p = open(s, ["pznew", gm.id, L]); const e = G.puzzle(s.pz); for (const q of e.qs) p = open(s, ["pz", "pick", q.choices.findIndex(c => c !== q.right)]); assert.strictEqual(p.title, "Not this time"); assert.strictEqual(s.pl[gm.id], L + 1); }
  }
}
// 7. The daily quest for two years, in four parts: every one can be finished, and the days in a row are counted.
for (let half = 0; half < 4; half++) if (doing("days" + (half + 1))) {
  const s = G.newSave(), kinds = new Set(), N = 183; let day = Date.UTC(2026, 11, 31) + half * N * 864e5;
  for (let i = 0; i < N; i++, day += 864e5) {
    G.setToday(new Date(day).toISOString().slice(0, 10)); if (i === 100) continue;      // one day missed
    open(s, ["quest"]); for (const t of G.quest(s).tasks) {
      kinds.add(t.kind); assert(t.need <= 2, "the quest is easy"); if (t.kind.startsWith("play_")) { const g = t.kind.slice(5), was = s.pl[g]; s.pl[g] = 9; const p = G.PAGES.game(s, g, true); assert(p.buttons.some(b => /easy level for the daily quest/.test(b.label)), "an easy level"); if (was) s.pl[g] = was; else delete s.pl[g]; } if (t.have >= t.need) continue;
      if (t.kind.startsWith("play_")) { const id = t.kind.slice(5); if (id === "lock") { open(s, ["pznew", id, 1]); for (const n of G.puzzle(s.pz).secret) open(s, ["pz", "num", n]); } else if (id === "match") { open(s, ["pznew", id, 1]); const C = G.puzzle(s.pz).cards; for (let a = 0; a < C.length; a++) for (let b = a + 1; b < C.length; b++) if (C[a][1] === C[b][1]) { open(s, ["pz", "flip", a]); open(s, ["pz", "flip", b]); } } else if (id === "words") { open(s, ["pznew", id, 1]); for (const w of G.puzzle(s.pz).words) { open(s, ["pz", "cell", w.from]); open(s, ["pz", "cell", w.to]); } } else { open(s, ["pznew", id, 1]); for (const q of G.puzzle(s.pz).qs) open(s, ["pz", "pick", q.choices.indexOf(q.right)]); } }
      else { if (t.kind === "read") { open(s, ["history", G.FAMOUS.find(f => !s.read.includes(f.id)).id, -1]); continue; } const c = G.madeCase(t.kind === "daily" ? "d" + s.day.date : "g" + s.lv); facts(c); solve(c, s); }
    }
    assert(s.day.done, "quest not finished " + JSON.stringify(s.day)); assert.strictEqual(s.quest.streak, i < 100 ? i + 1 : i - 100); open(s, ["home"]); open(s, ["quest"]);
  }
  assert.strictEqual(kinds.size, 11); assert.strictEqual(s.quest.total, N - 1);
  // An old save, from version 0.2.0, still works.
  const old = G.fixSave({ v: 1, cur: null, games: {}, solved: { clock: { stars: 2, level: "Standard" } } }); open(old, ["home"]); open(old, ["progress"]); assert.strictEqual(old.lv, 1);
}
if (!part) for (const k in G.PAGES) { if (!seen.has(k)) console.log("page not opened by the test: " + k); }
console.log("OK " + part + ": " + pages + " pages opened, longest menu " + longest + " items");
