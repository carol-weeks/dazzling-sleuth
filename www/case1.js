// SPDX-License-Identifier: AGPL-3.0-or-later
// Sona Detective Agency, case 1: The Silent Clock. An original story.
// Copyright (C) 2026 Carol and Josh (jhdrummer3).
//
// A case is only data; detective.js holds the rules. "needs" lists what must be in the notebook
// first: clues, statements or conclusions, all by their id. In "proof", one piece is needed from each group.
"use strict";
var CASES = (typeof CASES === "undefined") ? [] : CASES;
CASES.push({
  id: "clock", title: "The Silent Clock", owner: "finch", start: "clockroom",
  about: "A gold watch vanishes from a locked glass case on a rainy night. Three places, three suspects, ten clues.",
  intro: "It is Wednesday night, and the rain is pouring down. Mrs. Finch of Fernwood House has telephoned you. Her gold Marigold Watch is gone from its locked glass case. Three people were in or near the house: Rosalind, her niece. Oliver, the gardener. And Mr. Crumb, who mends the clocks. The front door was bolted all evening, so one of them is the thief. You arrive at half past nine, and Mrs. Finch leads you to the Clock Room.",
  places: {
    clockroom: { name: "Clock Room", ambience: "clockroom", text: "A long room with a pale carpet. Clocks tick on every wall. An empty glass case stands in the middle, and a tall clock stands in the corner.",
      things: ["case", "tall", "carpet"], people: ["finch", "rosalind"] },
    kitchen: { name: "Kitchen", ambience: "kitchen", text: "A warm kitchen. A kettle murmurs on the stove. A telephone hangs on the wall, and the garden door is shut against the rain.",
      things: ["floor", "phone", "bag", "coat"], people: ["walter", "oliver"] },
    shed: { name: "Garden Shed", ambience: "shed", text: "A small wooden shed across the garden. Rain drums on the tin roof and drips into a bucket. Nobody is here.",
      things: ["bench", "book"], people: [] }
  },
  things: {
    case: { name: "The empty glass case", finds: [{ clue: "lock" }] },
    tall: { name: "The tall clock", finds: [{ clue: "stopped" }, { clue: "watch", needs: ["d_clock"] }] },
    carpet: { name: "The pale carpet", finds: [{ clue: "carpet" }] },
    floor: { name: "The kitchen floor", finds: [{ clue: "prints" }] },
    phone: { name: "The telephone", finds: [{ clue: "call" }], sound: "phone" },
    bag: { name: "Mr. Crumb's work bag", finds: [{ clue: "diary" }] },
    coat: { name: "The coat hooks", finds: [{ clue: "letter" }] },
    bench: { name: "The work bench", finds: [{ clue: "wax" }] },
    book: { name: "The notebook on a nail", finds: [{ clue: "rain" }] }
  },
  clues: {
    lock: { name: "Unmarked lock", place: "clockroom", text: "The glass case is open. The glass is whole, and there is not one scratch on the lock. It was opened with a key that fits." },
    stopped: { name: "Stopped clock", place: "clockroom", text: "The tall clock has stopped at twenty past eight. Its weights are still near the top, so it had plenty of days left to run. Mrs. Finch gasps. She did not know it had stopped. She locked this room at nine, and nobody has been in since." },
    watch: { name: "Hidden watch", place: "clockroom", text: "You open the tall clock and reach down past the pendulum. There, in the bottom, wrapped in a soft cloth, is the Marigold Watch! Nobody could put it there without pushing the pendulum aside." },
    carpet: { name: "Clean carpet", place: "clockroom", text: "The pale carpet is dry and spotless. Nobody with wet or muddy shoes has walked in this room tonight." },
    prints: { name: "One line of muddy prints", place: "kitchen", text: "One line of muddy boot prints comes in at the garden door and goes straight to the stove. They match Oliver's boots. No prints go back to the garden, and none go toward the rest of the house." },
    call: { name: "Telephone record", place: "kitchen", text: "You pick up the telephone and ask the operator about tonight. She checks her record. One call was made from this kitchen. It began at ten past eight and ended at twenty to nine. It was a young woman, she says, and she hardly stopped talking." },
    diary: { name: "Mr. Crumb's work diary", place: "kitchen", text: "A work diary lies open on top of the bag. The ink is dry. For tomorrow, Thursday, it says: Go to Fernwood House. The tall clock in the corner has stopped. Take it away to my workshop." },
    letter: { name: "Letter from the bank", place: "kitchen", text: "A letter pokes out of Rosalind's coat. The bank says she owes forty pounds, and must pay by Friday." },
    wax: { name: "Wax and brass dust", place: "shed", text: "Bright brass dust lies under the vice on the bench. Beside it is a flat piece of wax with the shape of a small key pressed into it. You try Mrs. Finch's key in the shape, and it fits exactly." },
    rain: { name: "Oliver's rain notes", place: "shed", text: "Oliver writes down the weather every day. Tonight it says: Rain began as the clocks struck eight. Very heavy. Path turned to mud at once." }
  },
  people: {
    finch: { name: "Mrs. Finch", who: "finch", about: "Mrs. Finch, who owns the house. She holds a small key on a chain. She is not a suspect: the Reverend Lamb was with her from eight until nine.",
      topics: [
        { id: "f_night", name: "What happened tonight" },
        { id: "f_people", name: "Who was in the house" },
        { id: "f_key", name: "The key to the glass case" },
        { id: "f_watch", name: "The Marigold Watch" }
      ] },
    rosalind: { name: "Rosalind", who: "rosalind", suspect: true, about: "Rosalind, Mrs. Finch's niece. She twists her gloves in her hands.",
      topics: [
        { id: "r_night", name: "Where she was tonight" },
        { id: "r_oliver", name: "What she thinks of the others" },
        { id: "r_money", name: "The letter from the bank", needs: ["letter"] },
        { id: "r_call", name: "The telephone call", needs: ["call"], replaces: "r_night" },
        { id: "r_kitchen", name: "Who was in the kitchen", needs: ["r_call"] }
      ] },
    walter: { name: "Mr. Crumb", who: "walter", suspect: true, about: "Mr. Crumb, who mends the clocks. He sits very straight beside a cold pot of tea.",
      topics: [
        { id: "w_night", name: "Where he was tonight" },
        { id: "w_clocks", name: "His work on the clocks" },
        { id: "w_watch", name: "The Marigold Watch" },
        { id: "w_key", name: "The copied key", needs: ["d_key"] },
        { id: "w_diary", name: "The note in his diary", needs: ["d_knew"] }
      ] },
    oliver: { name: "Oliver", who: "oliver", suspect: true, about: "Oliver, the gardener. He is soaking wet, and he is drying himself at the stove.",
      topics: [
        { id: "o_night", name: "Where he was tonight" },
        { id: "o_pay", name: "His work here" },
        { id: "o_vice", name: "The wax and the brass dust", needs: ["wax"] }
      ] }
  },
  statements: {
    f_night: "At eight o'clock I looked at the watch, safe in its case, and I locked the case myself. The clocks were striking, and the rain was just beginning. Then I sat with the Reverend Lamb until nine. When I came back, the case was open and the watch was gone. I rang the bell for everyone, and I locked the room.",
    f_people: "Only my niece Rosalind, Mr. Crumb and Oliver. Mr. Crumb finished his work at six, and I asked him to stay for supper. Oliver went out to the garden shed at half past seven. The front door was bolted all evening.",
    f_key: "There is only one key, and it stays on this chain around my neck. It left me just once. On Monday Mr. Crumb cleaned the watch, so he had the key all afternoon. He gave it back at tea time.",
    f_watch: "Mr. Crumb's grandfather made it, and sold it to my father. Mr. Crumb has asked me three times to sell it back to him. I have always said no.",
    r_night: "Me? I was upstairs in my room all evening, reading a book. I heard nothing at all until my aunt rang the bell.",
    r_oliver: "Oliver was cross with my aunt in the spring, because she would not pay him more. And Mr. Crumb cares more about clocks than about people. But I cannot believe it of either of them.",
    r_money: "So you have seen it. Yes, I owe forty pounds, and I am ashamed of it. But I would never steal from my aunt.",
    r_call: "All right, I was not upstairs. I was on the kitchen telephone, from ten past eight until twenty to nine. I was begging the bank manager for more time. I did not want my aunt to know.",
    r_kitchen: "Nobody but me. There was a pot of tea on the table, and an empty chair. I would never have talked about my debts with somebody listening!",
    w_night: "I sat in this kitchen from eight o'clock until nine o'clock, with my pot of tea. I never left my chair. Nobody came in, and it was as quiet as could be.",
    w_clocks: "I wound up every clock at five o'clock, and I finished at six. The tall clock runs for eight days when it is wound. I have not set foot in the Clock Room since six o'clock.",
    w_watch: "My grandfather made it with his own hands. It is the finest thing he ever did. It should never have left my family.",
    w_key: "A copy? Well, yes, I had the key on Monday. I gave it back. I am sure I know nothing about any copy.",
    w_diary: "Stopped? Did I write that? I must have. I must have guessed. Clocks do stop, you know. May I have a glass of water?",
    o_night: "I was in the shed from half past seven, mending pots, until I heard the bell at nine. Then I ran in through the mud, straight to this stove. I have not moved from it since.",
    o_pay: "I asked for more pay in the spring, and she said no. I was cross for a day or two. But I love that garden, and I would not leave it.",
    o_vice: "That is not mine. On Monday, Mr. Crumb came to the shed and asked to use the vice on my bench. He told me he had a little hinge to mend."
  },
  questions: [
    { id: "d_key", ask: "How was the glass case opened?", answers: ["Somebody forced the lock", "With a copy of the key", "Mrs. Finch forgot to lock it"], right: 1,
      proof: [["lock", "f_key"], ["wax"]], name: "The thief had a copied key",
      text: "The lock was opened with a key, and the only key never left Mrs. Finch tonight. But somebody pressed that key into wax and cut a copy in brass. The thief had a copied key.", opens: "You can now ask Mr. Crumb about the copied key." },
    { id: "d_clock", ask: "Why did the tall clock stop?", answers: ["It ran down, because nobody wound it", "The storm stopped it", "Somebody opened it and touched the pendulum"], right: 2,
      proof: [["stopped"], ["w_clocks"]], name: "Somebody opened the tall clock",
      text: "The clock was wound at five and runs for eight days, and its weights are still high. It did not run down. Somebody opened it at twenty past eight and stopped the pendulum. But why?", opens: "You should look at the tall clock again, and this time look inside." },
    { id: "d_time", after: ["d_clock"], ask: "When was the watch stolen?", answers: ["Before eight o'clock", "At twenty past eight", "Just before nine o'clock"], right: 1,
      proof: [["watch"], ["stopped"]], name: "The theft was at twenty past eight",
      text: "The thief hid the watch inside the tall clock, and that is what stopped the pendulum. So the clock tells you the time of the theft: twenty past eight.", opens: "Now you can check where each person was at twenty past eight." },
    { id: "d_oliver", after: ["d_time"], ask: "Could Oliver be the thief?", answers: ["Yes. He slipped in from the shed, and went back", "No. He came in only once, and went straight to the stove", "No. He has no reason to be cross with Mrs. Finch"], right: 1,
      proof: [["prints"], ["carpet", "rain", "o_night", "f_night"]], name: "Oliver is innocent",
      text: "From eight o'clock the path was mud. If Oliver had come in at twenty past eight and gone back, there would be more prints. There is one line, it goes only to the stove, and the Clock Room carpet is clean. Oliver is innocent.", opens: "" },
    { id: "d_rosalind", after: ["d_time"], ask: "Could Rosalind be the thief?", answers: ["Yes. Nobody can say where she was", "No. She was upstairs in her room", "No. She was on the telephone"], right: 2,
      proof: [["call"], ["r_call"]], name: "Rosalind is innocent",
      text: "Rosalind did tell you a lie, but only to hide her debt. At twenty past eight she was in the middle of a long telephone call, and the operator's record proves it. Rosalind is innocent.", opens: "" },
    { id: "d_kitchen", after: ["d_rosalind"], ask: "Whose story about the kitchen is false?", answers: ["Mr. Crumb's. He was not there", "Rosalind's. She made no call", "Oliver's. He was there at twenty past eight"], right: 0,
      proof: [["w_night"], ["call", "r_call", "r_kitchen"]], name: "Mr. Crumb was not in the kitchen",
      text: "Mr. Crumb says he sat in a quiet kitchen from eight until nine, and nobody came in. But Rosalind was talking on that very telephone for half an hour. He did not hear her, because he was not there.", opens: "" },
    { id: "d_knew", after: ["d_clock"], ask: "Who knew too soon that the tall clock had stopped?", answers: ["Mrs. Finch", "Oliver", "Mr. Crumb"], right: 2,
      proof: [["diary"], ["w_clocks", "stopped"]], name: "Mr. Crumb knew the clock had stopped",
      text: "Mr. Crumb says he has not been in the Clock Room since six. The clock stopped at twenty past eight, and nobody knew it until you looked. Yet his diary already says that it has stopped, and that he will take it away. He could only know that if he was there.", opens: "You can now ask Mr. Crumb about the note in his diary." }
  ],
  timeline: [
    { at: "Monday afternoon", text: "Mr. Crumb has the key while he cleans the watch.", needs: ["f_key"] },
    { at: "Monday", text: "Mr. Crumb borrows the vice in the shed.", needs: ["o_vice"] },
    { at: "Five o'clock", text: "Mr. Crumb winds the tall clock.", needs: ["w_clocks"] },
    { at: "Six o'clock", text: "Mr. Crumb finishes his work.", needs: ["f_people"] },
    { at: "Half past seven", text: "Oliver goes out to the shed.", needs: ["f_people"] },
    { at: "Eight o'clock", text: "The watch is safe, and Mrs. Finch locks the case. The rain begins.", needs: ["f_night"] },
    { at: "Eight until nine", text: "Mr. Crumb says he is in the kitchen. You have shown that this is false.", needs: ["w_night", "d_kitchen"] },
    { at: "Eight until nine", text: "Mr. Crumb says he is in the kitchen, and that nobody comes in.", needs: ["w_night"], not: "d_kitchen" },
    { at: "Eight until nine", text: "Rosalind says she is upstairs.", needs: ["r_night"], not: "r_call" },
    { at: "Ten past eight", text: "A young woman begins a call on the kitchen telephone.", needs: ["call"], not: "r_call" },
    { at: "Ten past eight", text: "Rosalind begins her call on the kitchen telephone.", needs: ["r_call"] },
    { at: "Twenty past eight", text: "The tall clock stops.", needs: ["stopped"], not: "d_time" },
    { at: "Twenty past eight", text: "The thief takes the watch and hides it in the tall clock, and the clock stops.", needs: ["d_time"] },
    { at: "Twenty to nine", text: "The telephone call ends.", needs: ["call"] },
    { at: "Nine o'clock", text: "Mrs. Finch finds the case empty. She rings the bell and locks the room.", needs: ["f_night"] },
    { at: "Nine o'clock", text: "Oliver runs in from the shed to the stove.", needs: ["o_night"] },
    { at: "Half past nine", text: "You arrive.", needs: [] }
  ],
  accuse: {
    who: "walter",
    how: { ask: "How was it done?", answers: ["By forcing the lock of the glass case", "With a copied key, and by hiding the watch in the tall clock", "By taking the key from Mrs. Finch while she slept", "By running in from the garden while the case was open"], right: 1 },
    why: { ask: "Why was it done?", answers: ["To pay a debt to the bank", "In anger about low pay", "To bring a family treasure home"], right: 2 },
    proof: [
      { ask: "Which piece shows that NAME could open the case?", ok: ["wax", "o_vice", "f_key"], part: "how the case was opened" },
      { ask: "Which piece shows that NAME did not tell the truth about where they were?", ok: ["call", "r_call", "r_kitchen"], part: "the false story" },
      { ask: "Which piece ties NAME to the Clock Room at the time of the theft?", ok: ["diary"], part: "being in the Clock Room" }
    ],
    innocent: {
      oliver: { text: "Mrs. Finch shakes her head. Oliver ran in from the mud only once, she says, and the carpet in the Clock Room is clean. How could it be him?", needs: ["prints"] },
      rosalind: { text: "Mrs. Finch shakes her head. The telephone record says a young woman was talking at twenty past eight, she says. How could Rosalind be in two places at once?", needs: ["call"] }
    },
    confession: "Mr. Crumb puts down his cup. Yes, he says. It was me.",
    confessionWords: "I pressed the key into wax on Monday, and cut a copy in the shed. Tonight I hid the watch in the tall clock. Tomorrow I would have carried the clock away to mend it, with the watch inside. When I went back to the kitchen I heard Miss Rosalind on the telephone, so I waited in the dark passage until she was done. I only wanted my grandfather's watch to come home.",
    ending: "Mrs. Finch holds the watch for a long time. You did wrong, Mr. Crumb, she says, and you must put it right. But you may come and wind it every Sunday, and tell me about your grandfather. Then she turns to Rosalind. And you, my dear, should have asked me for help. In the corner, you give the pendulum a gentle push, and the silent clock begins to tick."
  }
});
