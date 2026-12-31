# Sona Detective Agency

A detective game for blind and sighted players. You search places for clues, question people who may lie, keep a notebook, link clues to conclusions, and name the culprit with proof. Every case can be solved by logic, without guessing.

Version 0.2.0 has one case, The Silent Clock: three places, three suspects and ten clues. It is a first version for testing, on Linux.

## Keys

- Up and Down: move in a menu. It goes around at the ends. Each item says its place, such as "3 of 7".
- Enter, or a number from 1 to 9: choose. Escape: go back.
- R: repeat the last message. W: where am I. H: what should I do next.
- N: notebook. T: think it over.
- V: how much is said. Left and right square bracket: slower or faster voice.
- Control S: save now. The game also saves after every step.
- F1: help. F2: voice. F3: sounds. F4: all background sound (rain, clocks and jazz). J: only the jazz.

## Levels

- Guided: the game tells you the next step and explains mistakes.
- Standard: you ask for hints when you want them.
- Open: no detailed hints.

## Build and test

    nix-build
    result/bin/sona-detective-agency
    bash tests/all.sh

A case is only data: see www/case1.js. The rules are in www/detective.js.

## License

GNU Affero General Public License, version 3 or later. Copyright (C) 2026 Carol and Josh (jhdrummer3). The voices have their own licenses: see VOICES.md.
