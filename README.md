# Dazzling Sleuth

A detective game for blind and sighted players. You search places for clues, question people who may lie, keep a notebook, link clues to conclusions, and name the culprit with proof. Every case can be solved by logic, without guessing.

Version 0.6.1 has:

- The Silent Clock, a case written by hand.
- Cases without end. The game writes a new one for every level. Each is a little harder, up to medium at level 25, and then they stay at medium.
- Eight puzzle games with levels without end: Mystery Match, Word Search, Secret Code, Number Lock, Mixed-up Letters, Odd One Out, Who Tells the Truth?, and Detective Trivia.
- A daily quest of three easy jobs, and a case of the day.
- The history of 17 famous detectives, 8 from stories and 9 real people, from Sherlock Holmes to Kate Warne.
- All 60 Sherlock Holmes stories by Arthur Conan Doyle, word for word. The voice reads them and turns the pages, and the place in every story is saved.

It is a version for testing, on Linux.

## Keys

- Up and Down: move in a menu. It goes around at the ends. Each item says its place, such as "3 of 7".
- In a grid (Mystery Match, Word Search), all four arrow keys move.
- Enter, or a number from 1 to 9: choose (0 is the tenth). Escape: go back.
- R: repeat the last message. W: where am I. H: what should I do next.
- N: notebook. T: think it over.
- P: pause the voice, and go on.
- V: how much is said. Left and right square bracket: slower or faster voice.
- Control S: save now. The game also saves after every step.
- F1: help. F2: voice. F3: sounds. F4: all background sound (rain, clocks and jazz). J: only the jazz.

## Levels

- Guided: the game tells you the next step and explains mistakes.
- Standard: you ask for hints when you want them.
- Open: no detailed hints.

## Build and test

    nix-build
    result/bin/dazzling-sleuth
    bash tests/all.sh

A case is only data: see www/case1.js. www/casemaker.js makes the endless cases, and www/puzzles.js has the puzzle games and the daily quest. The trivia questions are in www/trivia.js, and the detectives in www/famous.js. The Sherlock Holmes stories are in www/holmes, made from plain text books by tools/make_holmes.py, and www/sherlock.js is their shelf. The rules are in www/detective.js.

## License

GNU Affero General Public License, version 3 or later. Copyright (C) 2026 Carol and Josh (jhdrummer3). The voices have their own licenses: see VOICES.md.
