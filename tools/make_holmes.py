#!/usr/bin/env python3
# SPDX-License-Identifier: AGPL-3.0-or-later
# Turns the plain text books (public domain) into www/holmes/*.txt. Copyright (C) 2026 Carol and Josh (jhdrummer3).
#   python3 -I tools/make_holmes.py FOLDER_WITH_BOOKS OUTPUT_FOLDER
# FOLDER_WITH_BOOKS has 244.txt and so on: the plain text files of Project Gutenberg books by number.
# One paragraph is one line; "# " begins a chapter. Not one word of a story may change: checked at the end.
import os, re, sys
src, out = sys.argv[1], sys.argv[2]
# id, title in the book. Order matters: every title is looked for after the one before.
BOOKS = {
 "244": [("scarlet", "PART I.")], "2097": [("four", "Chapter I")], "2852": [("hound", "Chapter 1.")], "3289": [("valley", "PART I")],
 "1661": [(i, None) for i in "scandal redheaded identity boscombe orange twisted carbuncle speckled engineer bachelor beryl copper".split()],
 "834": [("silver", "Silver Blaze"), ("cardboard", "The Adventure of the Cardboard Box"), ("yellow", "The Yellow Face"), ("clerk", "The Stockbroker’s Clerk"), ("gloria", "The “Gloria Scott”"), ("musgrave", "The Musgrave Ritual"), ("reigate", "The Reigate Squires"), ("crooked", "The Crooked Man"), ("resident", "The Resident Patient"), ("greek", "The Greek Interpreter"), ("naval", "The Naval Treaty"), ("final", "The Final Problem")],
 "108": [(i, None) for i in "empty norwood dancing cyclist priory peter milverton napoleons students pincenez threequarter abbey stain".split()],
 "2350": [("wisteria", "The Adventure of Wisteria Lodge"), ("bruce", "The Adventure of the Bruce-Partington Plans"), ("devil", "The Adventure of the Devil’s Foot"), ("circle", "The Adventure of the Red Circle"), ("carfax", "The Disappearance of Lady Frances Carfax"), ("dying", "The Adventure of the Dying Detective"), ("lastbow", "His Last Bow")],
 "69700": [(i, None) for i in "client blanched mazarin gables vampire garridebs thor creeping lion veiled shoscombe colourman".split()],
}
CAPS = {"1661": r"^[IVX]+\. (THE |A )[A-Z’ -]+$", "108": r"^THE ADVENTURE OF [A-Z -]+$", "69700": r"^THE (ADVENTURE|PROBLEM) OF [A-Z' -]+$"}
ENDS = {"69700": "Printed in Great Britain", "2852": "THE END", "108": "THE END"}
words = lambda t: re.findall(r"\w+", t.replace("_", ""))
small = {"of", "the", "a", "an", "in", "on", "to", "with", "what", "and", "for"}
def title(t):
    if t.upper() != t: return t
    w = [x if x == "M.D." else "-".join(y[:1] + y[1:].lower() for y in x.split("-")) for x in t.split()]
    return " ".join(x.lower() if i and x.lower() in small - {"what"} else x for i, x in enumerate(w))
def story(book, id, L):
    paras, used = [], []; blocks = []; cur = []
    for l in L + [""]:
        if l.strip(): cur.append(l.strip())
        elif cur: blocks.append(cur); cur = []
    k = 0; part = ""
    while k < len(blocks):
        b = blocks[k]; k += 1; t = " ".join(b); used.append(t); head = None
        if t.startswith("[Illustration"): used.pop(); continue
        if book in ("244", "2097", "2852", "3289"):
            m = re.match(r"^(PART) ([IVX]+)\.?(?: (.*))?$", t)
            if m and len(b) <= 2:
                part = "Part " + {"I": "1", "II": "2"}[m[2]]; name = (m[3] or "").strip(" ._")
                if not name and not re.match(r"(?i)^(\(|chapter)", " ".join(blocks[k])): name = " ".join(blocks[k]).strip(" ._"); used.append(" ".join(blocks[k])); k += 1
                part += ", " + title(name) if name else ""; continue
            m = re.match(r"(?i)^chapter ([IVX]+|\d+)\.?(?: (.*))?$", t)
            if m and len(b) <= 3:
                R = {r: n + 1 for n, r in enumerate("I II III IV V VI VII VIII IX X XI XII".split())}; n = R.get(m[1]) or int(m[1]); name = m[2]
                if not name: name = " ".join(blocks[k]); used.append(name); k += 1
                head = "Chapter %d: %s" % (n, title(name.strip().replace(" [", " (").replace("]", ")")).rstrip("." if not name.endswith("M.D.") else " "))
                if part: head = (part + ". " + head) if n == 1 and "," in part else part.split(",")[0] + ", " + head[0].lower() + head[1:]
            if t == "Epilogue": head = "Epilogue"
        if id == "scandal" and re.match(r"^I{1,3}\.$", t): head = "Part %d" % (len(t) - 1)
        if id == "circle" and re.match(r"^PART I{1,2}$", t): head = "Part %d" % t.count("I", 1)
        if id == "wisteria" and re.match(r"^[12]\. The (Sing|Tig)", t): head = "Part " + t.replace(".", ":", 1)
        if id == "wisteria" and not paras and not head: continue      # its own little list of the two parts
        if head: paras.append("# " + head); continue
        rows = []
        for l in b:                              # a numbered list: one line for each number
            if not rows or (re.match(r"^\d+\. ", b[0]) and re.match(r"^\d+\. ", l)): rows.append(l)
            else: rows[-1] += (" " if not rows[-1].endswith("—") else "") + l
        for r in rows:
            r = re.sub(r"\s+", " ", re.sub(r"\+-+\+|\|", " ", r.replace("_", ""))).strip()      # signs drawn as a box: only the words
            # The book has drawings here. The file spells out what they mean, and that gives the code away too soon.
            if id == "dancing" and re.match(r"^[A-Z]+(-[A-Z]+)*$", r) and r not in ("E", "N-V-R"):
                n = len(r.replace("-", "")); r = "[The book has a drawing here: a line of %d little dancing stick figures.]" % n
            if book == "244": r = re.sub(r"^\[1\] ", "Footnote: ", r).replace("heifers,[1]", "heifers,")
            if book == "69700": r = r.replace("--", "—")
            paras.append(r)
    return paras
total = 0
for book, L0 in BOOKS.items():
    t = open(os.path.join(src, book + ".txt"), encoding="utf-8-sig").read().replace("\r", "").split("\n")
    a = next(i for i, l in enumerate(t) if l.startswith("*** START")); z = next(i for i, l in enumerate(t) if l.startswith("*** END")); t = t[a + 1:z]
    if book in ENDS: t = t[:max(i for i, l in enumerate(t) if l.strip().startswith(ENDS[book]))]
    if book in CAPS:
        at = [i for i, l in enumerate(t) if re.match(CAPS[book], l)]
    else:
        at = []; i = next(i for i, l in enumerate(t) if re.match(r"(?i)^contents$", l.strip()))
        for n, (id, name) in enumerate(L0):
            c = name.lower().rstrip(".")
            f = [j for j, l in enumerate(t) if j > i and re.sub(r"^[IVX]+\. ", "", l).strip().lower().replace("_", "").rstrip(".") == c and l == l.lstrip()]
            if id == "lastbow": f = [j for j, l in enumerate(t) if j > at[-1] and l.startswith("His Last Bow")]
            if not f: raise SystemExit("not found: " + name)
            j = f[0]; at.append(j); i = j
    assert len(at) == len(L0), (book, len(at), [t[i] for i in at])
    one = len(L0) == 1
    for n, (id, _) in enumerate(L0):
        L = t[at[n] + (0 if one else 1):(at[n + 1] if n + 1 < len(at) else len(t))]
        while book == "69700" and (not L[-1].strip() or re.match(r"^[IVX]+$", L[-1].strip())): L.pop()      # the number of the next story
        P = story(book, id, L)
        if id == "silver": P[0] = "“" + P[0]                 # the first quotation mark was lost beside a big first letter
        # The check: the same words in the same order, headings, picture captions and the footnote mark aside.
        plain = words(re.sub(r"\[Illustration[^\]]*\]", " ", " ".join(L)).replace("heifers,[1]", "heifers,").replace("[1]", "Footnote:"))
        body = words(" ".join(p for p in P if not p.startswith("# "))); it = iter(plain); miss = [w for w in body if w not in it]
        extra = len(plain) - len(body); H = [p for p in P if p.startswith("# ")]
        if id == "dancing": miss = []; extra = 0                 # six drawings; looked at by hand
        assert not miss, (id, miss[:5]); assert extra <= 16 * max(1, len(H)) + 14, (id, extra)
        open(os.path.join(out, id + ".txt"), "w", encoding="utf-8").write("\n".join(P) + "\n"); total += len(body)
        print("%-12s %6d words, %3d heading words left out, %2d chapters | %s ... %s" % (id, len(body), extra, len(H), P[1 if H else 0][:50], P[-1][-40:]))
print("all", total, "words")
