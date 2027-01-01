#!/usr/bin/env python3
# SPDX-License-Identifier: AGPL-3.0-or-later
# Dazzling Sleuth: the voices on Linux.
# Copyright (C) 2026 Carol and Josh (jhdrummer3).
#
# Four Piper voices, on this computer, no internet: Kristin, Joe, Alba and Northern English Male.
# Each person in the story has a voice, some a little deeper or higher (WHO, below).
# The app writes one JSON line for each piece it wants to say:
#   {"id": 7, "who": "kristin", "speed": 100, "text": "..."}   make this
#   {"drop": 7}                                               forget all up to 7
# and gets back {"id": 7, "path": "/.../7.wav"}, with an empty path if it failed.
# First it answers {"voices": "natural"} or {"voices": "espeak"}.
# Without Piper, eSpeak NG talks instead.
#
# Usage: voice_helper.py FOLDER [KRISTIN JOE ALBA NORTHERN]   (the four voice files)
#        voice_helper.py --check KRISTIN JOE ALBA NORTHERN
import collections
import io
import json
import os
import subprocess
import sys
import threading
import wave


MODELS = ("kristin", "joe", "alba", "northern")
# who: (voice, how slowly, pitch, eSpeak voice)
WHO = {
    "kristin": ("kristin", 0.95, 1.0, "en-us+f3"), "joe": ("joe", 1.02, 1.0, "en-us+m3"),      # the two storytellers
    "finch": ("kristin", 1.06, 0.86, "en-gb+f4"), "rosalind": ("alba", 0.98, 1.05, "en-gb-scotland+f2"),
    "walter": ("joe", 1.08, 0.88, "en-gb+m7"), "oliver": ("northern", 1.0, 1.0, "en-gb-x-gbclan+m1"),
    # The people of the made cases: four women and four men.
    "w1": ("kristin", 1.06, 0.86, "en-gb+f4"), "w2": ("alba", 0.98, 1.05, "en-gb-scotland+f2"), "w3": ("alba", 1.05, 0.88, "en-gb-scotland+f4"), "w4": ("kristin", 0.95, 1.13, "en-us+f1"),
    "m1": ("joe", 1.08, 0.88, "en-gb+m7"), "m2": ("northern", 1.0, 1.0, "en-gb-x-gbclan+m1"), "m3": ("northern", 1.06, 0.87, "en-gb-x-gbclan+m7"), "m4": ("joe", 1.0, 1.12, "en-us+m1"),
}
SMALL = 60      # short lines ("Middle.") are kept ready, up to 400 of them
KEEP = 400      # sound files kept in the folder: more than the longest page needs

def level(frames):
    """Every voice equally loud. The loudest moments are rounded off, so nothing crackles."""
    import numpy as np      # comes with Piper
    x = np.frombuffer(frames, dtype="<i2").astype(np.float32) / 32768
    parts = x[:len(x) // 512 * 512].reshape(-1, 512)
    power = (parts ** 2).mean(axis=1)
    power = power[power > 0.0001]       # only where somebody speaks
    if not len(power):
        return frames
    x = x * min(2.0, 0.17 / float(np.sqrt(power.mean())))
    top = np.abs(x)
    x = np.where(top > 0.5, np.sign(x) * (0.5 + 0.35 * np.tanh((top - 0.5) / 0.35)), x)
    return (x * 32767).astype("<i2").tobytes()


def finish(wav, pitch, seconds=0.06):
    """The pitch, and a very short silence first, so that the first sound is never clipped."""
    with wave.open(io.BytesIO(wav)) as r:
        params, frames = r.getparams(), r.readframes(r.getnframes())
    frames = level(frames)
    out = io.BytesIO()
    with wave.open(out, "wb") as w:
        w.setparams(params._replace(framerate=int(params.framerate * pitch)))
        w.writeframes(bytes(int(params.framerate * seconds) * params.nchannels * params.sampwidth) + frames)
    return out.getvalue()


class Piper:
    def __init__(self, files):
        import onnxruntime
        real = onnxruntime.SessionOptions

        def gentle():       # two quiet threads: leave the rest to the screen reader
            o = real()
            o.intra_op_num_threads = 2
            o.inter_op_num_threads = 1
            o.add_session_config_entry("session.intra_op.allow_spinning", "0")
            return o
        onnxruntime.SessionOptions = gentle
        from piper import PiperVoice, SynthesisConfig
        self.config = SynthesisConfig
        self.load = PiperVoice.load
        self.files, self.voices = dict(zip(MODELS, files)), {}
        self.voice(MODELS[0])       # the storyteller first, so that the first words come soon
        self.ready = collections.OrderedDict()

    def voice(self, name):
        if name not in self.voices:
            self.voices[name] = self.load(self.files[name])
        return self.voices[name]

    def idle(self):
        """Nothing to say: load one more voice. False when all are here."""
        missing = [m for m in MODELS if m not in self.voices]
        if missing:
            self.voice(missing[0])
        return len(missing) > 1

    def make(self, who, speed, text):
        key = (who, speed, text)
        if key in self.ready:
            self.ready.move_to_end(key)
            return self.ready[key]
        voice, slow, pitch, _ = WHO[who]
        length, best = slow * pitch * 100.0 / speed, None
        for _ in range(3):
            out = io.BytesIO()
            with wave.open(out, "wb") as w:
                self.voice(voice).synthesize_wav(text, w, syn_config=self.config(
                    length_scale=length, noise_scale=0.5, noise_w_scale=0.333))
            wav = out.getvalue()
            if best is None or len(wav) < len(best):
                best = wav
            # Short lines that come out much too long are made again.
            if len(text) > 25 or len(best) / 44100 / length < 0.9 + 0.09 * len(text):
                break
        best = finish(best, pitch)
        if len(text) <= SMALL:
            self.ready[key] = best
            while len(self.ready) > 400:
                self.ready.popitem(last=False)
        return best


class Espeak:
    def idle(self):
        return False

    def make(self, who, speed, text):
        return subprocess.run(["espeak-ng", "-v", WHO[who][3], "-s", str(int(165 * speed / 100)), "--stdout", "--", text],
                              stdout=subprocess.PIPE, check=True).stdout


def main():
    if sys.argv[1] == "--check":
        engine = Piper(sys.argv[2:6])
        for who in WHO:
            assert len(engine.make(who, 100, "Hello! Welcome to Dazzling Sleuth.")) > 30000, who
        print("voices ok")
        return
    folder = sys.argv[1]
    os.nice(5)      # making voices must never take time from the screen reader
    todo, wake, dropped = collections.deque(), threading.Condition(), [0]
    ended = [False]

    def listen():
        for line in sys.stdin:
            try:
                item = json.loads(line)
            except ValueError:
                continue
            with wake:
                if "drop" in item:
                    dropped[0] = max(dropped[0], item["drop"])
                else:
                    todo.append(item)
                wake.notify()
        with wake:
            ended[0] = True
            wake.notify()

    threading.Thread(target=listen, daemon=True).start()

    def answer(item):
        try:
            print(json.dumps(item), flush=True)
        except BrokenPipeError:     # the game was closed
            os._exit(0)

    engine = Espeak()
    if len(sys.argv) == 6:
        try:
            engine = Piper(sys.argv[2:6])
        except Exception as e:  # noqa: BLE001 - eSpeak talks instead
            print("Piper did not start:", e, file=sys.stderr)
    answer({"voices": "natural" if isinstance(engine, Piper) else "espeak"})
    files = collections.deque()
    more = True
    while True:
        with wake:
            if more and not todo and not ended[0]:
                wake.wait(0.4)
            quiet = not todo and not ended[0]
        if more and quiet:
            more = engine.idle()
            continue
        with wake:
            while not todo and not ended[0]:
                wake.wait()
            if ended[0]:
                break
            item = todo.popleft()
        if item["id"] <= dropped[0]:
            continue
        path = ""
        try:
            who = item["who"] if item["who"] in WHO else "kristin"
            wav = engine.make(who, min(250, max(40, int(item["speed"]))), item["text"])
            path = os.path.join(folder, "%d.wav" % item["id"])
            with open(path, "wb") as f:
                f.write(wav)
            files.append(path)
            while len(files) > KEEP:
                old = files.popleft()
                if os.path.exists(old):
                    os.unlink(old)
        except Exception as e:  # noqa: BLE001 - the app goes on with the next piece
            print("voice:", e, file=sys.stderr)
            path = ""
        answer({"id": item["id"], "path": path})
    for path in files:
        try:
            os.unlink(path)
        except OSError:
            pass
    try:
        os.rmdir(folder)
    except OSError:
        pass


if __name__ == "__main__":
    main()
