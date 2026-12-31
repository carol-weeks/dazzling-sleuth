#!/usr/bin/env python3
# SPDX-License-Identifier: AGPL-3.0-or-later
# Sona Detective Agency: the soft jazz. An original tune, written here as MIDI and played by FluidSynth.
# Copyright (C) 2026 Carol and Josh (jhdrummer3).
# Usage: make_jazz.py SOUNDFONT OUT.wav      (24-bit, 48,000 Hz, stereo; it loops without a gap)
import array, math, os, random, struct, subprocess, sys, tempfile, wave

BPM, BARS, TPQ, RATE = 80, 32, 480, 48000
SECONDS = BARS * 4 * 60 / BPM                    # 96 seconds
# Two bars or one bar of each chord: (bass note, piano notes). D minor, slow and mysterious.
C = {"Dm9": (38, (53, 57, 60, 64)), "Gm9": (43, (53, 57, 58, 62)), "Em7b5": (40, (55, 58, 62, 64)), "A7b9": (45, (55, 58, 61, 64)),
     "Bbmaj7": (46, (53, 57, 60, 62)), "C9": (36, (52, 58, 62, 64)), "Fmaj9": (41, (52, 55, 57, 60)), "D7b9": (38, (54, 57, 60, 63))}
A = ["Dm9", "Dm9", "Gm9", "Gm9", "Em7b5", "A7b9", "Dm9", "A7b9"]
B = ["Gm9", "C9", "Fmaj9", "Bbmaj7", "Em7b5", "A7b9", "Dm9", "D7b9"]
FORM = A + A + B + A
# The melody of the A part and the B part: (bar, beat, note, length in beats). Long rests leave room for talking.
MA = [(0, 1, 69, .67), (0, 1.67, 72, .33), (0, 2, 76, 2.5), (1, 2.67, 74, .33), (1, 3, 72, 1), (2, 0, 70, 3), (4, 1, 70, .67), (4, 1.67, 69, .33), (4, 2, 67, 1.5), (5, 0, 64, 1), (5, 1, 61, 1.5), (6, 0, 62, 3.5)]
MB = [(0, 1, 74, .67), (0, 1.67, 77, .33), (0, 2, 81, 2), (1, 1, 79, 2.5), (2, 1, 76, .67), (2, 1.67, 72, .33), (2, 2, 69, 2), (4, 1, 70, 1), (4, 2, 74, 1.5), (5, 0, 73, 1), (5, 1, 70, 1), (5, 2, 67, 1.5), (6, 0, 69, 3)]


def notes():
    r, out = random.Random(1936), []             # (channel, beat, note, length, loudness)
    for bar, name in enumerate(FORM):
        t, (bass, chord) = bar * 4, C[name]
        nxt = C[FORM[(bar + 1) % BARS]][0]
        third = 3 if name in ("Dm9", "Gm9", "Em7b5") else 4
        fifth = 6 if name == "Em7b5" else 7
        walk = [bass, bass + third, bass + fifth, nxt + (1 if r.random() < .5 else -1)]
        out += [(1, t + i, n, .9, r.randint(62, 72)) for i, n in enumerate(walk)]
        for at, ln in r.choice([[(0, 3)], [(0, 1.5), (2.67, 1)], [(1.67, 2)], [(0, .6), (1.67, 1.8)]]):
            out += [(0, t + at + k * .02, n, ln, r.randint(38, 50)) for k, n in enumerate(chord)]
        for i in range(4):                       # brushes and a quiet ride cymbal
            out.append((9, t + i, 51, .3, r.randint(34, 42)))
            if i % 2:
                out += [(9, t + i + .67, 51, .3, r.randint(24, 32)), (9, t + i, 38, .3, r.randint(26, 34)), (9, t + i, 44, .3, 34)]
    for part, tune, ch in ((0, MA, 2), (1, MA, 3), (2, MB, 2), (3, MA, 3)):
        out += [(ch, part * 32 + b * 4 + at, n, ln, r.randint(58, 70)) for b, at, n, ln in tune]
    return out


def midi(path):
    ev = [(0, 0, bytes((0xFF, 0x51, 3)) + int(60e6 / BPM).to_bytes(3, "big"))]
    for ch, prog, vol, pan in ((0, 4, 80, 50), (1, 32, 100, 64), (2, 11, 82, 84), (3, 66, 66, 40), (9, 40, 80, 70)):    # electric piano, bass, vibraphone, tenor sax, brushes
        ev += [(0, 1, bytes((0xC0 | ch, prog)))] + [(0, 1, bytes((0xB0 | ch, c, v))) for c, v in ((7, vol), (10, pan), (91, 55))]
    for ch, at, n, ln, v in notes():
        ev += [(round(at * TPQ), 3, bytes((0x90 | ch, n, v))), (round((at + ln) * TPQ), 2, bytes((0x80 | ch, n, 0)))]
    data, now = b"", 0
    for t, _, e in sorted(ev, key=lambda x: x[:2]):
        d, now = t - now, t
        q = [d & 127]
        while d > 127:
            d >>= 7
            q.insert(0, (d & 127) | 128)
        data += bytes(q) + e
    data += b"\0\xff\x2f\0"
    with open(path, "wb") as f:
        f.write(b"MThd" + struct.pack(">IHHH", 6, 0, 1, TPQ) + b"MTrk" + struct.pack(">I", len(data)) + data)


def main():
    font, dest = sys.argv[1:3]
    with tempfile.TemporaryDirectory() as d:
        m, raw = os.path.join(d, "j.mid"), os.path.join(d, "j.raw")
        midi(m)
        subprocess.run(["fluidsynth", "-ni", "-q", "-g", "0.6", "-r", str(RATE), "-O", "float", "-T", "raw", "-F", raw, font, m], check=True)
        a = array.array("f")
        with open(raw, "rb") as f:
            a.frombytes(f.read())
    n = int(SECONDS * RATE) * 2
    assert len(a) >= n, "FluidSynth made too little sound"
    x = a[:n]
    for i, v in enumerate(a[n:n * 2]):           # the last notes ring on over the beginning
        x[i] += v
    peak, level = max(map(abs, x)), math.sqrt(sum(v * v for v in x) / n)
    assert level > .001, "silent"
    g = min(.09 / level, .8 / peak)
    out = bytearray(n * 3)
    for i, v in enumerate(x):
        out[i * 3:i * 3 + 3] = int(v * g * 8388607).to_bytes(3, "little", signed=True)
    with wave.open(dest, "wb") as w:
        w.setnchannels(2); w.setsampwidth(3); w.setframerate(RATE); w.writeframes(bytes(out))
    print("jazz ok: %.1f seconds, peak %.2f, level %.3f, start and end %.3f %.3f" % (n / 2 / RATE, peak * g, level * g, x[0] * g, x[n - 2] * g))


main()
