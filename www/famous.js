// SPDX-License-Identifier: AGPL-3.0-or-later
// Dazzling Sleuth: the history of famous detectives. Copyright (C) 2026 Carol and Josh (jhdrummer3).
// Written for this game. The facts were checked in the English Wikipedia articles about each one, December 2026.
"use strict";
var FAMOUS = [
  { id: "holmes", real: false, name: "Sherlock Holmes", when: "first story in 1887", parts: [
    ["Who he is", "Sherlock Holmes is the most famous detective in the world, but he never lived. The writer Arthur Conan Doyle made him up. Holmes lives at 221B Baker Street in London, with his good friend Doctor Watson, who tells most of the stories. He calls himself a consulting detective. That means that other people, even the police, come to him when they are stuck."],
    ["How he began", "Conan Doyle studied medicine in Edinburgh. His teacher there, Doctor Joseph Bell, could tell people about their lives just by looking at them closely. Conan Doyle turned that gift into a detective. The first book, A Study in Scarlet, came out in 1887. Holmes became a great success in 1891, when short stories about him appeared in a magazine called The Strand."],
    ["The day he died, and came back", "In 1893 Conan Doyle was tired of Holmes, and he let him fall to his death at the Reichenbach Falls in Switzerland, in a fight with Professor Moriarty. Readers were very upset. It is said that 20,000 people stopped buying the magazine. In 1901 Conan Doyle wrote a new Holmes story, The Hound of the Baskervilles. In 1903 he brought Holmes back to life. Holmes had only pretended to be dead."],
    ["How he works", "Holmes looks at small things that others miss: mud on a shoe, a worn sleeve, a bit of ash. Then he reasons step by step until only one answer is left. He also uses science, such as footprints, fingerprints and chemistry."],
    ["Did you know?", "There are 56 short stories and 4 novels by Conan Doyle, and the last one came out in 1927. Holmes keeps his tobacco in the toe of a slipper. When he is old, he moves to the country and keeps bees. Guinness World Records says that no other human character from a book has been played so often in films and on television."]] },
  { id: "poirot", real: false, name: "Hercule Poirot", when: "first story in 1920", parts: [
    ["Who he is", "Hercule Poirot is a small, neat man from Belgium, with a famous mustache and an egg-shaped head. The English writer Agatha Christie created him. He was a police officer in Belgium. During the First World War he had to flee to England, and there he became a private detective."],
    ["How he began", "Agatha Christie wrote her first Poirot book in 1916, in the middle of the war. Many people from Belgium had fled to England at that time, and that gave her the idea. The book, The Mysterious Affair at Styles, was published in 1920."],
    ["How he works", "Poirot does not crawl on the floor to look for ash and footprints. He sits down and thinks. He uses what he calls his little gray cells. He believes in order and method, and he listens closely to what people say, and to what they leave out."],
    ["Did you know?", "Poirot is in 33 novels, 2 plays and more than 50 short stories. He suffers when his shiny leather shoes get dirty. When his last book came out in 1975, the New York Times printed a notice of his death on its front page, as if he had been a real person."]] },
  { id: "marple", real: false, name: "Miss Marple", when: "first story in 1927", parts: [
    ["Who she is", "Miss Jane Marple is an elderly lady who lives in the small English village of St. Mary Mead. Nobody pays much attention to her, and that is her secret weapon. She was also created by Agatha Christie."],
    ["How she began", "Agatha Christie remembered the old ladies who were friends of her step-grandmother. She also felt that older single women should have a voice in stories. Miss Marple first appeared in a magazine in December 1927, in a story called The Tuesday Night Club. Her first novel, The Murder at the Vicarage, came out in 1930."],
    ["How she works", "Miss Marple knows people. She has watched her village for many years, and she says that human nature is the same everywhere. When she meets somebody new, they remind her of somebody at home, and that often leads her to the truth."],
    ["Did you know?", "Agatha Christie wrote 12 novels and 20 short stories about Miss Marple. The last one to be published, Sleeping Murder, came out in 1976, but it had been written many years before."]] },
  { id: "dupin", real: false, name: "Auguste Dupin", when: "first story in 1841", parts: [
    ["Who he is", "Auguste Dupin lives in Paris, in an old house, with the friend who tells his stories. He loves riddles and puzzles. The American writer Edgar Allan Poe created him, and he came long before Sherlock Holmes."],
    ["Why he matters", "The first Dupin story, The Murders in the Rue Morgue, came out in 1841. Many people call it the first detective story ever written. At that time, detective was not even the name of a job yet. A very clever detective, a friend who tells the story, and a surprise at the end: all of this began with Dupin."],
    ["How he works", "Dupin puts himself in the mind of the other person, and asks: what would I do? In The Purloined Letter, the police search a house for a stolen letter, and cannot find it. Dupin finds it, because he understands how the thief thinks."],
    ["Did you know?", "Poe wrote only three stories about Dupin. One of them, The Mystery of Marie Roget, was based on a real crime in New York. Conan Doyle admired Poe, and once asked where the detective story was before Poe breathed life into it."]] },
  { id: "drew", real: false, name: "Nancy Drew", when: "first book in 1930", parts: [
    ["Who she is", "Nancy Drew is a clever and brave teenager who solves mysteries in the town of River Heights. Her father is a lawyer, and her best friends are Bess and George, who are both girls."],
    ["How she began", "A man called Edward Stratemeyer had a company that made book series for children. The Hardy Boys were doing well, so he wanted a girl detective too. The first Nancy Drew books came out in 1930. The cover says Carolyn Keene, but no such person exists. Several writers wrote the books in secret under that name."],
    ["How she works", "Nancy trusts herself. She asks questions, follows people, searches old houses, and does not give up when somebody tells her to go home."],
    ["Did you know?", "At least 80 million Nancy Drew books have been sold, in more than 45 languages. Important women have said that Nancy inspired them. Two of them, Sandra Day O'Connor and Sonia Sotomayor, became judges on the Supreme Court of the United States."]] },
  { id: "hardy", real: false, name: "The Hardy Boys", when: "first book in 1927", parts: [
    ["Who they are", "Frank and Joe Hardy are brothers who live in the seaside town of Bayport. Their father, Fenton Hardy, is a detective, and the boys want to be just like him."],
    ["How they began", "Edward Stratemeyer created them, and the first books came out in 1927. The name on the cover is Franklin W. Dixon, but that is another made-up name. A Canadian writer called Leslie McFarlane wrote many of the early books."],
    ["How they work", "Frank and Joe work as a team. They look for clues, watch strangers, and explore caves, old mills and hidden rooms. Often they solve a case that the grown-ups could not."],
    ["Did you know?", "From 1959 on, the first 38 books were rewritten, to make them shorter and more modern, and to take out unkind ideas about groups of people. New Hardy Boys stories are still coming out today, about a hundred years after the first."]] },
  { id: "brown", real: false, name: "Father Brown", when: "first story in 1910", parts: [
    ["Who he is", "Father Brown is a short, plain Catholic priest with a big umbrella. He looks harmless, and a little lost. In fact he has a very sharp mind. The English writer G. K. Chesterton created him."],
    ["How he began", "Chesterton had a friend, John O'Connor, who was a priest. He based Father Brown loosely on him. The stories came out between 1910 and 1936, and there are 53 of them."],
    ["How he works", "As a priest, Father Brown has listened to many people confess what they did wrong, so he knows a great deal about crime. He tries to feel what the guilty person felt. He always looks for a sensible explanation, even when others talk about ghosts and curses."],
    ["Did you know?", "We never learn much about his life, and even his first name is not clear. In one story it starts with J, and in another he seems to be called Paul."]] },
  { id: "columbo", real: false, name: "Lieutenant Columbo", when: "first on television in 1968", parts: [
    ["Who he is", "Columbo is a police detective in Los Angeles, in an American television series. He wears a wrinkled raincoat, drives a battered old car, and often talks about his wife, whom we never see. The actor Peter Falk played him."],
    ["How he began", "Richard Levinson and William Link created Columbo. He first appeared with Peter Falk in 1968. The series ran through most of the 1970s, and came back from 1989 until 2003."],
    ["How he works", "Columbo acts confused and very polite, so the guilty person feels safe. He starts to leave, then turns around and says: Just one more thing. And that is always the question that matters."],
    ["Did you know?", "Most mysteries hide the answer until the end. In Columbo you see who did it right at the start. The fun is in finding out how he will catch them. Peter Falk won four Emmy awards for the part."]] },

  { id: "vidocq", real: true, name: "Eugene Vidocq", when: "1775 to 1857, France", parts: [
    ["Who he was", "Eugene Vidocq was a French thief who became a great detective. He is often called the first private detective in the world."],
    ["From thief to detective", "Vidocq was the son of a baker. As a boy he stole his parents' silver, and later he was in and out of prison, and often escaped. Then he offered to help the police. In 1811 he started a small group of detectives in Paris, who wore ordinary clothes. Some of them had been criminals too. This group grew into the national detective police of France."],
    ["How he worked", "Vidocq was a master of disguise, and he taught his people to use disguises too. He kept a card for every person who was arrested, with a description and their habits. He also made plaster casts of shoe prints, before anybody else did."],
    ["Did you know?", "In 1833 he opened what is known as the first private detective agency. His life gave ideas to great writers, such as Victor Hugo and Edgar Allan Poe. Vidocq's birthday, July 24, is now a day to honor private detectives."]] },
  { id: "whicher", real: true, name: "Jack Whicher", when: "1814 to 1881, England", parts: [
    ["Who he was", "Jack Whicher was one of the first eight detectives of Scotland Yard, in London. The group was formed in 1842. One of the other officers called him the prince of detectives."],
    ["The case that hurt him", "In 1860 a little boy was killed in a big country house at Road, in England. Whicher believed that the boy's half-sister Constance, who was 16, had done it. An important clue, a nightgown, had disappeared. Without it there was not enough proof, and she was set free. The newspapers were angry with Whicher, and people laughed at him. Five years later, Constance confessed. He had been right."],
    ["How he worked", "Whicher was quiet and patient. Once he and another officer watched two men sit near a bank, day after day, for weeks, until they robbed it and were caught as they ran out."],
    ["Did you know?", "The writer Charles Dickens met Whicher, and said that he looked as if he were always doing arithmetic in his head. Whicher helped to inspire famous detectives in books, such as Sergeant Cuff in The Moonstone."]] },
  { id: "pinkerton", real: true, name: "Allan Pinkerton", when: "1819 to 1884, Scotland and America", parts: [
    ["Who he was", "Allan Pinkerton started the most famous detective agency in America. He was born in Glasgow, in Scotland, and he made barrels for a living."],
    ["How he became a detective", "Pinkerton moved to America and settled near Chicago. One day he was looking for wood for his barrels, and he found the hiding place of a gang that made false money. He watched them and told the sheriff, and they were caught. In 1849 he became the first police detective in Chicago. Around 1850 he started his own agency."],
    ["His work", "His detectives caught train robbers. His house was a stop on the Underground Railroad, where people who escaped from slavery could hide. In 1861 he said that he had uncovered a plan to kill Abraham Lincoln, and he helped Lincoln to travel in secret. Not everything was good. Later his company was hired to fight against workers on strike, and many people disliked it for that."],
    ["Did you know?", "The sign of the agency was a wide open eye with the words: We never sleep. The company still exists today."]] },
  { id: "warne", real: true, name: "Kate Warne", when: "1833 to 1868, America", parts: [
    ["Who she was", "Kate Warne was the first woman detective in the United States. She was a widow, and only 23 years old, when she asked Allan Pinkerton for a job in 1856."],
    ["How she got the job", "Pinkerton told her that it was not the custom to hire women as detectives. She answered that women have an eye for detail, and could learn secrets in places where a man never could. He gave her the job. In 1860 he put her in charge of a new group of women detectives."],
    ["Saving a president", "In 1861 she pretended to be a rich lady from the South, went to parties in Baltimore, and heard about a plan to kill Abraham Lincoln. Lincoln then traveled through the night in disguise. Kate Warne had booked the beds on the train for her sick brother. Lincoln played the sick brother, and she greeted him like family."],
    ["Did you know?", "People say that she stayed awake all that night to guard Lincoln. Some believe that this is where the agency's words, We never sleep, come from."]] },
  { id: "reeves", real: true, name: "Bass Reeves", when: "1838 to 1910, America", parts: [
    ["Who he was", "Bass Reeves was one of the first Black deputy marshals in the American West. He was born into slavery in Arkansas. During the Civil War he escaped, and he lived among Native nations in the land that is now Oklahoma. There he learned to track, and to speak several of their languages."],
    ["His work", "In 1875 he was hired as a deputy United States marshal, because he knew the land and the languages so well. He served for 32 years, over a huge area, and is credited with more than 3,000 arrests."],
    ["His hardest case", "In 1902 his own son was accused of killing his wife. Reeves said that it was his duty to bring him in, and he did."],
    ["Did you know?", "He was never wounded, although his hat and his belt were shot off, at different times. There is a statue of him in Fort Smith, Arkansas."]] },
  { id: "bell", real: true, name: "Doctor Joseph Bell", when: "1837 to 1911, Scotland", parts: [
    ["Who he was", "Joseph Bell was a doctor and teacher in Edinburgh, not a detective. But without him there might be no Sherlock Holmes."],
    ["What he could do", "Bell would look at a patient he had never met, and tell the students about that person's work, health and travels. Once he knew from red clay on a woman's shoes that she had walked by the botanic garden. From the size of a coat she carried, he knew that she had left a child with a relative."],
    ["His most famous student", "In 1877 he met a student called Arthur Conan Doyle, who later worked for him as a clerk. When Conan Doyle became a writer, he told Bell in a letter that he owed Sherlock Holmes to him."],
    ["Did you know?", "Bell called his way of working The Method. It had three steps: look carefully, think it through, and check with evidence. That is good advice for you in this game too."]] },
  { id: "bertillon", real: true, name: "Alphonse Bertillon", when: "1853 to 1914, France", parts: [
    ["Who he was", "Alphonse Bertillon was a clerk with the police in Paris. He was bored with copying papers, and he found a new way to recognize people who had been arrested before."],
    ["His idea", "He measured the body, for example the head and the arms. It was the first scientific system that police used to identify people. Later, fingerprints took its place, because they work better."],
    ["Police photographs", "Bertillon also set the rules for police photographs: one from the front and one from the side, always in the same way. Such a picture is now called a mug shot."],
    ["His great mistake", "In 1894 he told a court that an officer, Alfred Dreyfus, had written a secret letter. Bertillon was not an expert on handwriting, and he was wrong. Dreyfus was innocent, and was sent to prison on an island. It shows how careful a detective must be with proof."]] },
  { id: "goodwin", real: true, name: "Isabella Goodwin", when: "born in 1865, America", parts: [
    ["Who she was", "Isabella Goodwin was the first woman detective in New York City. Her husband was a police officer. When he died in 1896, she had children to feed, so she passed an exam and went to work for the police."],
    ["Her work", "For 15 years she looked after women and children in jail, for little money and with one free day a month. During that time she also began to work under cover."],
    ["The taxi robbers", "In 1912 robbers in a taxi stole 25,000 dollars in the middle of the day. Sixty detectives could not solve the case. Isabella Goodwin went under cover, and she solved it. Then she was made a detective, and her pay was more than doubled."],
    ["Did you know?", "The man who gave her that first job was the head of the New York police, Theodore Roosevelt. He later became president. Goodwin was known for catching false fortune tellers and swindlers."]] },
  { id: "humiston", real: true, name: "Grace Humiston", when: "1869 to 1948, America", parts: [
    ["Who she was", "Grace Humiston was a lawyer in New York. The newspapers called her Mrs. Sherlock Holmes."],
    ["Helping the poor", "In 1905 she opened a law office for poor people and people new to the country. She learned that workers were being held against their will in camps in the South. She went there in disguise, once as an old woman selling scissors, and came back with proof. The government then hired her. She was the first woman to be a special assistant United States attorney."],
    ["The case of Ruth Cruger", "In 1917 a young woman called Ruth Cruger disappeared in New York. Her father thought that the police had not searched well enough, and he hired Grace Humiston. She kept looking, and she found Ruth's body, and so the truth about the crime."],
    ["Did you know?", "She once took the case of a woman who had been sentenced to death, and asked for no money. The court had not understood the woman's words, because they were badly translated. Three days before the end, Humiston saved her life."]] }
];
function famous(id) { return FAMOUS.filter(function (f) { return f.id === id; })[0]; }
function readMark(s, id) { return s.read.indexOf(id) >= 0 ? ", read" : ""; }
PAGES.famous = function (s) {
  var n = function (real) { return FAMOUS.filter(function (f) { return f.real === real; }).length; };
  return page({ title: "Famous detectives", ambience: "theme", picture: "office", back: ["home"], lines: ["The history of " + FAMOUS.length + " famous detectives. You have read " + s.read.length + "."], buttons: [goOn(s), B("The Sherlock Holmes stories", ["tales"], "all 60 of his cases"), B("Detectives from stories", ["famouslist", 0], String(n(false))), B("Real detectives from history", ["famouslist", 1], String(n(true))), B("Go back", ["home"])] });
};
PAGES.famouslist = function (s, real) {
  return page({ title: real ? "Real detectives" : "Detectives from stories", picture: "office", back: ["famous"], lines: [], buttons: FAMOUS.filter(function (f) { return f.real === !!real; }).map(function (f) { return B(f.name, ["detective", f.id], f.when + readMark(s, f.id)); }).concat([B("Go back", ["famous"])]) });
};
PAGES.detective = function (_s, id) {
  var f = famous(id), back = ["famouslist", f.real ? 1 : 0];
  return page({ title: f.name, picture: "notebook", back: back, lines: [(f.real ? "A real person. " : "A detective from stories. ") + f.when[0].toUpperCase() + f.when.slice(1) + "."], buttons: [B("Read the whole history", ["history", id, -1])].concat(f.parts.map(function (p, i) { return B(p[0], ["history", id, i]); })).concat([id === "holmes" ? B("The stories of his cases", ["tales"]) : null, B("Go back", back)]) });
};
PAGES.history = function (s, id, i) {
  var f = famous(id), all = i < 0, next = !all && i + 1 < f.parts.length, L = FAMOUS.filter(function (x) { return x.real === f.real; }), after = L[(L.indexOf(f) + 1) % L.length];
  if ((all || !next) && s.read.indexOf(id) < 0) { s.read.push(id); bump(s, "read"); }
  return page({ title: all ? f.name : f.name + ": " + f.parts[i][0], sound: "page", sayWait: 300, back: ["detective", id], picture: "notebook",
    lines: all ? f.parts.reduce(function (a, p) { return a.concat([p[0] + (/[?]$/.test(p[0]) ? "" : "."), p[1]]); }, []) : [f.parts[i][1]],
    buttons: [next ? B("Next: " + f.parts[i + 1][0], ["history", id, i + 1]) : B("Next detective: " + after.name, ["detective", after.id]), B("Go back to " + f.name, ["detective", id])] });
};
