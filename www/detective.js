// SPDX-License-Identifier: AGPL-3.0-or-later
// Dazzling Sleuth: the rules, and every page as data. The app around it only draws and speaks.
// Copyright (C) 2026 Carol and Josh (jhdrummer3).
//
// A page is { title, lines, buttons, back, say }. "say" is a list of [who, words], so each person
// has their own voice. A button has "go": the next page. Opening a page may change the save.
"use strict";
var VERSION = "0.6.2";
var WELCOME = "You are the detective. Search for clues, question people, think it over, and name the culprit with proof. There are cases without end, eight puzzle games, and a new quest every day.";
var DIFFICULTY = {
  Guided: "The game tells you what to do next, and explains every mistake",
  Standard: "You work alone, and ask for a hint when you want one",
  Open: "No detailed hints, and it only says whether you are right or wrong"
};
var VERBOSITY = { Short: "only what is new", Normal: "the usual amount", Full: "descriptions every time, and the keys" };
var OPT = { difficulty: "Standard", verbosity: "Normal" };
function setOptions(s) { OPT.difficulty = DIFFICULTY[s.difficulty] ? s.difficulty : "Standard"; OPT.verbosity = VERBOSITY[s.verbosity] ? s.verbosity : "Normal"; }
function plural(n, w) { return n + " " + w + (n === 1 ? "" : "s"); }
function caseOf(id) { return CASES.filter(function (c) { return c.id === id; })[0] || madeCase(String(id)); }
// The pages that belong to a case. The keys H, N and T work there.
function isCasePage(id) { return /^(place|look|examine|talk|person|ask|go|hint|notebook|clues|clue|statements|words|statement|timeline|conclusions|conclusion|think|question|pick|link|accuse|verdict)$/.test(id); }
var has = function (o, k) { return Object.prototype.hasOwnProperty.call(o, k); };

// ---- The save -------------------------------------------------------------------------
function newSave() { return { v: 1, cur: null, games: {}, solved: {}, lv: 1, pl: {}, won: 0, pz: null, day: null, quest: { streak: 0, best: 0, total: 0, last: "" }, no: 0, tv: [], read: [], marks: {}, heard: [], tale: null }; }
function newGame(c) { return { loc: c.start, clues: [], said: [], ded: [], been: [], wrong: 0, hints: 0, tries: 0, solved: false }; }
function fixSave(s) {
  if (!s || typeof s !== "object" || s.v !== 1) return newSave();
  var base = newSave(); for (var b in base) if (!(b in s)) s[b] = base[b];      // saves from older versions
  for (var id of Object.keys(s.games)) {
    var c = caseOf(id), g = s.games[id]; if (!c || !g) { delete s.games[id]; continue; }
    var f = newGame(c); for (var k in f) if (!(k in g)) g[k] = f[k];
    if (!c.places[g.loc]) g.loc = c.start;
    g.clues = g.clues.filter(function (x) { return c.clues[x]; }); g.said = g.said.filter(function (x) { return c.statements[x]; });
    g.ded = g.ded.filter(function (x) { return c.questions.some(function (q) { return q.id === x; }); });
  }
  if (!s.games[s.cur]) s.cur = null;
  return s;
}
function totalSolved(s) { return Object.keys(s.solved).length; }

// ---- What the detective knows ------------------------------------------------------------
function knows(g, id) { return g.clues.indexOf(id) >= 0 || g.said.indexOf(id) >= 0 || g.ded.indexOf(id) >= 0; }
function met(g, needs) { return (needs || []).every(function (n) { return knows(g, n); }); }
function thingFinds(c, g, t) { return c.things[t].finds.filter(function (f) { return met(g, f.needs); }); }
function thingNew(c, g, t) { return thingFinds(c, g, t).some(function (f) { return !knows(g, f.clue); }); }
function topicsOf(c, g, p) { var T = c.people[p].topics.filter(function (t) { return met(g, t.needs); }); return T.filter(function (t) { return !T.some(function (u) { return u.replaces === t.id; }); }); }
function openQuestions(c, g) { return c.questions.filter(function (q) { return g.ded.indexOf(q.id) < 0 && met(g, q.after); }); }
function canProve(g, q) { return q.proof.every(function (grp) { return grp.some(function (x) { return knows(g, x); }); }); }
// Two pieces prove a conclusion when each fills a different group.
function proves(q, a, b) { var P = q.proof; return a !== b && ((P[0].indexOf(a) >= 0 && P[1].indexOf(b) >= 0) || (P[0].indexOf(b) >= 0 && P[1].indexOf(a) >= 0)); }
function speakerOf(c, sid) { return Object.keys(c.people).filter(function (p) { return c.people[p].topics.some(function (t) { return t.id === sid; }); })[0]; }
function topicOf(c, sid) { return c.people[speakerOf(c, sid)].topics.filter(function (t) { return t.id === sid; })[0]; }
function takenBack(c, g, sid) { var p = speakerOf(c, sid); return c.people[p].topics.some(function (t) { return t.replaces === sid && knows(g, t.id); }); }
function itemName(c, id) { return c.clues[id] ? c.clues[id].name : c.people[speakerOf(c, id)].name + ": " + topicOf(c, id).name; }
function placeOfPerson(c, p) { return Object.keys(c.places).filter(function (k) { return c.places[k].people.indexOf(p) >= 0; })[0]; }
function placeOfThing(c, t) { return Object.keys(c.places).filter(function (k) { return c.places[k].things.indexOf(t) >= 0; })[0]; }

// The next useful step. Everything in it can be done at once; the test plays a whole case with it.
function nextStep(c, g) {
  var q = openQuestions(c, g).filter(function (q) { return canProve(g, q); })[0];
  if (q) return { kind: "think", q: q.id };
  var places = [g.loc].concat(Object.keys(c.places).filter(function (p) { return p !== g.loc; }));
  for (var p of places) for (var t of c.places[p].things) if (thingNew(c, g, t)) return { kind: "look", place: p, thing: t };
  for (var p2 of places) for (var who of c.places[p2].people) for (var tp of topicsOf(c, g, who)) if (!knows(g, tp.id)) return { kind: "ask", place: p2, person: who, topic: tp.id };
  return { kind: "accuse" };
}
function hintText(c, g) {
  var n = nextStep(c, g), P = n.place && c.places[n.place].name, go = n.place && n.place !== g.loc ? "Go to the " + P + ". " : "";
  if (OPT.difficulty === "Guided") {
    if (n.kind === "think") return "You know enough to answer a question. Choose Think it over, and then: " + c.questions.filter(function (q) { return q.id === n.q; })[0].ask;
    if (n.kind === "look") return go + "Examine this: " + c.things[n.thing].name + ".";
    if (n.kind === "ask") return go + "Talk to " + c.people[n.person].name + " about this: " + topicOf(c, n.topic).name + ".";
    return "You have found everything. Choose Name the culprit.";
  }
  if (OPT.difficulty === "Open") return n.kind === "think" ? "Two things in your notebook belong together." : n.kind === "accuse" ? "The answer is already in your notebook." : "You have not seen and heard everything yet.";
  if (n.kind === "think") return "You know enough to answer a question. Choose Think it over.";
  if (n.kind === "look") return "There is still something to examine in the " + P + ".";
  if (n.kind === "ask") return c.people[n.person].name + ", in the " + P + ", has more to tell you.";
  return "You have found everything. Read your notebook, and then name the culprit.";
}

// ---- Small helpers for pages -----------------------------------------------------------------
var N = "narrator";
function cur(s) { return { c: caseOf(s.cur), g: s.games[s.cur] }; }
function B(label, go, desc) { return { label: label, go: go, desc: desc }; }
function guide(c, g) { return OPT.difficulty === "Guided" && !g.solved ? "Next: " + hintText(c, g) : ""; }
function page(o) {
  o.lines = o.lines.filter(Boolean); o.buttons = o.buttons.filter(Boolean);
  if (!o.say) o.say = [[N, o.title + (/[.?!]$/.test(o.title) ? "" : ".")]].concat(o.lines.map(function (l) { return [N, l]; }));
  o.say = o.say.filter(function (x) { return x[1]; });
  return o;
}
var full = function () { return OPT.verbosity === "Full"; }, short = function () { return OPT.verbosity === "Short"; };
var KEYS = "Up and Down move through a menu, and it goes around at the ends. Enter chooses. A number, 1 to 9, chooses right away, and 0 chooses the tenth. Escape goes back. R repeats the last message. W tells you where you are. H tells you what to do next. N opens the notebook. T is think it over. V changes how much is said. The square bracket keys make the voice slower or faster. Control S saves, but the game also saves by itself after every step. F1 is help. F2 turns the voice on or off, F3 the sounds, and F4 all the background sound. J turns only the jazz on or off. P stops the voice for a moment, and P again goes on.";

// ---- Picking a piece of proof: first clues, or the words of one person, then the piece itself.
// job: ["q", question, answer, first piece] or ["a", who, how, why, piece, piece].
function pickPage(s, job, group) {
  var k = cur(s), c = k.c, g = k.g, ask, back, lines = [], used = [];
  if (job[0] === "q") {
    var q = c.questions.filter(function (x) { return x.id === job[1]; })[0]; used = job.slice(3);
    ask = used.length ? "Choose the second piece" : "Choose the first piece that proves it";
    lines = ["Your answer: " + q.answers[job[2]] + ".", used.length ? "First piece: " + itemName(c, used[0]) + "." : "Two pieces from your notebook must fit together."];
    back = used.length ? ["pick", job.slice(0, 3)] : ["question", job[1]];
  } else {
    used = job.slice(4); var pr = c.accuse.proof[used.length];
    ask = pr.ask.replace(/NAME/g, c.people[job[1]].name);
    lines = ["Proof " + (used.length + 1) + " of " + c.accuse.proof.length + "."];
    back = used.length ? ["pick", job.slice(0, -1)] : ["accuse", job[1], job[2]];
  }
  var next = function (id) { var j = job.concat([id]); if (job[0] === "q") return j.length === 5 ? ["link", j] : ["pick", j]; return j.length === 4 + c.accuse.proof.length ? ["verdict", j] : ["pick", j]; };
  if (!group) {
    var btns = [], free = function (l) { return l.filter(function (x) { return used.indexOf(x) < 0; }); };
    if (free(g.clues).length) btns.push(B("Clues", ["pick", job, "clues"], plural(free(g.clues).length, "clue")));
    Object.keys(c.people).forEach(function (p) { var n = free(g.said).filter(function (x) { return speakerOf(c, x) === p; }).length; if (n) btns.push(B("What " + c.people[p].name + " said", ["pick", job, p], plural(n, "statement"))); });
    if (!btns.length) lines.push("Your notebook is empty. Look for clues first.");
    btns.push(B("Go back", back));
    return page({ title: ask, lines: lines, buttons: btns, back: back, sound: "page" });
  }
  var list = (group === "clues" ? g.clues : g.said.filter(function (x) { return speakerOf(c, x) === group; })).filter(function (x) { return used.indexOf(x) < 0; });
  return page({ title: ask, lines: [], back: ["pick", job], buttons: list.map(function (id) { return B(group === "clues" ? itemName(c, id) : topicOf(c, id).name, next(id), full() ? (c.clues[id] ? c.clues[id].text : c.statements[id]) : ""); }).concat([B("Go back", ["pick", job])]) });
}

var PAGES = {
  home: function (s, user, greet) {
    var b = [], d = quest(s), left = d.tasks.filter(function (t) { return t.have < t.need; }).length;
    if (s.cur && !s.games[s.cur].solved) b.push(B("Continue: " + caseOf(s.cur).title, ["place"], caseLine(s, s.cur)));
    b.push(B("Cases", ["cases"], "next is level " + s.lv), B("Puzzle games", ["games"], plural(GAMES.length, "game")), B("Daily quest", ["quest"], left ? left + " to do" : "done for today"), B("Famous detectives", ["famous"], "and the Sherlock Holmes stories"), B("My progress", ["progress"]));
    b.push({ label: "Settings", act: "settings", desc: "difficulty, voice and sounds" }, { label: "Sign in and save progress", act: "account" }, B("Help", ["help"]), { label: "Quit", act: "quit" });
    return page({ id: "home", title: "Dazzling Sleuth", ambience: "theme", lines: [greet, user ? "Detective " + user + ". " + plural(totalSolved(s), "case") + " solved." : plural(totalSolved(s), "case") + " solved."], buttons: b, picture: "office" });
  },
  help: function (_s, first) {
    return page({ title: "Help", back: first ? null : ["home"], backAct: first ? "signin" : null, buttons: [first ? { label: "Go back", act: "signin" } : B("Go back", ["home"])], lines: [
      WELCOME, "In each place you can examine things and talk to people. Every clue and every statement goes into your notebook.",
      "People may lie. When you learn something new, go back and ask again: new topics appear.",
      "Think it over is where you link clues. Choose a question, choose your answer, and then two pieces that prove it. A right answer can open new questions and new places to look.",
      "When you are sure, name the culprit. You say who, how and why, and you show three pieces of proof. You never have to guess.",
      "The cases never run out. Each level is a little harder than the one before, up to medium. From level " + TOP_LEVEL + " on, the cases are always new, but they do not get harder.",
      "In Famous detectives you can read the history of Sherlock Holmes and many others, from stories and from real life. There you will also find all 60 cases of Sherlock Holmes, the real stories, read aloud. The voice turns the pages, and your place is saved.",
      "There are also eight puzzle games, with levels that never run out, and a daily quest. In a game with a grid, all four arrow keys move, and Enter chooses. F5 or R repeats the last message.", KEYS] });
  },
  cases: function (s) {
    var id = "g" + s.lv, d = "d" + today();
    return page({ title: "Cases", ambience: "theme", lines: [], back: ["home"], buttons: [B("Next case. " + caseOf(id).title, ["case", id], "this level is " + caseRules(s.lv).word), B("Case of the day", ["case", d], caseLine(s, d)), B("The Silent Clock", ["case", "clock"], "the first case. " + caseLine(s, "clock")),
      s.lv > 1 ? B("Play an earlier level again", ["levels", Math.max(1, s.lv - 6)]) : null, B("Go back", ["home"])] });
  },
  levels: function (s, from) {
    var b = []; for (var n = Math.min(from + 5, s.lv - 1); n >= from; n--) b.push(B(caseOf("g" + n).title, ["case", "g" + n], caseLine(s, "g" + n)));
    return page({ title: "Earlier levels", lines: [], back: ["cases"], buttons: b.concat([from > 1 ? B("Older levels", ["levels", Math.max(1, from - 6)]) : null, from + 6 < s.lv ? B("Newer levels", ["levels", from + 6]) : null, B("Go back", ["cases"])]) });
  },
  skip: function (s) { s.lv++; return PAGES["case"](s, "g" + s.lv); },
  "case": function (s, id) {
    var c = caseOf(id), g = s.games[id], going = g && !g.solved;
    return page({ title: c.title, lines: [c.about, caseLine(s, id)], back: ["cases"], buttons: [going ? B("Continue this case", ["resume", id]) : null, going ? B("Start this case again", ["sure", id], "your notebook for it will be cleared") : B(g || s.solved[id] ? "Play this case again" : "Start this case", ["begin", id]), c.level === s.lv && id[0] === "g" ? B("Skip this level", ["skip"], "go on to level " + (s.lv + 1)) : null, B("Go back", ["cases"])] });
  },
  sure: function (_s, id) { return page({ title: "Start again?", lines: ["The notebook for this case will be cleared."], back: ["case", id], buttons: [B("No, keep my notebook", ["case", id]), B("Yes, start again", ["begin", id])] }); },
  begin: function (s, id) {
    var c = caseOf(id); Object.keys(s.games).forEach(function (x) { if (s.games[x].solved) delete s.games[x]; }); s.cur = id; s.games[id] = newGame(c);
    return page({ title: c.title, lines: [c.intro], buttons: [B("Begin", ["place"])], back: ["home"], sound: "door", ambience: "rain", picture: "house" });
  },
  resume: function (s, id) { s.cur = id; return PAGES.place(s); },
  // The main menu of a place.
  place: function (s, to) {
    var k = cur(s), c = k.c, g = k.g, moved = !!to && to !== g.loc; if (to && c.places[to]) g.loc = to;
    var P = c.places[g.loc], fresh = g.been.indexOf(g.loc) < 0; if (fresh) g.been.push(g.loc);
    var here = P.people.map(function (p) { return c.people[p].name; }), left = P.things.filter(function (t) { return thingNew(c, g, t); }).length;
    var who = here.length ? "Here: " + here.join(" and ") + "." : "", nx = guide(c, g);
    var tell = fresh || full() || (moved && !short());
    return page({ id: "place", title: P.name, lines: [P.text, who, nx], ambience: P.ambience, sound: moved ? "steps" : "", sayWait: moved ? 1500 : 0, picture: P.picture || g.loc, back: ["leave"],
      say: [[N, P.name + "."], [N, tell ? P.text : ""], [N, tell ? who : ""], [N, nx], [N, full() ? "Press W to hear where you are, H for what to do next, and N for the notebook." : ""]],
      buttons: [
        B("Examine something", ["look"], OPT.difficulty === "Open" ? plural(P.things.length, "thing") : left ? left + " not examined" : "all examined"),
        here.length ? B("Talk to someone", ["talk"], here.join(" and ")) : null,
        B("Go somewhere else", ["go"]), B("Notebook", ["notebook"], plural(g.clues.length, "clue") + ", " + plural(g.said.length, "statement")),
        B("Think it over", ["think"], plural(openQuestions(c, g).length, "open question")), B("What should I do next?", ["hint"]),
        B("Name the culprit", ["accuse"]), B("Leave the case for now", ["leave"], "Your progress is kept") ] });
  },
  leave: function (s) { return PAGES.home(s, null, "Your case is saved. You can go on at any time."); },
  look: function (s) {
    var k = cur(s), P = k.c.places[k.g.loc];
    return page({ title: "Examine what?", lines: [], back: ["place"], picture: P.picture || k.g.loc, buttons: P.things.map(function (t) { return B(k.c.things[t].name, ["examine", t], OPT.difficulty === "Open" ? "" : thingNew(k.c, k.g, t) ? "new" : "examined"); }).concat([B("Go back", ["place"])]) });
  },
  examine: function (s, t) {
    var k = cur(s), c = k.c, g = k.g, T = c.things[t], fresh = [], texts = [];
    thingFinds(c, g, t).forEach(function (f) { var C = c.clues[f.clue]; if (!knows(g, f.clue)) { g.clues.push(f.clue); bump(s, "clue"); fresh.push(C.name); texts.push(C.text); } });
    // Looking again: read all of it again.
    if (!fresh.length) texts = thingFinds(c, g, t).map(function (f) { return c.clues[f.clue].text; });
    var note = fresh.length ? "New clue in your notebook: " + fresh.join(", ") + "." : "", nx = guide(c, g);
    return page({ title: T.name, lines: texts.concat([note, nx]), back: ["look"], sound: T.sound || (fresh.length ? "find" : ""), sayWait: T.sound ? 2100 : fresh.length ? 700 : 0, picture: c.places[g.loc].picture || g.loc,
      buttons: [B("Examine something else", ["look"]), B("Go back to the " + c.places[g.loc].name, ["place"])] });
  },
  talk: function (s) {
    var k = cur(s), c = k.c, P = c.places[k.g.loc];
    return page({ title: "Talk to whom?", lines: [], back: ["place"], picture: P.picture || k.g.loc, buttons: P.people.map(function (p) { var n = topicsOf(c, k.g, p).filter(function (t) { return !knows(k.g, t.id); }).length; return B(c.people[p].name, ["person", p], OPT.difficulty === "Open" ? "" : n ? plural(n, "new topic") : "nothing new"); }).concat([B("Go back", ["place"])]) });
  },
  person: function (s, p, brief) {
    var k = cur(s), c = k.c, g = k.g, P = c.people[p];
    return page({ title: P.name, lines: [P.about], back: ["talk"], sound: brief ? "" : "cue_" + P.who, sayWait: brief ? 0 : 900, picture: P.who, say: [[N, brief || short() ? P.name + "." : P.about], [N, "Ask about what?"]],
      buttons: topicsOf(c, g, p).map(function (t) { return B(t.name, ["ask", p, t.id], OPT.difficulty === "Open" ? "" : knows(g, t.id) ? "asked" : "new"); }).concat([B("Go back", ["talk"])]) });
  },
  ask: function (s, p, t) {
    var k = cur(s), c = k.c, g = k.g, P = c.people[p], T = topicOf(c, t), fresh = !knows(g, t), before = topicsOf(c, g, p).length;
    if (fresh) { g.said.push(t); bump(s, "ask"); }
    var more = topicsOf(c, g, p).length > before ? "There is a new topic to ask " + P.name + " about." : "", old = T.replaces && fresh && g.said.indexOf(T.replaces) >= 0 ? P.name + " has changed the story you heard before." : "", nx = guide(c, g);
    return page({ title: P.name + ": " + T.name, lines: ["“" + c.statements[t] + "”", fresh ? "Written in your notebook." : "", old, more, nx], back: ["person", p, 1], picture: P.who,
      say: [[P.who, c.statements[t]], [N, fresh && full() ? "Written in your notebook." : ""], [N, old], [N, more], [N, nx]],
      buttons: [B("Ask " + P.name + " something else", ["person", p, 1]), B("Go back to the " + c.places[g.loc].name, ["place"])] });
  },
  go: function (s) {
    var k = cur(s), c = k.c;
    return page({ title: "Go where?", lines: [], back: ["place"], picture: "house", buttons: Object.keys(c.places).filter(function (p) { return p !== k.g.loc; }).map(function (p) { return B(c.places[p].name, ["place", p], c.places[p].people.map(function (x) { return c.people[x].name; }).join(" and ")); }).concat([B("Stay in the " + c.places[k.g.loc].name, ["place"])]) });
  },
  hint: function (s) {
    var k = cur(s); if (OPT.difficulty !== "Guided") k.g.hints++;
    return page({ title: "What should I do next?", lines: [hintText(k.c, k.g)], say: [[N, hintText(k.c, k.g)]], back: ["place"], buttons: [B("Go on with the case", ["place"])] });
  },
  // ---- The notebook
  notebook: function (s) {
    var k = cur(s), c = k.c, g = k.g, nx = guide(c, g);
    return page({ title: "Notebook", lines: [nx], back: ["place"], sound: "page", picture: "notebook", buttons: [
      B("Clues", ["clues"], OPT.difficulty === "Open" ? plural(g.clues.length, "clue") : g.clues.length + " of " + Object.keys(c.clues).length + " found"), B("Statements", ["statements"], plural(g.said.length, "statement")),
      B("Timeline", ["timeline"], "What happened, and when"), B("Conclusions", ["conclusions"], plural(g.ded.length, "conclusion")), B("Think it over", ["think"]), B("Go back to the " + c.places[g.loc].name, ["place"])] });
  },
  clues: function (s) {
    var k = cur(s), c = k.c;
    return page({ title: "Clues", lines: [k.g.clues.length ? "" : "You have no clues yet. Examine things to find some."], back: ["notebook"], picture: "notebook", buttons: k.g.clues.map(function (x) { return B(c.clues[x].name, ["clue", x], c.places[c.clues[x].place].name); }).concat([B("Go back", ["notebook"])]) });
  },
  clue: function (s, id) { var c = cur(s).c, C = c.clues[id]; return page({ title: C.name, lines: [C.text, "Found in the " + c.places[C.place].name + "."], back: ["clues"], picture: "notebook", buttons: [B("Go back", ["clues"])] }); },
  statements: function (s) {
    var k = cur(s), c = k.c, b = [];
    Object.keys(c.people).forEach(function (p) { var n = k.g.said.filter(function (x) { return speakerOf(c, x) === p; }).length; if (n) b.push(B(c.people[p].name, ["words", p], plural(n, "statement"))); });
    return page({ title: "Statements", lines: [b.length ? "" : "Nobody has told you anything yet. Talk to people first."], back: ["notebook"], picture: "notebook", buttons: b.concat([B("Go back", ["notebook"])]) });
  },
  words: function (s, p) {
    var k = cur(s), c = k.c;
    return page({ title: "What " + c.people[p].name + " said", lines: [], back: ["statements"], picture: "notebook", buttons: k.g.said.filter(function (x) { return speakerOf(c, x) === p; }).map(function (x) { return B(topicOf(c, x).name, ["statement", x], takenBack(c, k.g, x) ? "taken back later" : ""); }).concat([B("Go back", ["statements"])]) });
  },
  statement: function (s, x) {
    var k = cur(s), c = k.c, p = speakerOf(c, x), end = takenBack(c, k.g, x) ? c.people[p].name + " took this back later." : "";
    return page({ title: c.people[p].name + ": " + topicOf(c, x).name, lines: ["“" + c.statements[x] + "”", end], say: [[c.people[p].who, c.statements[x]], [N, end]], back: ["words", p], picture: c.people[p].who, buttons: [B("Go back", ["words", p])] });
  },
  timeline: function (s) {
    var k = cur(s);
    return page({ title: "Timeline", lines: k.c.timeline.filter(function (e) { return met(k.g, e.needs) && !(e.not && knows(k.g, e.not)); }).map(function (e) { return e.at + ". " + e.text; }), back: ["notebook"], picture: "notebook", buttons: [B("Go back", ["notebook"])] });
  },
  conclusions: function (s) {
    var k = cur(s);
    return page({ title: "Conclusions", lines: [k.g.ded.length ? "" : "You have no conclusions yet. Choose Think it over to link your clues."], back: ["notebook"], picture: "notebook", buttons: k.g.ded.map(function (d) { return B(k.c.questions.filter(function (q) { return q.id === d; })[0].name, ["conclusion", d]); }).concat([B("Go back", ["notebook"])]) });
  },
  conclusion: function (s, d) { var q = cur(s).c.questions.filter(function (q) { return q.id === d; })[0]; return page({ title: q.name, lines: [q.text], back: ["conclusions"], picture: "notebook", buttons: [B("Go back", ["conclusions"])] }); },
  // ---- Thinking it over
  think: function (s) {
    var k = cur(s), Q = openQuestions(k.c, k.g);
    return page({ title: "Think it over", lines: [Q.length ? short() ? "" : "Choose a question to answer." : "You have answered every question. You are ready to name the culprit."], back: ["place"], sound: "page", picture: "notebook",
      buttons: Q.map(function (q) { return B(q.ask, ["question", q.id], OPT.difficulty === "Guided" ? canProve(k.g, q) ? "you know enough for this" : "you need to learn more first" : ""); }).concat([Q.length ? null : B("Name the culprit", ["accuse"]), B("Go back", ["place"])]) });
  },
  question: function (s, id) { var q = cur(s).c.questions.filter(function (x) { return x.id === id; })[0]; return page({ title: q.ask, lines: [], back: ["think"], picture: "notebook", buttons: q.answers.map(function (a, i) { return B(a, ["pick", ["q", id, i]]); }).concat([B("Go back", ["think"])]) }); },
  pick: pickPage,
  link: function (s, job) {
    var k = cur(s), c = k.c, g = k.g, q = c.questions.filter(function (x) { return x.id === job[1]; })[0], a = job[3], b = job[4], back = ["think"];
    if (g.ded.indexOf(q.id) >= 0) return PAGES.conclusion(s, q.id);
    if (job[2] === q.right && proves(q, a, b)) {
      g.ded.push(q.id); bump(s, "link"); var nx = guide(c, g);
      return page({ title: "That fits!", lines: [q.text, q.opens, nx], back: back, sound: "link", sayWait: 1000, picture: "notebook", buttons: [B("Think about another question", ["think"]), B("Go back to the " + c.places[g.loc].name, ["place"])] });
    }
    g.wrong++;
    var why = "That does not fit together.", all = q.proof[0].concat(q.proof[1]);
    if (OPT.difficulty !== "Open") {
      if (job[2] !== q.right) why += OPT.difficulty === "Guided" ? " The answer itself is wrong. Read your clues again." : " Look at your answer again.";
      else if (OPT.difficulty === "Guided") { var good = [a, b].filter(function (x) { return all.indexOf(x) >= 0; }); why += " Your answer is right. " + (good.length === 2 ? "But both pieces show the same thing. Swap one of them." : good.length ? "And this piece is right: " + itemName(c, good[0]) + ". Look for a better second piece." : "But neither piece proves it."); }
      else why += " Your answer is good, but these two pieces do not prove it.";
    }
    return page({ title: "Not yet", lines: [why], say: [[N, why]], back: back, sound: "wrong", sayWait: 500, picture: "notebook", buttons: [B("Try this question again", ["question", q.id]), B("Think about another question", ["think"]), B("Go back to the " + c.places[g.loc].name, ["place"])] });
  },
  // ---- Naming the culprit: who, how, why, and three pieces of proof
  accuse: function (s, who, how) {
    var k = cur(s), c = k.c, A = c.accuse, opts, title, back;
    if (who === undefined) { title = "Who is the culprit?"; back = ["place"]; opts = Object.keys(c.people).filter(function (p) { return c.people[p].suspect; }).map(function (p) { return B(c.people[p].name, ["accuse", p]); }); }
    else if (how === undefined) { title = A.how.ask; back = ["accuse"]; opts = A.how.answers.map(function (a, i) { return B(a, ["accuse", who, i]); }); }
    else { title = A.why.ask; back = ["accuse", who]; opts = A.why.answers.map(function (a, i) { return B(a, ["pick", ["a", who, how, i]]); }); }
    var q = openQuestions(c, k.g).length;
    return page({ title: title, lines: [who === undefined && q && OPT.difficulty !== "Open" ? "You still have " + plural(q, "open question") + ". You can name the culprit now, or think some more first." : ""], back: back, picture: who ? c.people[who].who : "notebook", buttons: opts.concat([B(who === undefined ? "Not yet, go back" : "Go back", back)]) });
  },
  verdict: function (s, job) {
    var k = cur(s), c = k.c, g = k.g, A = c.accuse, who = job[1], name = c.people[who].name;
    var bad = [], againTo = ["accuse"];
    if (who === A.who) {
      if (job[2] !== A.how.right) bad.push("how it was done"); if (job[3] !== A.why.right) bad.push("why it was done");
      A.proof.forEach(function (p, i) { if (p.ok.indexOf(job[4 + i]) < 0) bad.push("the proof about " + p.part); });
      if (!bad.length) return PAGES.solved(s, true);
    }
    g.tries++;
    var text;
    if (who !== A.who) { var I = A.innocent[who]; text = OPT.difficulty !== "Open" && met(g, I.needs) ? I.text : "You accuse " + name + ", but your proof does not hold together. " + c.people[c.owner].name + " asks you to look again."; }
    else text = OPT.difficulty === "Open" ? "Your reasoning does not hold together yet." : OPT.difficulty === "Guided" ? "You are close. This part is wrong: " + bad.join(", and ") + "." : "You are close, but " + (bad.length === 1 ? "one part" : bad.length + " parts") + " of your reasoning " + (bad.length === 1 ? "is" : "are") + " wrong.";
    return page({ title: "Not proven", lines: [text, "Nothing is lost. Go on with the case, and try again when you are ready."], say: [[N, text], [N, short() ? "" : "Nothing is lost. Go on with the case, and try again when you are ready."]], back: ["place"], sound: "wrong", sayWait: 500, picture: c.people[who].who, buttons: [B("Go on with the case", ["place"]), B("Read the notebook", ["notebook"]), B("Name the culprit again", againTo)] });
  },
  solved: function (s, now) {
    var k = cur(s), c = k.c, g = k.g, A = c.accuse, r = now ? rate(g) : s.solved[c.id].stars;
    if (now && !g.solved) { g.solved = true; var old = s.solved[c.id]; if (!old || old.stars < r) s.solved[c.id] = { stars: r, level: OPT.difficulty }; if (c.level && c.id[0] === "g") s.lv = Math.max(s.lv, c.level + 1); bump(s, "solve"); if (c.id === "d" + today()) bump(s, "daily"); }
    var tell = "Case solved! " + ["", "You are a Detective: 1 star of 3.", "You are a Fine Detective: 2 stars of 3.", "You are a Master Detective: 3 stars of 3."][r];
    var count = "Wrong links: " + g.wrong + ". Wrong accusations: " + g.tries + ". Hints: " + g.hints + ".";
    return page({ title: "Case solved!", lines: [A.confession, "“" + A.confessionWords + "”", A.ending, tell, count], say: [[N, A.confession], [c.people[A.who].who, A.confessionWords], [N, A.ending], [N, tell], [N, count]], sound: "solved", sayWait: 3200, ambience: "theme", back: ["home"], picture: "office", buttons: [B("Next case: level " + s.lv, ["case", "g" + s.lv]), B("Go to the main menu", ["home"]), B("Read this again", ["solved"])] });
  }
};
function rate(g) { var bad = g.wrong + 2 * g.tries + g.hints; return bad <= 2 ? 3 : bad <= 7 ? 2 : 1; }
function caseLine(s, id) {
  var g = s.games[id], d = s.solved[id], t = d ? "Solved, with " + plural(d.stars, "star") + ". " : "";
  return g && !g.solved ? t + "In progress: " + plural(g.clues.length, "clue") + " found." : t || "Not started yet.";
}
// The answer to the W key, from any page.
function whereAmI(s, title, pageId) {
  if (!s.cur || !isCasePage(pageId)) return "You are on this page: " + title + ".";
  var k = cur(s), c = k.c, g = k.g, P = c.places[g.loc], who = P.people.map(function (p) { return c.people[p].name; });
  return "You are in the " + P.name + (pageId === "place" ? "" : ", on this page: " + title) + ". " + (who.length ? "Here: " + who.join(" and ") + ". " : "Nobody else is here. ") + "You have " + plural(g.clues.length, "clue") + ", " + plural(g.said.length, "statement") + " and " + plural(g.ded.length, "conclusion") + ".";
}
