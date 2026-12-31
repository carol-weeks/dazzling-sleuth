// SPDX-License-Identifier: AGPL-3.0-or-later
// Dazzling Sleuth: the cases of Sherlock Holmes, by Arthur Conan Doyle, word for word. The stories are in
// holmes/*.txt (public domain; made by tools/make_holmes.py). This file is the shelf: what each case is about, without
// the ending, and the pages. Copyright (C) 2026 Carol and Josh (jhdrummer3).
"use strict";
var HOLMES = { load: null };                 // the program sets load(id): the text of a story
var SHELVES = [
  ["The four novels", "long stories with chapters", [
    ["scarlet", "A Study in Scarlet", 1887, "Watson meets Holmes, and they share rooms in Baker Street. Then a man is found dead in an empty house, with a word written on the wall."],
    ["four", "The Sign of the Four", 1890, "Every year, somebody sends Mary Morstan a beautiful pearl. Now the sender wants to meet her."],
    ["hound", "The Hound of the Baskervilles", 1902, "People say that a terrible hound hunts the Baskerville family. Sir Charles is dead, and near him are the footprints of a huge dog."],
    ["valley", "The Valley of Fear", 1915, "A message in secret code warns of danger, but it comes too late. There has been a murder in a house with a moat around it."]]],
  ["The Adventures of Sherlock Holmes", "from 1892", [
    ["scandal", "A Scandal in Bohemia", 1891, "A king needs a photograph back from Irene Adler, who is as clever as Holmes."],
    ["redheaded", "The Red-Headed League", 1891, "A man with fiery red hair is paid well for copying an encyclopedia. Then the job disappears overnight."],
    ["identity", "A Case of Identity", 1891, "On the morning of her wedding, Miss Sutherland's husband-to-be steps into a cab, and vanishes."],
    ["boscombe", "The Boscombe Valley Mystery", 1891, "A man is killed beside a lake, and everybody thinks that his son did it."],
    ["orange", "The Five Orange Pips", 1891, "An envelope arrives with nothing inside but five dried orange seeds. To this family, it means death."],
    ["twisted", "The Man with the Twisted Lip", 1891, "A wife sees her husband at the upstairs window of a bad house. A moment later, he is gone."],
    ["carbuncle", "The Blue Carbuncle", 1892, "At Christmas, a stolen jewel turns up inside a goose."],
    ["speckled", "The Speckled Band", 1892, "A young woman hears a low whistle in the night. Her sister heard it too, just before she died in a locked room."],
    ["engineer", "The Engineer's Thumb", 1892, "An engineer is offered far too much money for one secret job at night. He comes back without his thumb."],
    ["bachelor", "The Noble Bachelor", 1892, "A lord marries a rich American. She walks out of the wedding breakfast and is not seen again."],
    ["beryl", "The Beryl Coronet", 1892, "A banker takes a priceless crown home for safety. In the night he finds his son holding it, bent and broken."],
    ["copper", "The Copper Beeches", 1892, "A governess is offered a very good job, but she must cut off her hair and wear a certain blue dress."]]],
  ["The Memoirs of Sherlock Holmes", "from 1893", [
    ["silver", "Silver Blaze", 1892, "A famous racehorse is missing, and his trainer is dead. The dog did nothing in the night. That is the clue."],
    ["cardboard", "The Cardboard Box", 1893, "A quiet lady gets a box in the mail. In it, packed in salt, are two human ears."],
    ["yellow", "The Yellow Face", 1893, "A strange yellow face looks out of the cottage window, and a man's wife will not say why she goes there."],
    ["clerk", "The Stockbroker's Clerk", 1893, "A clerk is offered a wonderful new job, but the office is dusty and empty, and something about the boss is odd."],
    ["gloria", "The Gloria Scott", 1893, "The first case that Holmes ever had. An old man reads a silly note about birds, and falls down in terror."],
    ["musgrave", "The Musgrave Ritual", 1893, "A butler and a maid vanish from an old house. The answer is hidden in a strange family rhyme."],
    ["reigate", "The Reigate Squires", 1893, "Holmes is supposed to rest in the country. Then there is a murder, and a torn scrap of paper."],
    ["crooked", "The Crooked Man", 1893, "A colonel is found dead in a locked room beside his wife, and some strange animal has been there."],
    ["resident", "The Resident Patient", 1893, "A rich man pays for a doctor's office and lives upstairs. What is he so afraid of?"],
    ["greek", "The Greek Interpreter", 1893, "Meet Mycroft, the clever brother of Holmes. A translator is taken by night to talk with a prisoner."],
    ["naval", "The Naval Treaty", 1893, "A secret paper is left on a desk for a few minutes, and it is stolen."],
    ["final", "The Final Problem", 1893, "Holmes meets his greatest enemy, Professor Moriarty."]]],
  ["The Return of Sherlock Holmes", "from 1905", [
    ["empty", "The Empty House", 1903, "Three years after The Final Problem, a young lord is shot in a locked room, and Watson gets the surprise of his life."],
    ["norwood", "The Norwood Builder", 1903, "A young lawyer is accused of killing a builder who had just left him all his money."],
    ["dancing", "The Dancing Men", 1903, "Somebody draws little dancing stick figures around a country house, and they frighten the lady who lives there."],
    ["cyclist", "The Solitary Cyclist", 1903, "Each time Miss Smith rides her bicycle down a lonely road, a man on a bicycle follows her."],
    ["priory", "The Priory School", 1904, "The young son of a duke disappears from his school at night, and so does a teacher."],
    ["peter", "Black Peter", 1904, "A cruel old sea captain is found killed with a harpoon."],
    ["milverton", "Charles Augustus Milverton", 1904, "Holmes and Watson break into the house of the worst blackmailer in London."],
    ["napoleons", "The Six Napoleons", 1904, "Somebody is stealing cheap statues of Napoleon, and smashing them."],
    ["students", "The Three Students", 1904, "One of three students has secretly looked at the exam. Which one?"],
    ["pincenez", "The Golden Pince-Nez", 1904, "A professor's helper is killed. In his hand is a pair of golden glasses."],
    ["threequarter", "The Missing Three-Quarter", 1904, "The best player of the team disappears the night before the big match."],
    ["abbey", "The Abbey Grange", 1904, "A lord is killed, and his wife says that it was burglars. But why are there three wine glasses?"],
    ["stain", "The Second Stain", 1904, "A letter that could start a war is missing, and a stain on a rug does not match the floor below."]]],
  ["His Last Bow", "from 1917", [
    ["wisteria", "Wisteria Lodge", 1908, "A man wakes up in a friend's house. The friend, the servants, and everybody else have vanished."],
    ["bruce", "The Bruce-Partington Plans", 1908, "A clerk is found dead beside the railway, with secret plans for a submarine in his pocket. Some of the pages are missing."],
    ["devil", "The Devil's Foot", 1910, "In Cornwall, a family is found at the card table. The sister is dead, and the two brothers have lost their minds."],
    ["circle", "The Red Circle", 1911, "A lodger never leaves the room, and never shows his face. He asks for things on scraps of paper."],
    ["carfax", "The Disappearance of Lady Frances Carfax", 1911, "A rich lady who travels alone stops writing letters. Watson goes to look for her."],
    ["dying", "The Dying Detective", 1913, "Holmes is very ill, and he will not let Watson come near him."],
    ["lastbow", "His Last Bow", 1917, "It is August 1914, and a war is about to begin. A German spy is packing his papers."]]],
  ["The Case-Book of Sherlock Holmes", "from 1927", [
    ["client", "The Illustrious Client", 1924, "A young lady is in love with a handsome and very dangerous man, and will not listen to anybody."],
    ["blanched", "The Blanched Soldier", 1926, "Holmes tells this one himself. A soldier's friend has vanished, and his family is hiding something."],
    ["mazarin", "The Mazarin Stone", 1921, "A great yellow diamond has been stolen, and Holmes sets a trap in his own rooms."],
    ["gables", "The Three Gables", 1926, "An old lady is offered a high price for her house, but only if she leaves everything in it."],
    ["vampire", "The Sussex Vampire", 1924, "A father believes that his wife is a vampire, because he saw her with blood on her lips, bending over the baby."],
    ["garridebs", "The Three Garridebs", 1924, "A fortune is waiting, if only three men with the very rare name Garrideb can be found."],
    ["thor", "Thor Bridge", 1922, "A rich man's wife is shot on a bridge, and the gun is in the closet of the governess."],
    ["creeping", "The Creeping Man", 1923, "An old professor begins to behave very strangely, and his own dog attacks him."],
    ["lion", "The Lion's Mane", 1926, "Holmes has retired by the sea. A man staggers up from the beach and dies, with strange red lines on his back."],
    ["veiled", "The Veiled Lodger", 1927, "A woman who always hides her face wants to tell the truth about a night at the circus."],
    ["shoscombe", "Shoscombe Old Place", 1927, "A man with great debts, a racehorse, a dog that is given away, and a dark crypt at night."],
    ["colourman", "The Retired Colourman", 1926, "An old man says that his wife has run away with his money. So why is he painting his house?"]]]
];
var TALES = {}, TALE_ORDER = [];
SHELVES.forEach(function (S, i) { S[2].forEach(function (t) { TALES[t[0]] = { id: t[0], title: t[1], year: t[2], about: t[3], shelf: i }; TALE_ORDER.push(t[0]); }); });
// The text, cut into pages of a minute or two. A page ends with a paragraph, and a chapter begins a new page.
// The place that is saved is the number of a paragraph, so other page lengths later do not lose it.
var PAGE_LENGTH = 1500, taleText = { id: null };
function tale(id) {
  if (taleText.id === id) return taleText;
  var P = HOLMES.load(id).trim().split("\n"), pages = [], chapters = [], size = 0;
  P.forEach(function (p, i) {
    var head = p.slice(0, 2) === "# ";
    if (head) { P[i] = p.slice(2); chapters.push({ name: P[i], page: pages.length }); }
    if (head || !pages.length || size + p.length > PAGE_LENGTH && size > 300) { pages.push([i, i + 1]); size = 0; } else pages[pages.length - 1][1] = i + 1;
    size += p.length;
  });
  taleText = { id: id, P: P, pages: pages, chapters: chapters }; return taleText;
}
function pageOf(id, par) { var g = tale(id).pages, n = 0; for (var i = 0; i < g.length; i++) if (g[i][0] <= par) n = i; return n; }
function chapterOf(T, n) { return T.chapters.filter(function (c) { return c.page <= n; }).pop(); }
// About how long the voice needs, at its normal speed.
var LETTERS_A_MINUTE = 1000;
function howLong(T) {
  var m = T.P.reduce(function (n, p) { return n + p.length; }, 0) / LETTERS_A_MINUTE;
  return m > 100 ? "about " + Math.round(m / 60) + " hours" : "about " + Math.round(m / 5) * 5 + " minutes";
}
function taleMark(s, id) { return s.heard.indexOf(id) >= 0 ? "finished" : id in s.marks ? "started" : ""; }
function goOn(s) { return s.tale && TALES[s.tale] && s.tale in s.marks ? B("Go on with " + TALES[s.tale].title, ["story", s.tale, -1], "where you stopped") : null; }
PAGES.tales = function (s) {
  return page({ title: "The Sherlock Holmes stories", ambience: "theme", picture: "office", back: ["famous"],
    lines: ["All 60 cases of Sherlock Holmes, just as Arthur Conan Doyle wrote them: 56 short stories and 4 novels." + (s.heard.length ? " You have finished " + s.heard.length + "." : ""), full() || !s.heard.length ? "They are more than ninety years old. Some words and ideas about people are unkind by today's standards, and there are murders, and drug use. The voice turns the pages by itself. Press P to pause, and P again to go on. Your place in every story is saved." : ""],
    buttons: [goOn(s)].concat(SHELVES.map(function (S, i) { return B(S[0], ["shelf", i], plural(S[2].length, "case") + ", " + S[1]); }), [B("Go back", ["famous"])]) });
};
PAGES.shelf = function (s, i) {
  var S = SHELVES[i];
  return page({ title: S[0], picture: "office", back: ["tales"], lines: [], buttons: S[2].map(function (t) { var m = taleMark(s, t[0]); return B(t[1], ["tale", t[0]], t[2] + (m ? ", " + m : "")); }).concat([B("Go back", ["tales"])]) });
};
PAGES.tale = function (s, id) {
  var t = TALES[id], T = tale(id), at = id in s.marks ? pageOf(id, s.marks[id]) : -1, next = TALE_ORDER[TALE_ORDER.indexOf(id) + 1], done = s.heard.indexOf(id) >= 0;
  return page({ title: t.title, picture: "notebook", back: ["shelf", t.shelf],
    lines: [t.about, "By Arthur Conan Doyle, " + t.year + ". " + plural(T.pages.length, "page") + ", " + howLong(T) + " to hear." + (done ? " You have finished it." : "")],
    buttons: [at > 0 ? B("Go on from page " + (at + 1), ["story", id, at]) : null, B(at > 0 ? "Start from the beginning" : "Start the story", ["story", id, 0]), T.chapters.length ? B("Choose a chapter", ["chapters", id], String(T.chapters.length)) : null, done && next ? B("Next case: " + TALES[next].title, ["tale", next]) : null, B("Go back", ["shelf", t.shelf])] });
};
PAGES.chapters = function (s, id) {
  var T = tale(id), now = id in s.marks ? chapterOf(T, pageOf(id, s.marks[id])) : null;
  return page({ title: TALES[id].title + ": chapters", picture: "notebook", back: ["tale", id], lines: [], focus: now ? T.chapters.indexOf(now) : 0,
    buttons: T.chapters.map(function (c) { return B(c.name, ["story", id, c.page], c === now ? "you are here" : ""); }).concat([B("Go back", ["tale", id])]) });
};
// One page of a story. n -1: where you stopped. flow: the page was turned by the voice, so only the story is read.
PAGES.story = function (s, id, n, flow) {
  var T = tale(id), last = T.pages.length - 1; if (n < 0) n = id in s.marks ? pageOf(id, s.marks[id]) : 0; n = Math.min(n, last);
  var g = T.pages[n], text = T.P.slice(g[0], g[1]), next = n < last ? ["story", id, n + 1] : ["storyend", id], c = chapterOf(T, n);
  s.marks[id] = g[0]; s.tale = id;
  return page({ title: TALES[id].title, place: "Page " + (n + 1) + " of " + (last + 1) + (c ? ". " + c.name : ""), lines: text, back: ["tale", id], quiet: true, turn: next,
    say: (flow ? [] : [[N, TALES[id].title + ", page " + (n + 1) + " of " + (last + 1) + "."]]).concat(text.map(function (l) { return [N, l]; })),
    buttons: [B("Next page", next), B("Page before", n ? ["story", id, n - 1] : ["tale", id]), B("Stop here", ["tale", id], "your place is saved")] });
};
PAGES.storyend = function (s, id) {
  var next = TALE_ORDER[TALE_ORDER.indexOf(id) + 1];
  if (s.heard.indexOf(id) < 0) s.heard.push(id); delete s.marks[id]; if (s.tale === id) s.tale = null;
  return page({ title: "The end", sound: "find", sayWait: 700, picture: "office", back: ["tales"], lines: ["That was " + TALES[id].title + ", by Arthur Conan Doyle. You have finished " + s.heard.length + " of " + TALE_ORDER.length + " cases."],
    buttons: [next ? B("Next case: " + TALES[next].title, ["tale", next]) : null, B("The Sherlock Holmes stories", ["tales"]), B("Main menu", ["home"])] });
};
