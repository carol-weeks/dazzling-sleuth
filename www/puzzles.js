// SPDX-License-Identifier: AGPL-3.0-or-later
// Dazzling Sleuth: eight puzzle games with levels without end, the daily quest, and the progress page.
// Copyright (C) 2026 Carol and Josh (jhdrummer3).
//
// Every puzzle is made from its game, its level and a number, so a saved puzzle is only that and the moves.
// The levels get a little harder, and stop at medium (see "rules" of each game).
"use strict";
var GAMES = [
  { id: "match", name: "Mystery Match", about: "Turn over two cards at a time, and find the pairs that belong together.", win: "Win a level of Mystery Match" },
  { id: "words", name: "Word Search", about: "Find the hidden words in a grid of letters. Press Enter on the first letter of a word, and then on its last letter.", win: "Win a level of Word Search" },
  { id: "code", name: "Secret Code", about: "Read secret messages from a thief, one word at a time.", win: "Win a level of Secret Code" },
  { id: "lock", name: "Number Lock", about: "Find the secret number of a safe. After each try, you hear how close you are.", win: "Open a Number Lock" },
  { id: "mixed", name: "Mixed-up Letters", about: "The letters of a word are mixed up. Which word is it?", win: "Win a level of Mixed-up Letters" },
  { id: "odd", name: "Odd One Out", about: "Four things, and one of them does not belong.", win: "Win a level of Odd One Out" },
  { id: "truth", name: "Who Tells the Truth?", about: "Listen to what each person says, and work out who did it.", win: "Win a level of Who Tells the Truth?" },
  { id: "trivia", name: "Detective Trivia", about: "Questions about famous detectives, clues, secret codes and real mysteries.", win: "Win a level of Detective Trivia" }
];
function gameOf(id) { return GAMES.filter(function (g) { return g.id === id; })[0]; }
var WORDS = "CLUE,CASE,LOCK,DOOR,BOOT,COAT,LAMP,SAFE,GOLD,RING,NOTE,ROPE,CODE,MASK,THIEF,PROOF,ALIBI,WATCH,CLOCK,GLOVE,PRINT,TRAIL,CHAIR,HOUSE,LIGHT,TRUTH,STORY,LADDER,WINDOW,LETTER,SECRET,PENCIL,POCKET,CANDLE,GARDEN,HAMMER,MIRROR,PUZZLE,RIDDLE,SEARCH,CELLAR,BUTLER,POLICE,ANSWER,WITNESS,MYSTERY,SUSPECT,LANTERN,CULPRIT,PASSAGE,LIBRARY,KITCHEN,NECKLACE,EVIDENCE,NOTEBOOK,TREASURE,QUESTION,UMBRELLA,FOOTSTEP,ENVELOPE,PAINTING,STAIRCASE,TELEPHONE,DETECTIVE,FINGERPRINT".split(",");
var PAIRS = "Lock:Key,Shoe:Footprint,Candle:Match,Pen:Ink,Envelope:Stamp,Needle:Thread,Hammer:Nail,Cup:Saucer,Bow:Arrow,Clock:Pendulum,Horse:Saddle,Rain:Umbrella,Hand:Glove,Dog:Bone,Bird:Nest,Book:Library,Bread:Butter,Train:Station,King:Crown,Bee:Honey,Fish:Pond,Violin:Strings,Snow:Sled,Ship:Anchor".split(",").map(function (x) { return x.split(":"); });
var KINDS = {
  "animals": "Rabbit,Horse,Squirrel,Otter,Donkey,Badger,Goat,Beaver", "fruits": "Apple,Pear,Banana,Cherry,Grape,Plum,Mango,Lemon", "things to wear": "Scarf,Shirt,Sweater,Skirt,Jacket,Socks,Trousers,Hat", "furniture": "Table,Sofa,Bed,Armchair,Bookcase,Desk,Stool,Wardrobe",
  "musical instruments": "Piano,Violin,Trumpet,Flute,Drum,Harp,Guitar,Clarinet", "tools": "Hammer,Saw,Screwdriver,Pliers,Drill,Wrench,Chisel,File", "things you ride in": "Train,Bus,Taxi,Boat,Airplane,Tram,Wagon,Truck", "weather": "Rain,Snow,Fog,Thunder,Wind,Hail,Sunshine,Frost",
  "vegetables": "Carrot,Potato,Cabbage,Onion,Spinach,Turnip,Broccoli,Celery", "birds": "Robin,Eagle,Sparrow,Owl,Duck,Pigeon,Crow,Swan", "jewels and jewelry": "Ring,Necklace,Bracelet,Brooch,Crown,Earring,Pearl,Ruby", "rooms": "Kitchen,Bedroom,Attic,Cellar,Bathroom,Library,Hallway,Pantry"
};
var NEAR = [["fruits", "vegetables"], ["animals", "birds"], ["things to wear", "jewels and jewelry"], ["furniture", "rooms"]];
for (var kk in KINDS) KINDS[kk] = KINDS[kk].split(",");
// A slow rise from a to b, reached at level "at", and level after that.
function rise(level, a, b, at) { return a + Math.floor((b - a) * Math.min(1, (level - 1) / (at - 1)) + 1e-9); }
function pickN(r, l, n) { return shuffled(r, l).slice(0, n); }
function cap(t) { return t[0].toUpperCase() + t.slice(1); }
function spell(w) { return w.split("").join(", "); }

// ---- Games of five questions: code, mixed, odd and truth. Each question is { ask, choices, right, why }.
function shiftWord(w, n) { return w.replace(/./g, function (c) { return String.fromCharCode((c.charCodeAt(0) - 65 + n + 26) % 26 + 65); }); }
var ROUNDS = {
  code: function (r, L) {
    var n = L >= 5 ? 5 + Math.floor(r() * 2) : 4, words = pickN(r, WORDS.filter(function (w) { return w.length === n; }), L < 10 ? 3 : 4), w = words[0], all = ["on1", "number"]; if (L >= 4) all.push("back1"); if (L >= 8) all.push("reverse"); if (L >= 14) all.push("on2");
    var k = all[Math.floor(r() * all.length)], how, code;
    if (k === "number") { how = "Every letter is a number. A is 1, B is 2, C is 3, and so on."; code = w.split("").map(function (c) { return c.charCodeAt(0) - 64; }).join(", "); }
    else if (k === "reverse") { how = "The word is written backward."; code = spell(w.split("").reverse().join("")); }
    else if (k === "back1") { how = "Every letter is moved one back. B is written as A."; code = spell(shiftWord(w, -1)); }
    else if (k === "on2") { how = "Every letter is moved two forward. A is written as C."; code = spell(shiftWord(w, 2)); }
    else { how = "Every letter is moved one forward. A is written as B."; code = spell(shiftWord(w, 1)); }
    return { ask: how + " The secret word is: " + code + ".", right: cap(w.toLowerCase()), choices: words.map(function (x) { return cap(x.toLowerCase()); }), why: "The word is " + w.toLowerCase() + "." };
  },
  mixed: function (r, L) {
    var n = rise(L, 4, 8, 20), words = pickN(r, WORDS.filter(function (w) { return w.length === n; }), L < 10 ? 3 : 4), w = words[0], m = w; for (var i = 0; i < 50 && WORDS.indexOf(m) >= 0; i++) m = shuffled(r, w.split("")).join("");
    // No other choice may have the same letters.
    var key = function (x) { return x.split("").sort().join(""); }; words = words.filter(function (x) { return x === w || key(x) !== key(w); });
    return { ask: "Which word is this? " + spell(m) + ".", right: cap(w.toLowerCase()), choices: words.map(function (x) { return cap(x.toLowerCase()); }), why: "The word is " + w.toLowerCase() + "." };
  },
  odd: function (r, L) {
    var a, b, names = Object.keys(KINDS); if (L >= 6 && r() < 0.5) { var p = shuffled(r, NEAR[Math.floor(r() * NEAR.length)]); a = p[0]; b = p[1]; } else { do { p = pickN(r, names, 2); a = p[0]; b = p[1]; } while (NEAR.some(function (n) { return n.indexOf(a) >= 0 && n.indexOf(b) >= 0; })); }
    var same = pickN(r, KINDS[a], L < 12 ? 3 : 4), odd = pickN(r, KINDS[b], 1)[0];
    return { ask: "Which one does not belong?", right: odd, choices: same.concat([odd]), why: "The others are all " + a + "." };
  },
  truth: function (r, L) {
    var n = L < 10 ? 3 : 4, one = L < 5 || r() < 0.5, pool = MAKER.women.concat(MAKER.men);
    for (;;) {
      var P = [], S = []; shuffled(r, pool).forEach(function (x) { if (P.length < n && !P.some(function (y) { return y[0] === x[0]; })) P.push(x); });
      for (var i = 0; i < n; i++) { var j = Math.floor(r() * n), yes = j !== i && r() < 0.5; S.push([j, yes]); }
      var truths = function (who) { return S.map(function (s, i) { return (s[0] === who) === s[1] ? i : -1; }).filter(function (i) { return i >= 0; }); };
      var fits = P.map(function (_x, w) { return w; }).filter(function (w) { return truths(w).length === (one ? 1 : n - 1); });
      if (fits.length !== 1) continue;
      var w = fits[0], t = truths(w), x = one ? t[0] : S.map(function (_s, i) { return i; }).filter(function (i) { return t.indexOf(i) < 0; })[0];
      return { ask: P.map(function (p, i) { var s = S[i]; return p + " says: " + (s[0] === i ? "I did not do it." : s[1] ? P[s[0]] + " did it." : P[s[0]] + " did not do it."); }).join(" ") + " Only one of them " + (one ? "tells the truth" : "tells a lie") + ". Who did it?",
        right: P[w], choices: P.slice(), keep: true, why: "It was " + P[w] + ". Then only " + P[x] + " tells " + (one ? "the truth." : "a lie."), check: { S: S, one: one, w: w } };
    }
  }
};
function levelText(id, L) {
  return id === "match" ? plural(rise(L, 3, 8, 21), "pair") + (L < 4 ? ", and both cards of a pair are the same" : ", such as lock and key") : id === "words" ? plural(rise(L, 3, 6, 19), "word") + (L < 10 ? ", across or down" : ", across, down or slanting") : id === "lock" ? lockRules(L).n + " numbers, from 1 to " + lockRules(L).max + ", all different" : "5 questions";
}
function lockRules(L) { return L < 4 ? { n: 2, max: 4, tries: 8 } : L < 9 ? { n: 3, max: 4, tries: 9 } : L < 16 ? { n: 3, max: 5, tries: 9 } : { n: 3, max: 6, tries: 10 }; }
// The puzzle itself, made again from the save each time (and kept for a moment).
var LAST = { key: "", data: null };
function puzzle(z) {
  var key = z.game + "|" + z.level + "|" + z.no + (z.q ? "|" + z.q.join() : ""); if (LAST.key === key) return LAST.data;
  var r = makeRng(seedOf("sona-puzzle-" + key)), L = z.level, d = {};
  if (z.game === "match") { var ps = pickN(r, PAIRS, rise(L, 3, 8, 21)), cards = []; ps.forEach(function (p, i) { if (L < 4) cards.push([p[0], i], [p[0], i]); else cards.push([p[0], i], [p[1], i]); }); d.cards = shuffled(r, cards); }
  else if (z.game === "words") d = makeGrid(r, L);
  else if (z.game === "lock") { var R = lockRules(L), n = []; for (var i = 1; i <= R.max; i++) n.push(i); d.secret = shuffled(r, n).slice(0, R.n); }
  else if (z.game === "trivia") d.qs = z.q.map(function (n) { var t = triviaOf(n); return { ask: t.ask, right: t.right, choices: shuffled(r, [t.right].concat(shuffled(r, t.wrong).slice(0, L < 8 ? 2 : 3))), why: t.why }; });
  else { d.qs = []; var asked = {}; for (var guard = 0; d.qs.length < 5 && guard < 500; guard++) { var q = ROUNDS[z.game](r, L), k = q.right + (z.game === "odd" ? q.why : ""); if (asked[k] && guard < 400) continue; asked[k] = 1; if (!q.keep) q.choices = shuffled(r, q.choices); d.qs.push(q); } }
  LAST = { key: key, data: d }; return d;
}
// Trivia: a question is its part and its place in it: 2003 is the fourth one of the medium part.
function triviaOf(n) { return (TRIVIA[Math.floor(n / 1000)] || [])[n % 1000]; }
// Five questions, first of all those that were not asked lately. Later levels take more from the harder parts.
function triviaPick(s, L) {
  var r = makeRng(seedOf("sona-trivia-" + s.no + "-" + L)), mix = L < 4 ? [5, 0, 0] : L < 8 ? [3, 2, 0] : L < 13 ? [1, 3, 1] : L < 20 ? [1, 2, 2] : [1, 1, 3], out = [];
  mix.forEach(function (n, part) {
    var all = TRIVIA[part].map(function (_t, i) { return part * 1000 + i; }), age = function (x) { return s.tv.lastIndexOf(x); };
    out = out.concat(shuffled(r, all).sort(function (a, b) { return age(a) - age(b); }).slice(0, n));
  });
  s.tv = s.tv.filter(function (x) { return out.indexOf(x) < 0 && triviaOf(x); }).concat(out); return shuffled(r, out);
}
function makeGrid(r, L) {
  var size = rise(L, 5, 8, 16), count = rise(L, 3, 6, 19), dirs = L < 10 ? [[0, 1], [1, 0]] : [[0, 1], [1, 0], [1, 1]];
  for (;;) {
    var g = [], put = [], i; for (i = 0; i < size * size; i++) g.push("");
    var words = pickN(r, WORDS.filter(function (w) { return w.length <= Math.min(size, 7); }), WORDS.length);
    for (var w of words) {
      if (put.length === count) break; if (put.some(function (p) { return p.w.indexOf(w) >= 0 || w.indexOf(p.w) >= 0; })) continue;
      for (var t = 0; t < 40; t++) {
        var d = dirs[Math.floor(r() * dirs.length)], y = Math.floor(r() * (size - d[0] * (w.length - 1))), x = Math.floor(r() * (size - d[1] * (w.length - 1))), at = w.split("").map(function (_c, k) { return (y + d[0] * k) * size + x + d[1] * k; });
        if (at.every(function (p, k) { return !g[p] || g[p] === w[k]; })) { at.forEach(function (p, k) { g[p] = w[k]; }); put.push({ w: w, from: at[0], to: at[at.length - 1], at: at }); break; }
      }
    }
    if (put.length < count) continue;
    return { size: size, words: put, letters: g.map(function (c) { return c || "ABCDEFGHIKLMNOPRSTUW"[Math.floor(r() * 20)]; }) };
  }
}
function where(p, size) { return "row " + (Math.floor(p / size) + 1) + ", column " + (p % size + 1); }

// ---- The pages of the games
function gameLevel(s, id) { return s.pl[id] || 1; }
PAGES.games = function (s) {
  return page({ title: "Puzzle games", ambience: "theme", lines: [], back: ["home"], picture: "office", buttons: GAMES.map(function (g) { return B(g.name, ["game", g.id], "level " + gameLevel(s, g.id)); }).concat([B("Go back", ["home"])]) });
};
// daily: from the daily quest, where the easiest level is the first choice.
PAGES.game = function (s, id, daily) {
  var g = gameOf(id), L = gameLevel(s, id), going = s.pz && s.pz.game === id && !s.pz.over;
  return page({ title: g.name, lines: [g.about, "Level " + L + ": " + levelText(id, L) + "."], back: [daily ? "quest" : "games"], picture: "office", buttons: [daily && L > 1 ? B("Play an easy level for the daily quest", ["pznew", id, 1], "level 1") : null, going ? B("Continue level " + s.pz.level, ["pz"]) : null, B("Play level " + L, ["pznew", id, L]), L > 1 ? B("Play an easier level", ["pznew", id, Math.max(1, L - 3)], "level " + Math.max(1, L - 3)) : null, B("Go back", [daily ? "quest" : "games"])] });
};
PAGES.pznew = function (s, id, L) { s.no = (s.no || 0) + 1; s.pz = { game: id, level: L, no: s.no, st: [], open: -1, bad: 0, hints: 0, score: 0, over: false }; if (id === "trivia") s.pz.q = triviaPick(s, L); return PAGES.pz(s, "start"); };
// One page draws every game. act: what the player just did.
PAGES.pz = function (s, act, arg) {
  var z = s.pz; if (!z) return PAGES.games(s);
  if (z.over) return PAGES.game(s, z.game);
  var g = gameOf(z.game), d = puzzle(z), o = { id: "pz", title: g.name + ", level " + z.level, back: ["game", z.game], lines: [], buttons: [], hint: ["pz", "hint"] }, start = act === "start" ? g.name + ", level " + z.level + "." : "";
  var fn = { match: pzMatch, words: pzWords, lock: pzLock }[z.game] || pzAsk;
  var said = fn(s, z, d, act, arg, o) || ""; if (z.over) return pzEnd(s, z, said);
  o.say = [[N, start], [N, start && !o.short ? g.about : ""], [N, said]];
  if (act === undefined) o.say = [[N, o.title + "."], [N, said]];
  return page(o);
};
function pzEnd(s, z, said) {
  var won = z.won !== false, g = gameOf(z.game); if (won) { s.won++; s.pl[z.game] = Math.max(gameLevel(s, z.game), z.level + 1); bump(s, "play_" + z.game); bump(s, "puzzle"); }
  var L = won ? z.level + 1 : z.level, text = won ? "Level " + z.level + " is done!" : "This one got away. You can try a new one of the same level.";
  return page({ id: "pzend", title: won ? "You did it!" : "Not this time", lines: [said, text], sound: won ? "solved" : "wrong", sayWait: won ? 2600 : 600, back: ["games"], picture: "office", buttons: [B(won ? "Next level" : "Try again", ["pznew", z.game, L], "level " + L), B("Choose another game", ["games"]), B("Daily quest", ["quest"]), B("Main menu", ["home"])] });
}
function pzMatch(s, z, d, act, i, o) {
  var C = d.cards, cols = 4, done = function (k) { return z.st.indexOf(k) >= 0; }, said = "", left;
  if (act === "flip" && C[i] && !done(i)) {
    if (z.open === i) said = C[i][0] + ". This card is already open.";
    else if (z.open < 0) { z.open = i; said = C[i][0] + "."; o.sound = "page"; }
    else if (C[z.open][1] === C[i][1]) { said = (C[i][0] === C[z.open][0] ? C[i][0] + ". The same! " : C[i][0] + ". It goes with " + C[z.open][0] + "! ") + "A pair."; z.st.push(z.open, i); z.open = -1; o.sound = "find"; o.sayWait = 500; }
    else { said = C[i][0] + ". Not a pair with " + C[z.open][0] + "."; z.open = -1; z.bad++; o.sound = "page"; }
  } else if (act === "hint") {
    z.hints++; if (z.open < 0) { var a = C.findIndex(function (_c, k) { return !done(k); }); said = "Turn over card " + (a + 1) + "."; } else { var b = C.findIndex(function (c, k) { return k !== z.open && c[1] === C[z.open][1]; }); said = "It goes with card " + (b + 1) + "."; }
  }
  left = (C.length - z.st.length) / 2; if (!left) { z.over = true; z.won = true; return said; }
  if (!said) said = C.length + " cards, " + cols + " in a row. " + plural(left, "pair") + " to find."; else if (o.sound === "find") said += " " + left + " to go.";
  o.grid = { cols: cols, n: C.length }; o.focus = i !== undefined && act === "flip" ? i : 0; o.lines = [said];
  o.buttons = C.map(function (c, k) { var t = done(k) ? c[0] + ", found" : k === z.open ? c[0] + ", open" : "face down"; return { label: "Card " + (k + 1) + ", " + t, face: done(k) || k === z.open ? c[0] : String(k + 1), mark: done(k), go: ["pz", "flip", k] }; }).concat([B("Hint", ["pz", "hint"]), B("Go back", ["game", z.game])]);
  return said;
}
function pzWords(s, z, d, act, i, o) {
  var n = d.size, got = function (p) { return z.st.indexOf(p.w) >= 0; }, left = d.words.filter(function (p) { return !got(p); }), said = "", low = function (p) { return p.w.toLowerCase(); };
  if (act === "cell") {
    if (z.open < 0) { z.open = i; said = d.letters[i] + " is the first letter. Now go to the last letter, and press Enter."; o.sound = "click"; }
    else if (z.open === i) { z.open = -1; said = "Letter let go."; }
    else { var a = z.open, hit = left.filter(function (p) { return (p.from === a && p.to === i) || (p.to === a && p.from === i); })[0]; z.open = -1; if (hit) { z.st.push(hit.w); left = left.filter(function (p) { return p !== hit; }); said = "Yes! You found " + low(hit) + "."; o.sound = "find"; o.sayWait = 500; } else { z.bad++; said = "No hidden word goes from there to here."; o.sound = "wrong"; o.sayWait = 400; } }
  } else if (act === "hint") { z.hints++; var h = left[0]; said = cap(low(h)) + " starts at " + where(h.from, n) + ", and goes " + (h.to - h.from < n ? "across" : (h.to - h.from) % n ? "slanting down to the right" : "down") + "."; o.focus = h.from; }
  if (!left.length) { z.over = true; z.won = true; return said; }
  var list = "Words to find: " + left.map(low).join(", ") + ".";
  if (act === "list") said = list; else if (!said) said = "The grid has " + n + " rows and " + n + " columns. " + list; else if (o.sound === "find") said += " " + left.length + " to go.";
  o.lines = [list, said !== list ? said : ""]; o.grid = { cols: n, n: n * n }; if (o.focus === undefined) o.focus = act === "cell" ? i : act === "list" ? n * n : 0;
  var used = {}; d.words.filter(got).forEach(function (p) { p.at.forEach(function (x) { used[x] = 1; }); });
  o.buttons = d.letters.map(function (c, k) { return { label: c + ", " + where(k, n) + (k === z.open ? ", first letter" : used[k] ? ", found" : ""), face: c, mark: !!used[k] || k === z.open, go: ["pz", "cell", k] }; }).concat([B("Hear the words again", ["pz", "list"]), B("Hint", ["pz", "hint"]), B("Go back", ["game", z.game])]);
  return said;
}
// How a guess compares with the secret number: [in the right place, right but in the wrong place].
function lockScore(secret, guess) { var a = 0, b = 0; guess.forEach(function (x, i) { if (secret[i] === x) a++; else if (secret.indexOf(x) >= 0) b++; }); return [a, b]; }
function lockTell(x) { return x[0] + " in the right place, " + x[1] + " right but in the wrong place"; }
function pzLock(s, z, d, act, i, o) {
  var R = lockRules(z.level), said = "", cur = z.st.length && z.st[z.st.length - 1].length < R.n ? z.st[z.st.length - 1] : null, full = function () { return z.st.filter(function (g) { return g.length === R.n; }); };
  if (act === "num" && !(cur && cur.indexOf(i) >= 0)) {
    if (!cur) { cur = []; z.st.push(cur); } cur.push(i); o.sound = "click"; said = cur.join(", ") + ".";
    if (cur.length === R.n) {
      var sc = lockScore(d.secret, cur); said = cur.join(", ") + ": " + lockTell(sc) + "."; cur = null; o.sound = "cue_walter"; o.sayWait = 600;
      if (sc[0] === R.n) { z.over = true; z.won = true; return "The lock is open! The number is " + d.secret.join(", ") + "."; }
      if (full().length >= R.tries) { z.over = true; z.won = false; return "That was the last try. The number was " + d.secret.join(", ") + "."; }
      said += " " + plural(R.tries - full().length, "try").replace("trys", "tries") + " left.";
    }
  } else if (act === "clear") { if (cur) z.st.pop(); cur = null; said = "Cleared."; }
  else if (act === "hint") { z.hints++; said = "The number at place " + (1 + (z.hints - 1) % R.n) + " is " + d.secret[(z.hints - 1) % R.n] + "."; }
  else if (act === "tries") said = full().length ? full().map(function (g) { return g.join(", ") + ": " + lockTell(lockScore(d.secret, g)) + "."; }).join(" ") : "You have not tried any number yet.";
  if (!said) said = "Find " + R.n + " different numbers from 1 to " + R.max + ". You have " + R.tries + " tries. Type the first number.";
  o.lines = [said].concat(full().map(function (g, k) { return "Try " + (k + 1) + ". " + g.join(", ") + ": " + lockTell(lockScore(d.secret, g)) + "."; }));
  for (var k = 1; k <= R.max; k++) o.buttons.push(B(String(k), ["pz", "num", k], cur && cur.indexOf(k) >= 0 ? "already used" : ""));
  o.focus = act === "num" ? i - 1 : 0; o.buttons.push(B("Hear all my tries", ["pz", "tries"]), cur ? B("Clear this try", ["pz", "clear"]) : null, B("Hint", ["pz", "hint"]), B("Go back", ["game", z.game]));
  return said;
}
function pzAsk(s, z, d, act, i, o) {
  var q = d.qs[z.st.length], said = "";
  if (act === "pick" && typeof i === "number" && q.choices[i] !== undefined) {
    var ok = q.choices[i] === q.right; if (ok) { z.score++; said = "Right! "; o.sound = "find"; } else { z.bad++; said = "Not quite. "; o.sound = "wrong"; } o.sayWait = 500; said += q.why + " "; z.st.push(i); z.away = null; q = d.qs[z.st.length];
    if (!q) { z.over = true; z.won = z.score >= 3; return said + "You have " + z.score + " of 5 right." + (z.won ? "" : " You need 3."); }
  } else if (act === "hint") { z.hints++; var wrong = q.choices.map(function (_c, k) { return k; }).filter(function (k) { return q.choices[k] !== q.right && (z.away || []).indexOf(k) < 0; }); if (wrong.length > 1) { z.away = (z.away || []).concat([wrong[0]]); said = "It is not " + q.choices[wrong[0]] + ". "; } else said = "There are only two answers left. "; }
  var ask = "Question " + (z.st.length + 1) + " of 5. " + q.ask; if (z.game === "odd") ask += " " + q.choices.join(", ") + ".";
  o.lines = [said, ask]; o.buttons = q.choices.map(function (c, k) { return (z.away || []).indexOf(k) >= 0 ? null : B(c, ["pz", "pick", k]); }).concat([B("Hint", ["pz", "hint"]), B("Go back", ["game", z.game])]);
  return said + ask;
}

// ---- The daily quest: three small, easy jobs, new every day.
var TODAY = null;       // tests set it
function today() { if (TODAY) return TODAY; var d = new Date(), t = function (n) { return (n < 10 ? "0" : "") + n; }; return d.getFullYear() + "-" + t(d.getMonth() + 1) + "-" + t(d.getDate()); }
function dayNumber(t) { var p = t.split("-").map(Number); return Math.round(Date.UTC(p[0], p[1] - 1, p[2]) / 864e5); }
var CASE_JOBS = [["clue", 2, "Find 2 new clues in any case"], ["ask", 2, "Hear 2 new statements in any case"], ["read", 1, "Read about a famous detective you have not read yet"]];
function quest(s) {
  var t = today();
  // Harder jobs from before 0.6.2 are changed for easy ones, if nobody began them.
  var old = s.day && !s.day.easy && s.day.tasks.every(function (x) { return !x.have; });
  if (!s.day || s.day.date !== t || old) {
    var jobs = CASE_JOBS.filter(function (j) { return j[0] !== "read" || s.read.length < FAMOUS.length; });      // nothing left to read: no such job
    var r = makeRng(seedOf("sona-quest-" + t)), two = pickN(r, GAMES, 2), job = jobs[Math.floor(r() * jobs.length)];
    s.day = { date: t, easy: true, done: false, tasks: [{ kind: "play_" + two[0].id, need: 1, have: 0, text: two[0].win }, { kind: "play_" + two[1].id, need: 1, have: 0, text: two[1].win }, { kind: job[0], need: job[1], have: 0, text: job[2] }] };
  }
  return s.day;
}
function bump(s, kind) {
  var d = quest(s); d.tasks.forEach(function (t) { if (t.kind === kind && t.have < t.need) t.have++; });
  if (!d.done && d.tasks.every(function (t) { return t.have >= t.need; })) {
    var Q = s.quest; d.done = true; d.tell = true; Q.streak = Q.last && dayNumber(d.date) - dayNumber(Q.last) === 1 ? Q.streak + 1 : 1; Q.best = Math.max(Q.best, Q.streak); Q.total++; Q.last = d.date;
  }
}
function streakNow(s) { var n = s.quest.last ? dayNumber(today()) - dayNumber(s.quest.last) : 9; return n === 0 || n === 1 ? s.quest.streak : 0; }
PAGES.quest = function (s) {
  var d = quest(s), fresh = d.done && d.tell, say = d.done ? "The quest is done! You have finished " + plural(s.quest.total, "daily quest") + ", " + plural(streakNow(s), "day") + " in a row. Come back tomorrow for a new one." : "Three small jobs for today. Do them in any order."; if (d.done) d.tell = false;
  return page({ title: "Daily quest", ambience: "theme", lines: [say], sound: fresh ? "solved" : "", sayWait: fresh ? 2600 : 0, back: ["home"], picture: "notebook", buttons: d.tasks.map(function (t) {
    var to = /^play_/.test(t.kind) ? ["game", t.kind.slice(5), true] : t.kind === "daily" ? ["case", "d" + d.date] : t.kind === "read" ? ["famous"] : s.cur && !s.games[s.cur].solved ? ["place"] : ["cases"];
    return B(t.text, to, t.have >= t.need ? "done" : t.need > 1 ? t.have + " of " + t.need + " done" : "to do");
  }).concat([B("Go back", ["home"])]) });
};
function rankOf(n) { var R = [[0, "New Detective"], [1, "Junior Detective"], [5, "Detective"], [12, "Senior Detective"], [25, "Inspector"], [50, "Chief Inspector"], [100, "Master Detective"]]; return R.filter(function (x) { return n >= x[0]; }).pop()[1]; }
PAGES.progress = function (s) {
  var n = totalSolved(s), stars = Object.keys(s.solved).reduce(function (a, k) { return a + s.solved[k].stars; }, 0);
  return page({ title: "My progress", back: ["home"], picture: "notebook", lines: ["Your rank: " + rankOf(n) + ".", plural(n, "case") + " solved, with " + plural(stars, "star") + ". Your next case is level " + s.lv + ".", plural(s.won, "puzzle") + " won. " + GAMES.map(function (g) { return g.name.replace("?", "") + ": level " + gameLevel(s, g.id); }).join(". ") + ".", "You have read about " + s.read.length + " of " + FAMOUS.length + " famous detectives.", "You have finished " + s.heard.length + " of " + TALE_ORDER.length + " Sherlock Holmes stories.", plural(s.quest.total, "daily quest") + " finished. " + plural(streakNow(s), "day") + " in a row now, and " + plural(s.quest.best, "day") + " at best."], buttons: [B("Go back", ["home"])] });
};
