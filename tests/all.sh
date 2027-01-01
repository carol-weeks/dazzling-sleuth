#!/usr/bin/env bash
# The parts of the rules test, side by side. Fails if any part fails.
# SPDX-License-Identifier: AGPL-3.0-or-later. Copyright (C) 2026 Carol and Josh (jhdrummer3).
d=$(dirname "$0"); pids=(); bad=0
for p in Guided Standard Open links random made1 made2 made3 puzzles days1 days2 days3 days4 holmes; do node "$d/test_case.js" $p & pids+=($!); done
node "$d/test_sounds.js" & pids+=($!)
for p in "${pids[@]}"; do wait "$p" || bad=1; done
exit $bad
