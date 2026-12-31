// SPDX-License-Identifier: AGPL-3.0-or-later
// Sona Detective Agency: writes a new case for every level, without end. The same level is always the same case.
// Copyright (C) 2026 Carol and Josh (jhdrummer3).
//
// The logic of every case: the thing was taken at one moment. A record covers that moment for every
// innocent person, and for the thief it does not. A trace at the scene fits the thief, and in later
// levels also one innocent person, who has a good record. So exactly one person is left.
"use strict";
function makeRng(seed) { var a = seed >>> 0; return function () { a = (a + 0x6D2B79F5) >>> 0; var t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function seedOf(text) { var h = 2166136261; for (var i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619); return h >>> 0; }
function shuffled(r, l) { l = l.slice(); for (var i = l.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)), x = l[i]; l[i] = l[j]; l[j] = x; } return l; }
function listOf(l) { return l.length < 2 ? l.join("") : l.slice(0, -1).join(", ") + " and " + l[l.length - 1]; }
var HOURS = "twelve one two three four five six seven eight nine ten eleven twelve".split(" ");
function clockWords(min) {
  var h = Math.floor(min / 60), m = min % 60, W = { 5: "five", 10: "ten", 15: "a quarter", 20: "twenty", 25: "twenty-five" };
  return m === 0 ? HOURS[h] + " o'clock" : m === 30 ? "half past " + HOURS[h] : m < 30 ? W[m] + " past " + HOURS[h] : W[60 - m] + " to " + HOURS[h + 1];
}
// How hard each level is. It rises slowly and stops at level 25: medium, never more.
var TOP_LEVEL = 25;
function caseRules(level) {
  var L = Math.min(level, TOP_LEVEL);
  return { suspects: L < 9 ? 3 : 4, places: L < 5 ? 3 : L < 17 ? 4 : 5, sums: L >= 7, liar: L >= 4, shared: L >= 12, herrings: L < 6 ? 0 : L < 20 ? 1 : 2, gap: L < 14 ? 10 : 5,
    word: L < 7 ? "easy" : L < 16 ? "a little harder" : "medium" };
}
var MAKER = {
  houses: "Rosewood Hall,Harbor Lodge,Foxglove Manor,Bramble House,Willow Court,Larkspur Hall,Ivy Lodge,Maple Grange,Swan House,Thistle Manor,Copper Beech Hall,Lantern House,Kingfisher Lodge,Primrose Court,Windmill House,Hazel Grange".split(","),
  owners: [["Mrs. Bell", "w"], ["Mrs. Hart", "w"], ["Lady Marsh", "w"], ["Miss Quill", "w"], ["Mrs. Dove", "w"], ["Mr. Stone", "m"], ["Mr. Reed", "m"], ["Lord Vale", "m"], ["Captain Frost", "m"], ["Mr. Penn", "m"]],
  women: "Amelia,Beatrice,Clara,Daisy,Edith,Flora,Grace,Hannah,Ivy,Josephine,Lucy,Nora,Pearl,Ruby,Violet,Winifred".split(","),
  men: "Arthur,Bernard,Charles,Dexter,Edmund,Felix,George,Henry,Isaac,Jasper,Leonard,Nathan,Patrick,Rupert,Victor,Walter".split(","),
  jobs: "the cook,the driver,the piano teacher,a cousin,an old friend,the painter,the bookkeeper,the neighbor,the gardener,the secretary,a nephew or niece,the baker".split(",").filter(function (j) { return !/nephew|cook|piano|painter|neighbor/.test(j); }).concat(["the tailor", "a writer", "the librarian", "a singer"]),
  items: "Silver Flute,Emerald Ring,Golden Teapot,Ruby Brooch,Pearl Necklace,Ivory Chess Queen,Crystal Swan,Old Sea Map,Silver Music Box,Golden Compass,Sapphire Crown,Painted Fan,Bronze Lion,Jade Turtle,Diamond Star,Golden Spoon,Silver Lantern,Velvet Mask,Amber Owl,Royal Stamp,Blue Vase,Golden Harp,Silver Dagger Pin,Lucky Coin".split(","),
  scenes: [
    ["Library", "Books reach up to the ceiling, and a fire crackles low.", "fire", "library"], ["Gallery", "A long room full of paintings, with a row of tall windows.", "clockroom", "gallery"],
    ["Music Room", "A grand piano stands by the window, and an old clock ticks.", "clockroom", "gallery"], ["Study", "A big desk, a leather chair, and a small fire.", "fire", "library"], ["Drawing Room", "Soft chairs stand around the fire.", "fire", "gallery"]],
  places: [
    ["Kitchen", "Copper pots hang over a warm stove.", "kitchen", "kitchen"], ["Front Hall", "A wide hall with a staircase and a ticking clock.", "clockroom", "gallery"], ["Dining Room", "A long table, with the plates still on it.", "clockroom", "gallery"],
    ["Greenhouse", "Rain runs down the glass, and everything smells of leaves.", "shed", "garden"], ["Workshop", "Tools hang in neat rows, and rain drums on the roof.", "shed", "shed"], ["Boat House", "Water laps under the floor, and rain drums on the roof.", "shed", "shed"],
    ["Sewing Room", "Baskets of cloth stand around a small stove.", "kitchen", "library"], ["Game Room", "A round table, some comfortable chairs, and a fire.", "fire", "library"]],
  intros: ["The rain is pouring down when your telephone rings.", "It is a wild and rainy night, and you are just putting on your slippers when the telephone rings.", "Rain taps on your office window. Then somebody knocks at the door with a message.", "Your supper is getting cold, because a wet and worried messenger is at your door."],
  // How the thief got to it.
  means: [
    { box: "glass case", locked: "I locked the glass case", thing: "lock", clue: "Unmarked lock", text: "The glass case is open. There is not one scratch on the lock. It was opened with a key that fits.", thing2: "The candle box", clue2: "Wax with a key shape", text2: "Under the candles lies a flat piece of wax. The shape of a key is pressed into it. It is exactly the shape of the key to the glass case.",
      answer: "With a copy of the key", name: "The thief had a copied key", why: "The lock was opened with a key, and somebody pressed that key into wax to make a copy.", did: "I made a copy of the key" },
    { box: "small safe", locked: "I shut the small safe", thing: "safe", clue: "Open safe", text: "The safe has a number lock. It is open, and nothing is broken. Somebody knew the secret number.", thing2: "The waste basket", clue2: "Paper with a number", text2: "At the bottom is a scrap of paper with a number on it, copied in pencil. You try it, and it is the secret number of the safe.",
      answer: "With the secret number", name: "The thief knew the secret number", why: "Nothing was broken, and somebody copied the secret number onto a scrap of paper.", did: "I found the secret number and copied it" },
    { box: "wooden cabinet", locked: "I locked the wooden cabinet", thing: "cabinet", clue: "Missing screws", text: "The cabinet is still locked, but its door hangs loose. The screws of the hinges lie on the floor.", thing2: "The tool box", clue2: "Dusty screwdriver", text2: "One screwdriver has fresh brass dust on its tip. It fits the screws of the cabinet exactly.",
      answer: "By taking the door off its hinges", name: "The thief took off the hinges", why: "The lock was never opened. The screws were taken out, and the screwdriver still has brass dust on it.", did: "I took the door off its hinges" },
    { box: "display table", locked: "I locked the only door of the room", thing: "window", clue: "Window left open", text: "The door was locked, but one window is not shut. The sill outside has two fresh scratches, side by side.", thing2: "The ladder", clue2: "Wet ladder", text2: "The ladder is dripping wet, so it was outside tonight. The tops of its two legs have paint on them, the same color as the window sill.",
      answer: "Through the window, with a ladder", name: "The thief came through the window", why: "The door stayed locked. The two scratches on the sill come from the ladder, which was out in the rain tonight.", did: "I climbed in through the window with the ladder" },
    { box: "display table", locked: "I locked the only door of the room", thing: "wall", clue: "Moving bookcase", text: "The door was locked. But cold air blows from behind a bookcase, and the dust on the floor in front of it is swept in a half circle.", thing2: "The old house plan", clue2: "Old house plan", text2: "A framed plan of the house hangs on the wall. It shows a narrow passage that ends behind the bookcase in the SCENE.",
      answer: "Through a hidden passage", name: "The thief used a hidden passage", why: "The swept dust shows that the bookcase swings open, and the old plan shows the passage behind it.", did: "I came through the old hidden passage" }
  ],
  things: { lock: "The glass case", safe: "The small safe", cabinet: "The wooden cabinet", window: "The windows", wall: "The bookcase" },
  records: [
    { thing: "The telephone", clue: "Telephone record", doing: "talking on the telephone", text: function (n, a, b) { return "You ask the operator, and she reads from her record. " + n + " made one long call on this telephone, beginning at " + a + " and ending at " + b + "."; } },
    { thing: "The chess table", clue: "Chess notes", doing: "playing chess with a neighbor", text: function (n, a, b) { return "The neighbor wrote down every move of the game, with the times. " + n + " was at the board all through the game, beginning at " + a + " and ending at " + b + "."; } },
    { thing: "The cook's notebook", clue: "Cook's notes", doing: "helping the cook to make jam", text: function (n, a, b) { return "The cook has written this: " + n + " stirred the jam for me and did not leave the pot once, beginning at " + a + " and ending at " + b + "."; } },
    { thing: "The music stand", clue: "Music lesson record", doing: "having a singing lesson", text: function (n, a, b) { return "The singing teacher keeps a record of every lesson. " + n + " had a lesson here, beginning at " + a + " and ending at " + b + "."; } },
    { thing: "The easel", clue: "Painter's sketch", doing: "sitting for a painter", text: function (n, a, b) { return "A painter drew " + n + " here, beginning at " + a + " and ending at " + b + ". A note on the back says that " + n + " never got up."; } },
    { thing: "The score board", clue: "Card game scores", doing: "playing cards with a friend", text: function (n, a, b) { return "The friend kept the score of the card game, with the times. " + n + " played the whole game, beginning at " + a + " and ending at " + b + "."; } }
  ],
  traces: [
    { values: ["blue", "red", "green", "gray", "yellow"], thing: "The edge of the", clue: "Wool thread", text: function (v, box) { return "A thread of " + v + " wool is caught on the edge of the " + box + "."; }, thing2: "The coat hooks", clue2: "Wool coats", text2: "Everybody's wool coat hangs here.", each: function (n, v) { return n + "'s coat is " + v + "."; }, did: "thread" },
    { values: ["star", "diamond", "circle", "wave", "cross"], thing: "The floor by the", clue: "Shoe print", text: function (v, box) { return "There is one clear shoe print beside the " + box + ". The heel has a " + v + " on it."; }, thing2: "The shoe rack", clue2: "Shoes on the rack", text2: "Everybody's shoes stand here to dry.", each: function (n, v) { return n + "'s heels have a " + v + " on them."; }, did: "shoe print" },
    { values: ["lavender", "lemon", "rose", "peppermint", "honey"], thing: "The cloth by the", clue: "Cloth with a scent", text: function (v, box) { return "The thief wiped the " + box + " with a cloth, and dropped it. It smells strongly of " + v + "."; }, thing2: "The soap shelf", clue2: "Soaps with names", text2: "Everybody has a piece of soap here, with a name on it.", each: function (n, v) { return n + "'s soap smells of " + v + "."; }, did: "scent" },
    { values: ["purple", "brown", "green", "red", "black"], thing: "The top of the", clue: "Ink smudge", text: function (v, box) { return "There is a fresh smudge of " + v + " ink on the " + box + "."; }, thing2: "The visitors' book", clue2: "Visitors' book", text2: "Everybody signed the book tonight, each with their own pen.", each: function (n, v) { return n + " wrote in " + v + " ink."; }, did: "ink smudge" }
  ],
  motives: [
    { says: function (n) { return n + " asked me for a loan last month, to pay a debt. I said no."; }, own: "Yes, I have a debt, and I am not proud of it. But that is my own business.", answer: "To pay a debt", did: "I had a debt to pay, and I did not know what else to do." },
    { says: function (n, i) { return n + " says that the " + i + " belonged to their family long ago."; }, own: "It did belong to my family once. My grandmother told me about it many times.", answer: "To bring back a family treasure", did: "It belonged to my family once, and I wanted it to come home." },
    { says: function (n) { return n + " wanted a better job from me. I gave that job to somebody else."; }, own: "I would have been good at that job. I was upset, of course I was.", answer: "Hurt feelings about a job", did: "I was so hurt when somebody else got the job." },
    { says: function (n, i) { return n + " collects such things, and offered twice to buy the " + i + "."; }, own: "I have a fine collection, and I made a fair offer. There is no harm in asking.", answer: "To add it to a collection", did: "My collection was missing just that one thing." },
    { says: function (n, i) { return "I was going to sell the " + i + ". " + n + " begged me not to."; }, own: "It is too beautiful to be sold to a stranger. I still think so.", answer: "To stop it from being sold", did: "I could not bear to see it sold to a stranger." }
  ],
  herrings: [["The umbrella stand", "Broken umbrella", "One umbrella is broken. It has been broken for weeks, by the look of the dust on it."], ["The bread basket", "Half a sandwich", "Somebody left half a cheese sandwich. It is not very old, and it is not very interesting."], ["The calendar", "Old calendar", "The calendar still shows last month. Nobody has turned the page."], ["The bird cage", "Quiet parrot", "A green parrot looks at you, and says: Good evening. It says nothing else."], ["The flower pot", "Lost button", "A button lies in the soil. It is rusty, so it has been there for a long time."]],
  hiding: ["inside the piano", "under a loose floor board", "in a flour jar", "behind a row of old books", "inside a boot", "in a basket of wool"]
};
function makeCase(id, level) {
  var r = makeRng(seedOf("sona-case-" + id)), M = MAKER, R = caseRules(level), pick = function (l) { return l[Math.floor(r() * l.length)]; }, upto = function (n) { return Math.floor(r() * n); };
  var own = pick(M.owners), item = pick(M.items), house = pick(M.houses), means = pick(M.means), trace = pick(M.traces);
  // People: names that begin with different letters, and a different voice for each.
  var voices = { w: shuffled(r, ["w1", "w2", "w3", "w4"]), m: shuffled(r, ["m1", "m2", "m3", "m4"]) }, names = { w: shuffled(r, M.women), m: shuffled(r, M.men) }, letters = [own[0].split(" ")[1][0]];
  var kinds = shuffled(r, R.suspects === 3 ? pick([["w", "w", "m"], ["w", "m", "m"]]) : ["w", "w", "m", "m"]), jobs = shuffled(r, M.jobs), motives = shuffled(r, M.motives), records = shuffled(r, M.records);
  var ownerVoice = voices[own[1]].pop();
  var S = kinds.map(function (k, i) {
    var n = names[k].filter(function (x) { return letters.indexOf(x[0]) < 0; })[0]; letters.push(n[0]);
    return { id: "p" + i, name: n, who: voices[k].pop(), job: jobs[i], motive: motives[i], rec: records[i] };
  });
  var thief = upto(S.length), others = shuffled(r, S.map(function (_x, i) { return i; }).filter(function (i) { return i !== thief; })), liar = R.liar ? others[0] : -1, twin = R.shared ? others[others.length - 1] : -1;
  var scene = pick(M.scenes), rooms = shuffled(r, M.places).slice(0, R.places - 1); S.forEach(function (p, i) { p.room = rooms[i % rooms.length]; });
  // Times.
  var from = (7 + upto(3)) * 60, to = from + 60, kind = R.sums ? pick(["clock", "candle", "news", "train"]) : pick(["clock", "clock", "news"]), T = kind === "candle" ? from + 10 * (2 + upto(3)) : from + 20 + 5 * upto(5), w = clockWords;
  S.forEach(function (p, i) {
    if (i !== thief) { p.a = from + 5 * upto((T - from - R.gap) / 5 + 1); p.b = to - 5 * upto((to - T - R.gap) / 5 + 1); }
    else if (r() < 0.5) { p.a = from; p.b = T - R.gap; } else { p.a = T + R.gap; p.b = to; }
  });
  var vals = shuffled(r, trace.values); S.forEach(function (p, i) { p.val = i === thief || i === twin ? vals[0] : vals[i + 1] || vals[1]; });
  var c = { id: id, level: level, owner: "own", title: (id[0] === "d" ? "Case of the day" : "Level " + level) + ": The " + item, start: "a", places: {}, things: {}, clues: {}, people: {}, statements: {}, questions: [], timeline: [],
    about: "The " + item + " is missing from " + house + ". " + S.length + " suspects, " + R.places + " places. This level is " + R.word + ".",
    truth: { T: T, thief: S[thief].id, fits: S.filter(function (p) { return p.val === vals[0]; }).map(function (p) { return p.id; }), cover: S.filter(function (p) { return p.a <= T && T <= p.b; }).map(function (p) { return p.id; }) } };
  c.intro = pick(M.intros) + " " + own[0] + " of " + house + " needs your help. The " + item + " is gone! It was in the " + scene[0] + ". Nobody could come in from outside, so the thief is still in the house. There are " + (S.length === 3 ? "three" : "four") + " suspects. " + S.map(function (p) { return p.name + " is " + p.job + "."; }).join(" ") + " You hurry there, and " + own[0] + " takes you to the " + scene[0] + ".";
  // Places, and what is in them.
  function room(id, p) { c.places[id] = { name: p[0], text: p[1], ambience: p[2], picture: p[3], things: [], people: [] }; }
  room("a", scene); rooms.forEach(function (p, i) { room("r" + i, p); });
  function put(where, id, thing, name, text) { c.places[where].things.push(id); c.things[id] = { name: thing, finds: [{ clue: id }], sound: thing === "The telephone" ? "phone" : undefined }; c.clues[id] = { name: name, place: where, text: text }; }
  var at = 0, next = function () { return "r" + (at++ % rooms.length); }, tw = w(T);
  put("a", "k_how", M.things[means.thing], means.clue, means.text);
  put("a", "k_trace", trace.thing + " " + means.box, trace.clue, trace.text(vals[0], means.box));
  S.forEach(function (p, i) { put("r" + (i % rooms.length), "k_" + p.id, p.rec.thing, p.rec.clue, p.rec.text(p.name, w(p.a), w(p.b))); });
  at = S.length; put(next(), "k_how2", means.thing2, means.clue2, means.text2.replace("SCENE", scene[0]));
  put(next(), "k_list", trace.thing2, trace.clue2, trace.text2 + " " + S.map(function (p) { return trace.each(p.name, p.val); }).join(" "));
  // The time of the theft.
  var tp, timeName, ownTime, timeProof, timeWhy, near = "beside the " + means.box;
  if (kind === "clock") { put("a", "k_time", "The small clock", "Broken clock", "A small clock lies on the floor " + near + ". It is broken, and its hands stopped at " + tw + "."); timeName = "The small clock"; ownTime = "That clock kept perfect time. It was ticking on its shelf when I left the room at " + w(from) + "."; timeProof = [["k_time"], ["o_time"]]; timeWhy = "The clock was ticking when the room was locked. The thief knocked it down, and it stopped at that moment."; }
  else if (kind === "candle") { var inch = (T - from) / 10; put("a", "k_time", "The candle", "Fallen candle", "A candle " + near + " was knocked over, and it went out. It has burned down by " + ["", "", "two", "three", "four"][inch] + " inches. The box says that these candles burn one inch every ten minutes."); timeName = "The candle"; ownTime = "It was a new candle. I lit it at " + w(from) + ", just before I left the room."; timeProof = [["k_time"], ["o_time"]]; timeWhy = "The candle was lit at " + w(from) + " and burned for " + ["", "", "twenty", "thirty", "forty"][inch] + " minutes, ten minutes for every inch. Then the thief knocked it over."; }
  else if (kind === "news") { put(next(), "k_time", "The radio", "Radio program", "The radio program for tonight lies beside the radio. The evening news began at " + tw + "."); timeName = "Any strange noises"; ownTime = "I heard something fall in the " + scene[0] + ". My radio was on upstairs, and the evening news was just beginning."; timeProof = [["k_time"], ["o_time"]]; timeWhy = "The noise came just as the evening news began, and the radio program tells you when that was."; }
  else { put(next(), "k_time", "The train timetable", "Train timetable", "A timetable is pinned to the wall. Only one train went past the house tonight, at " + tw + "."); timeName = "Any strange noises"; ownTime = "I heard something fall in the " + scene[0] + ", just as the train went past the house."; timeProof = [["k_time"], ["o_time"]]; timeWhy = "The noise came just as the train went past, and the timetable tells you when that was."; }
  shuffled(r, M.herrings).slice(0, R.herrings).forEach(function (h, i) { put(next(), "k_h" + i, h[0], h[1], h[2]); });
  // The owner.
  c.people.own = { name: own[0], who: ownerVoice, about: own[0] + ", who owns the house. " + own[0] + " is not a suspect: the doctor was there from " + w(from) + " until " + w(to) + ".", topics: [{ id: "o_night", name: "What happened tonight" }, { id: "o_time", name: timeName }].concat(S.map(function (p) { return { id: "o_" + p.id, name: "About " + p.name }; })) };
  c.places.a.people.push("own");
  c.statements.o_night = "At " + w(from) + " the " + item + " was safe in the " + scene[0] + ". " + means.locked + ", and I went upstairs, because the doctor had come to see me. At " + w(to) + " I came back, and the " + item + " was gone.";
  c.statements.o_time = ownTime;
  // The suspects.
  S.forEach(function (p, i) {
    c.statements["o_" + p.id] = p.motive.says(p.name, item);
    var all = "I was in the " + p.room[0] + " from " + w(from) + " until " + w(to) + ", " + p.rec.doing + ".";
    var topics = [{ id: "s_" + p.id, name: "Where " + p.name + " was tonight" }];
    if (i === liar) { c.statements["s_" + p.id] = "I was in bed all evening, fast asleep. I did not hear a thing."; topics.push({ id: "t_" + p.id, name: p.rec.clue, needs: ["k_" + p.id], replaces: "s_" + p.id }); c.statements["t_" + p.id] = "All right, I was not in bed. " + all + " It was a secret, because I am planning a surprise for " + own[0] + "."; }
    else c.statements["s_" + p.id] = all;
    topics.push({ id: "m_" + p.id, name: "What " + own[0] + " said", needs: ["o_" + p.id] }); c.statements["m_" + p.id] = p.motive.own;
    c.people[p.id] = { name: p.name, who: p.who, suspect: true, about: p.name + ", " + p.job + ".", topics: topics }; c.places["r" + (i % rooms.length)].people.push(p.id);
  });
  // The questions to think over. Every suspect gets the same question, so the list gives nothing away.
  function ask(id, text, right, wrong, proof, name, why, after) { var a = shuffled(r, [right].concat(wrong)); c.questions.push({ id: id, ask: text, answers: a, right: a.indexOf(right), proof: proof, name: name, text: why, opens: "", after: after }); }
  var ways = []; M.means.forEach(function (m) { if (m !== means && ways.indexOf(m.answer) < 0) ways.push(m.answer); }); ways = shuffled(r, ways).slice(0, 2);
  ask("q_how", "How did the thief get to the " + item + "?", means.answer, ways, [["k_how"], ["k_how2"]], means.name, means.why);
  var times = shuffled(r, [from + 10, from + 15, from + 20, from + 25, from + 30, from + 35, from + 40, from + 45, from + 50].filter(function (t) { return Math.abs(t - T) >= 10; })).slice(0, 2);
  ask("q_time", "When was it stolen?", "At " + tw, times.map(function (t) { return "At " + w(t); }), timeProof, "The theft was at " + tw, timeWhy + " So the theft was at " + tw + ". Now check where each person was at that time.");
  S.forEach(function (p, i) {
    var ok = i !== thief, yes = "In the " + p.room[0] + ". The record proves it", no = "Nobody can say. The record does not cover that time", span = "The record begins at " + w(p.a) + " and ends at " + w(p.b) + ", ";
    ask("q_" + p.id, "Where was " + p.name + " at the time of the theft?", ok ? yes : no, [ok ? no : yes, "Upstairs, with the doctor"], [["k_" + p.id], [i === liar ? "t_" + p.id : "s_" + p.id]], ok ? p.name + " is innocent" : p.name + " has no proof for the time of the theft",
      ok ? span + "and the theft was at " + tw + ". " + p.name + " is innocent." : p.name + " told you about the whole hour. But " + span.toLowerCase() + "and the theft was at " + tw + ". That part of the story has no proof at all.", ["q_time"]);
  });
  var fit = S.filter(function (p) { return p.val === vals[0]; }).map(function (p) { return p.name; }), say = function (l) { return l.length === 1 ? "Only " + l[0] : listOf(l); }, wrong = [], tries = 0;
  while (wrong.length < 2 && tries++ < 200) { var set = shuffled(r, S.map(function (p) { return p.name; })).slice(0, fit.length).sort(); if (set.join() !== fit.slice().sort().join() && wrong.indexOf(say(set)) < 0) wrong.push(say(set)); }
  ask("q_trace", "Who fits the clue called " + trace.clue + "?", say(fit), wrong, [["k_trace"], ["k_list"]], say(fit) + (fit.length === 1 ? " fits" : " fit") + " the " + trace.clue.toLowerCase(), say(fit) + (fit.length === 1 ? " fits" : " fit") + " the " + trace.clue.toLowerCase() + "." + (fit.length > 1 ? " That is two people, so you must also know who has no proof for the time of the theft." : " But is it enough? Check the time of the theft too."));
  // The timeline, in order.
  var tl = [[from, "The " + item + " is safe.", ["o_night"]], [to, "The " + item + " is gone.", ["o_night"]], [T, "The " + item + " is stolen.", ["q_time"]]];
  S.forEach(function (p) { tl.push([p.a, "The record for " + p.name + " begins, in the " + p.room[0] + ".", ["k_" + p.id]], [p.b, "The record for " + p.name + " ends.", ["k_" + p.id]]); });
  c.timeline = tl.sort(function (a, b) { return a[0] - b[0]; }).map(function (e) { var t = w(e[0]); return { at: t[0].toUpperCase() + t.slice(1), text: e[1], needs: e[2] }; });
  // Naming the culprit.
  var X = S[thief], hows = shuffled(r, [means.answer].concat(ways)), whys = shuffled(r, S.map(function (p) { return p.motive.answer; }));
  c.accuse = { who: X.id, how: { ask: "How was it done?", answers: hows, right: hows.indexOf(means.answer) }, why: { ask: "Why was it done?", answers: whys, right: whys.indexOf(X.motive.answer) },
    proof: [{ ask: "Which piece shows how the thief got to it?", ok: ["k_how", "k_how2"], part: "how it was done" }, { ask: "Which piece shows that NAME has no proof for the time of the theft?", ok: ["k_" + X.id], part: "the time of the theft" }, { ask: "Which piece from the scene of the theft points to NAME?", ok: ["k_trace", "k_list"], part: "the trace at the scene" }],
    innocent: {}, confession: X.name + " looks at the floor. Yes, " + X.name + " says. It was me.",
    confessionWords: means.did + ", and I took it at " + tw + ". I told you that I was in the " + X.room[0] + " the whole time, but that was not true. " + X.motive.did + " I am sorry.",
    ending: "The " + item + " is found safe, " + pick(M.hiding) + ". " + own[0] + " thanks you warmly, and " + X.name + " promises to put things right. Another case closed!" };
  S.forEach(function (p, i) { if (i !== thief) c.accuse.innocent[p.id] = { text: own[0] + " does not believe it. The clue called " + p.rec.clue + " covers the time of the theft, and it says that " + p.name + " was in the " + p.room[0] + ". How could it be " + p.name + "?", needs: ["k_" + p.id, "q_time"] }; });
  return c;
}
// g7 is level 7. d2026-12-31 is the case of that day.
var MADE = {}, MADE_LIST = [];
function madeCase(id) {
  if (MADE[id]) return MADE[id];
  var m = /^g([1-9]\d{0,8})$/.exec(id), d = /^d\d{4}-\d\d-\d\d$/.test(id); if (!m && !d) return undefined;
  MADE[id] = makeCase(id, m ? parseInt(m[1], 10) : 10); MADE_LIST.push(id); if (MADE_LIST.length > 30) delete MADE[MADE_LIST.shift()];
  return MADE[id];
}
