// SPDX-License-Identifier: AGPL-3.0-or-later
// Dazzling Sleuth for Linux: GTK 3, run with GJS. Copyright (C) 2026 Carol and Josh (jhdrummer3).
// The case, the rules, the sounds and the pictures are in ../www; this file draws and speaks them.
imports.gi.versions.Gtk = "3.0";
imports.gi.versions.Gdk = "3.0";
imports.gi.versions.Atk = "1.0";
const { Gtk, Gdk, GLib, Gio, Atk } = imports.gi;
const Cairo = imports.cairo;
const System = imports.system;
let Gst = null;
try { imports.gi.versions.Gst = "1.0"; Gst = imports.gi.Gst; Gst.init(null); } catch (e) { Gst = null; }

const APP_ID = "org.sona.DazzlingSleuth";
const NAME = "Dazzling Sleuth";
const HERE = GLib.path_get_dirname(System.programPath || System.programInvocationName);
const WWW = GLib.getenv("DAZZLING_SLEUTH_WWW") || GLib.build_filenamev([HERE, "..", "www"]);
const SILENT = !!GLib.getenv("DAZZLING_SLEUTH_SILENT");   // tests: no speech, no sound
const FAKE_SINK = !!GLib.getenv("DAZZLING_SLEUTH_FAKE_SINK");   // tests: the voices are made and played, but not to the speakers
function readText(path) { const [, bytes] = GLib.file_get_contents(path); return new TextDecoder().decode(bytes); }
const FILES = ["case1.js", "casemaker.js", "detective.js", "trivia.js", "puzzles.js", "famous.js", "sherlock.js", "sounds.js", "voice.js", "draw.js"];
const NS = (0, eval)(FILES.map(f => readText(GLib.build_filenamev([WWW, f]))).join("\n;\n") +
  "\n;({ VERSION, CASES, DIFFICULTY, VERBOSITY, PAGES, WELCOME, newSave, fixSave, nextStep, setOptions, whereAmI, isCasePage, madeCase, puzzle, GAMES, quest, totalSolved, plural, drawScene, SK, SDAVoice, HOLMES, TALES, tale })");
NS.HOLMES.load = id => readText(GLib.build_filenamev([WWW, "holmes", id + ".txt"]));

// ---- Settings and players ---------------------------------------------------------------
const CONFIG_DIR = GLib.build_filenamev([GLib.get_user_config_dir(), "dazzling-sleuth"]);
const PROFILES = GLib.build_filenamev([CONFIG_DIR, "profiles.json"]);
const DEFAULTS = { speech: true, speakMenus: null, voice: "kristin", rate: 165, voiceVolume: 70, sounds: true, effectsVolume: 90, music: true, musicVolume: 35, jazz: true, jazzVolume: 20,
  difficulty: "Standard", verbosity: "Normal", pictures: true, large: false, contrast: false };
// Players saved under the first name of the game (Sona Detective Agency) come along.
const OLD_PROFILES = GLib.build_filenamev([GLib.get_user_config_dir(), "sona-detective-agency", "profiles.json"]);
function loadStore() { try { const st = JSON.parse(readText(GLib.file_test(PROFILES, GLib.FileTest.EXISTS) ? PROFILES : OLD_PROFILES)); st.users = st.users || {}; return st; } catch (e) { return { last: null, users: {} }; } }
function saveStore(st) { try { GLib.mkdir_with_parents(CONFIG_DIR, 0o700); GLib.file_set_contents(PROFILES, JSON.stringify(st)); GLib.chmod(PROFILES, 0o600); } catch (e) { /* not saved */ } }
function hashPin(pin, salt) { return GLib.compute_checksum_for_string(GLib.ChecksumType.SHA256, salt + ":" + pin, -1); }
function screenReaderRunning() { try { const [, out] = GLib.spawn_command_line_sync("pgrep -f -i -c /linda-|orca"); return parseInt(new TextDecoder().decode(out), 10) > 0; } catch (e) { return false; } }
function fillSettings(s) {
  s = s || {};
  for (const k in DEFAULTS) if (!(k in s)) s[k] = DEFAULTS[k];
  for (const k of Object.keys(s)) if (!(k in DEFAULTS)) delete s[k];
  // Instructions are always spoken (unless the voice is off). Reading each button
  // as you move is on, unless a screen reader already does that.
  if (s.speakMenus === null) s.speakMenus = !screenReaderRunning();
  if (!NS.DIFFICULTY[s.difficulty]) s.difficulty = "Standard";
  if (!NS.VERBOSITY[s.verbosity]) s.verbosity = "Normal";
  if (!NS.SDAVoice.VOICES[s.voice]) s.voice = "kristin";
  return s;
}

// Every player has its own sink. The computer remembers one volume for each program, and gave the
// volume of the quiet jazz to the voices too: state.restore-props turns that off for this app.
function player(voice) {
  const pb = Gst.ElementFactory.make("playbin", null); if (!pb) return null;
  let sink = Gst.ElementFactory.make(FAKE_SINK ? "fakesink" : "pulsesink", null);
  if (sink && !FAKE_SINK) { sink.set_property("client-name", "Dazzling Sleuth"); sink.set_property("stream-properties", Gst.Structure.from_string("props,application.name=(string)\"Dazzling Sleuth\",state.restore-props=(string)false")[0]); }
  if (sink && FAKE_SINK && voice) sink.set_property("sync", true);   // the test hears the voice at its real speed
  if (sink) pb.set_property("audio-sink", sink);
  return pb;
}
// ---- Speech and sound ---------------------------------------------------------------------
// The voices: voice_helper.py makes each piece with Piper, and one player plays them in order.
class Speaker {
  constructor(settings) {
    this.settings = settings; this.id = 0; this.queue = []; this.now = null; this.said = []; this.failed = 0; this.kind = ""; this.turnAt = 0; this.paused = false;
    if ((SILENT && !FAKE_SINK) || !Gst) return;
    try {
      this.dir = GLib.dir_make_tmp("dazzling-sleuth-XXXXXX");
      let argv = ["python3", GLib.build_filenamev([HERE, "voice_helper.py"]), this.dir];
      try { const c = {}; readText(GLib.build_filenamev([HERE, "natural_voices.cfg"])).split("\n").forEach(l => { const i = l.indexOf("="); if (i > 0) c[l.slice(0, i)] = l.slice(i + 1); }); if (c.helper) argv = [c.helper, this.dir, c.kristin, c.joe, c.alba, c.northern]; } catch (e) { /* no Piper here: eSpeak talks */ }
      this.proc = Gio.Subprocess.new(argv, Gio.SubprocessFlags.STDIN_PIPE | Gio.SubprocessFlags.STDOUT_PIPE);
      this.pipe = this.proc.get_stdin_pipe(); this.lines = new Gio.DataInputStream({ base_stream: this.proc.get_stdout_pipe() }); this.listen();
      this.pb = player(true);
      this.bus = this.pb.get_bus(); this.bus.add_signal_watch();
      this.bus.connect("message", (_b, m) => { if (m.type === Gst.MessageType.EOS || m.type === Gst.MessageType.ERROR) { if (m.type === Gst.MessageType.ERROR) this.failed++; this.pb.set_state(Gst.State.NULL); if (this.now) this.said.push(this.now.text); if (this.said.length > 200) this.said.shift(); const turn = this.now && this.now.id === this.turnAt && m.type === Gst.MessageType.EOS; this.now = null; if (turn) { this.turnAt = 0; this.onTurn(); } this.next(); } });
    } catch (e) { logError(e); this.pipe = null; }
  }
  listen() {
    this.lines.read_line_async(0, null, (src, res) => {
      let line = null; try { [line] = src.read_line_finish_utf8(res); } catch (e) { return; }
      if (line === null || this.closed) return;
      try { const m = JSON.parse(line); if (m.voices) this.kind = m.voices; else { const q = this.queue.find(q => q.id === m.id); if (q) { q.path = m.path; q.ready = true; this.next(); } } } catch (e) { logError(e); }
      this.listen();
    });
  }
  next() {
    if (this.now || this.paused || !this.queue.length || !this.queue[0].ready) return;
    const q = this.queue.shift(); if (!q.path) { this.failed++; this.next(); return; }
    this.now = q; this.pb.set_property("uri", GLib.filename_to_uri(q.path, null)); this.volume(); this.pb.set_state(Gst.State.PLAYING);
  }
  send(o) { if (!this.pipe) return; try { this.pipe.write_all(new TextEncoder().encode(JSON.stringify(o) + "\n"), null); } catch (e) { this.pipe = null; } }
  // rate: 165 is normal.
  say(text, urgent, rate, who) { if (!this.pipe) return; if (urgent) this.stop(); for (const t of NS.SDAVoice.split(text)) { const q = { id: ++this.id, text: t }; this.queue.push(q); this.send({ id: q.id, who: !who || who === "narrator" ? this.settings().voice : who, speed: Math.round((rate || 165) / 1.65), text: t }); } }
  volume() { if (this.pb) this.pb.set_property("volume", Math.max(0, Math.min(1, this.settings().voiceVolume / 100))); }
  busy() { return !!(this.now || this.queue.length); }
  pause() { this.paused = !this.paused; if (this.now) this.pb.set_state(this.paused ? Gst.State.PAUSED : Gst.State.PLAYING); else this.next(); }
  stop() { if (!this.pipe) return; this.turnAt = 0; this.paused = false; this.queue = []; this.now = null; this.pb.set_state(Gst.State.NULL); this.send({ drop: this.id }); }
  close() { this.stop(); this.closed = true; if (this.bus) this.bus.remove_signal_watch(); if (this.pipe) try { this.pipe.close(null); } catch (e) { /* gone */ } }
}
class Audio {
  constructor(settings) {
    this.settings = settings; this.players = []; this.count = 0; this.musicBin = null; this.song = null; this.wait = 0;
    this.dir = GLib.build_filenamev([GLib.get_user_cache_dir(), "dazzling-sleuth", "sounds-" + NS.VERSION]);
    this.ok = Gst !== null && Gst.ElementFactory.find("playbin") !== null;
    if (this.ok) { if (SILENT) this.ok = false; try { this.maker = Gio.Subprocess.new(["gjs", GLib.build_filenamev([HERE, "makesounds.js"]), this.dir, WWW], Gio.SubprocessFlags.NONE); } catch (e) { this.maker = null; } }
  }
  // The soft jazz is made by FluidSynth when the game is built. Without it, the menus have the older tune.
  jazzFile() { return GLib.build_filenamev([HERE, "jazz.wav"]); }
  hasJazz() { return GLib.file_test(this.jazzFile(), GLib.FileTest.EXISTS); }
  jazz() {
    const on = this.ok && this.settings.music && this.settings.jazz && this.hasJazz();
    if (!on) { if (this.jazzLoop) { this.stopLoop(this.jazzLoop); this.jazzLoop = null; } return; }
    if (this.jazzLoop) { this.jazzLoop.pb.set_property("volume", this.settings.jazzVolume / 100); return; }
    this.jazzLoop = this.loop(this.jazzFile(), this.settings.jazzVolume / 100, "jazzLoops");
  }
  path(name) { return GLib.build_filenamev([this.dir, name + ".wav"]); }
  has(name) { return GLib.file_test(this.path(name), GLib.FileTest.EXISTS); }
  bin(file, vol) {
    const pb = player(); if (!pb) return null;
    pb.set_property("uri", GLib.filename_to_uri(file, null)); pb.set_property("volume", Math.max(0, Math.min(1.5, vol))); return pb;
  }
  // A few players, used again and again. (A new one for every sound leaks open files, and after a while the app goes silent.)
  player() {
    let p = this.players.find(q => !q.busy);
    if (!p && this.players.length < 10) {
      const pb = player(); if (!pb) return null;
      p = { pb: pb, busy: false, at: 0, pan: Gst.ElementFactory.make("audiopanorama", null), bus: pb.get_bus() };
      if (p.pan) pb.set_property("audio-filter", p.pan);
      const me = p; p.bus.add_signal_watch();
      p.bus.connect("message", (_b, msg) => { if (msg.type === Gst.MessageType.EOS || msg.type === Gst.MessageType.ERROR) { me.pb.set_state(Gst.State.NULL); me.busy = false; } });
      this.players.push(p);
    }
    return p || this.players.reduce((a, b) => (a.at < b.at ? a : b));   // all are playing: take the oldest
  }
  play(name, pan, vol) {
    if (!this.ok || !this.settings.sounds || !this.has(name)) return;
    const p = this.player(); if (!p) return;
    p.pb.set_state(Gst.State.NULL); p.busy = true; p.at = ++this.count;
    p.pb.set_property("uri", GLib.filename_to_uri(this.path(name), null)); p.pb.set_property("volume", Math.max(0, Math.min(1.5, (vol === undefined ? 1 : vol) * this.settings.effectsVolume / 100)));
    if (p.pan) p.pan.set_property("panorama", Math.max(-1, Math.min(1, pan || 0)));
    p.pb.set_state(Gst.State.PLAYING);
  }
  // The air of a place: rain and clocks.
  music(name, loud) {
    if (!this.ok) return;
    this.jazz(); if (name === "theme" && this.hasJazz()) name = null;   // in the menus the jazz plays alone
    if (this.song === name && this.musicBin) return;
    this.stopMusic(); this.song = name; this.loud = !!loud;
    if (!name || !this.settings.music) return;
    if (!this.has("music_" + name)) { if (!this.wait) this.wait = GLib.timeout_add(GLib.PRIORITY_DEFAULT, 700, () => { this.wait = 0; const s = this.song; this.song = null; if (s) this.music(s, this.loud); return false; }); return; }
    this.musicLoop = this.loop(this.path("music_" + name), this.settings.musicVolume / 100, "loops"); this.musicBin = this.musicLoop && this.musicLoop.pb;
  }
  loop(file, vol, count) {
    const pb = this.bin(file, vol); if (!pb) return null;
    const bus = pb.get_bus(); bus.add_signal_watch(); let going = false;
    // A segment that starts again without a gap, so the rain never stops for a moment.
    const again = first => pb.seek(1.0, Gst.Format.TIME, Gst.SeekFlags.SEGMENT | (first ? Gst.SeekFlags.FLUSH : 0), Gst.SeekType.SET, 0, Gst.SeekType.NONE, 0);
    bus.connect("message", (_b, msg) => {
      if (msg.type === Gst.MessageType.ASYNC_DONE && !going) { going = true; again(true); pb.set_state(Gst.State.PLAYING); }
      else if (msg.type === Gst.MessageType.SEGMENT_DONE) { this[count] = (this[count] || 0) + 1; again(false); }
      else if (msg.type === Gst.MessageType.EOS) pb.seek_simple(Gst.Format.TIME, Gst.SeekFlags.FLUSH, 0);
    });
    pb.set_state(Gst.State.PAUSED); return { pb: pb, bus: bus };
  }
  stopLoop(l) { l.pb.set_state(Gst.State.NULL); l.bus.remove_signal_watch(); }
  musicVolume() { if (this.musicBin) this.musicBin.set_property("volume", this.settings.musicVolume / 100); }
  stopMusic() { if (this.musicBin) { this.stopLoop(this.musicLoop); this.musicBin = this.musicLoop = null; } }
  refreshMusic() { this.jazz(); const s = this.song; this.stopMusic(); this.song = null; if (s) this.music(s, this.loud); }
  stopAll() { this.ok = false; this.jazz(); if (this.wait) { GLib.source_remove(this.wait); this.wait = 0; } for (const p of this.players) { p.pb.set_state(Gst.State.NULL); p.bus.remove_signal_watch(); } this.players = []; this.stopMusic(); if (this.maker) this.maker.force_exit(); }
}
function cairoPen(cr) {
  const set = c => cr.setSourceRGB(c[0], c[1], c[2]);
  return {
    rect(x, y, w, h, c) { set(c); cr.rectangle(x, y, w, h); cr.fill(); },
    circle(x, y, r, c) { set(c); cr.newSubPath(); cr.arc(x, y, Math.max(0.5, r), 0, 2 * Math.PI); cr.fill(); },
    ring(x, y, r, c, w) { set(c); cr.setLineWidth(w || 2); cr.newSubPath(); cr.arc(x, y, Math.max(0.5, r), 0, 2 * Math.PI); cr.stroke(); },
    line(x1, y1, x2, y2, c, w) { set(c); cr.setLineWidth(w || 2); cr.setLineCap(Cairo.LineCap.ROUND); cr.moveTo(x1, y1); cr.lineTo(x2, y2); cr.stroke(); },
    poly(pts, c) { set(c); cr.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) cr.lineTo(p[0], p[1]); cr.closePath(); cr.fill(); },
    text(s, x, y, size, c, align) { set(c); cr.selectFontFace("Sans", Cairo.FontSlant.NORMAL, Cairo.FontWeight.BOLD); cr.setFontSize(Math.max(8, size)); const ext = cr.textExtents(s); cr.moveTo(align === "center" ? x - ext.width / 2 : x, y); cr.showText(s); }
  };
}

// ---- The window --------------------------------------------------------------------------------
class Win {
  constructor(app) {
    this.store = loadStore(); this.user = null; this.signedIn = false; this.guestSave = NS.newSave();
    this.settings = fillSettings({});
    this.speaker = new Speaker(() => this.settings); this.audio = new Audio(this.settings); this.speaker.onTurn = () => this.turnPage();
    this.win = new Gtk.ApplicationWindow({ application: app, title: NAME, default_width: 1000, default_height: 780 });
    this.css = new Gtk.CssProvider();
    Gtk.StyleContext.add_provider_for_screen(Gdk.Screen.get_default(), this.css, Gtk.STYLE_PROVIDER_PRIORITY_APPLICATION);
    const outer = new Gtk.Box({ orientation: Gtk.Orientation.VERTICAL });
    this.stack = new Gtk.Stack({ vexpand: true });
    this.status = new Gtk.Label({ label: "", wrap: true, xalign: 0, margin: 8, selectable: true, width_chars: 70, ellipsize: 3, lines: 3 });   // a width, or long words make the window taller than the screen; three lines at most, or a long page pushes the buttons out of view (the label still holds it all for a screen reader)
    this.status.get_style_context().add_class("status");
    outer.pack_start(this.stack, true, true, 0); outer.pack_start(this.status, false, false, 0);
    this.win.add(outer);
    this.win.connect("key-press-event", (_w, ev) => this.onKey(ev));
    this.win.connect("set-focus", (_w, widget) => this.onFocus(widget));
    this.win.connect("delete-event", () => { this.quit(); return false; });
    this.applyStyle();
    this.signInPage(true);
    this.win.show_all();
  }
  // words, or a list of [who, words]
  say(text, urgent, keep) {
    const parts = Array.isArray(text) ? text : [["narrator", text]]; if (!parts.length || !parts[0][1]) return;
    if (!keep) this.last = parts;
    this.status.set_text(parts.map(p => p[1]).join(" "));
    if (this.settings.speech) { this.speak(parts, urgent); if (this.turn && parts === this.turnSaid) this.speaker.turnAt = this.speaker.id; }      // the voice turns the page after the last word
  }
  speak(parts, urgent) { parts.forEach((p, i) => this.speaker.say(p[1], urgent && !i, this.settings.rate, p[0])); }
  name(widget, name, desc) {
    const acc = widget.get_accessible();
    if (acc) { if (name) Atk.Object.prototype.set_name.call(acc, name); if (desc) Atk.Object.prototype.set_description.call(acc, desc); }
    if (desc) widget.set_tooltip_text(desc);
    return widget;
  }
  button(label, fn, desc, spoken) {
    const b = Gtk.Button.new_with_mnemonic(label);
    b.connect("clicked", () => { this.audio.play("click", 0, 0.5); fn(); });
    this.name(b, spoken || label.replace(/_/g, ""), desc);
    return b;
  }
  // A button whose words come from the game or the save: no mnemonic underscores.
  plain(label, fn, desc) { return this.button(label.replace(/_/g, "__"), fn, desc, label); }
  label(text, cls) { const l = new Gtk.Label({ label: text, wrap: true, xalign: 0 }); if (cls) l.get_style_context().add_class(cls); return l; }
  page(id, title, widgets, focus) {
    const old = this.stack.get_child_by_name(id); if (old) this.stack.remove(old);
    const box = new Gtk.Box({ orientation: Gtk.Orientation.VERTICAL, spacing: 8, margin: 18 });
    box.pack_start(this.label(title, "title"), false, false, 0);
    for (const w of widgets) if (w) box.pack_start(w, false, false, 0);
    const scroll = new Gtk.ScrolledWindow({ hscrollbar_policy: Gtk.PolicyType.NEVER }); scroll.add(box);
    this.stack.add_named(scroll, id); scroll.show_all(); this.stack.set_visible_child_name(id);
    for (const n of this.stack.get_children()) if (n !== scroll) this.stack.remove(n);
    this.pageCount = (this.pageCount || 0) + 1; this.pageId = id; this.backFn = null; this.menu = null; this.grid = null; this.hint = null; this.turn = null; this.place = ""; this.title = title; this.win.set_title(title.startsWith(NAME) ? title : title + " - " + NAME);
    if (focus) { this.quiet = true; focus.grab_focus(); this.quiet = false; }
  }
  onFocus(widget) {
    if (!widget || this.quiet || !this.settings.speech || !this.settings.speakMenus) return;
    const acc = widget.get_accessible(); let text = acc ? Atk.Object.prototype.get_name.call(acc) || "" : "";
    if (widget instanceof Gtk.CheckButton) text += widget.get_active() ? ", on" : ", off";
    if (widget instanceof Gtk.Scale) text += ", " + Math.round(widget.get_value());
    if (widget instanceof Gtk.ComboBox && widget.get_active_text) text += ", " + (widget.get_active_text() || "");
    const desc = acc ? Atk.Object.prototype.get_description.call(acc) : ""; if (desc) text += ". " + desc;
    if (text) { this.audio.play("click", 0, 0.3); this.speaker.say(text, true, this.settings.rate); }
  }
  applyStyle() {
    const size = this.settings.large ? 24 : 17;
    const colors = this.settings.contrast
      ? "window, scrolledwindow, viewport, box, label { background: #000; color: #fff; } button { background: #000; color: #ff0; border: 3px solid #ff0; } button:focus { background: #ff0; color: #000; } button label { background: transparent; color: inherit; }"
      : "window, viewport { background: #f4f7f3; } button { background: #ffffff; border: 2px solid #1f6f6b; border-radius: 14px; } button:focus { background: #ffe7a3; outline: 4px solid #1c71d8; } .status { background: #dcebe6; }";
    this.css.load_from_data(`* { font-size: ${size}px; } .title { font-size: ${size + 10}px; font-weight: bold; } button { padding: 10px; } .found { background: #cfe8c8; border-color: #2c6e2c; } .big { font-size: ${size + 4}px; font-weight: bold; } ${colors}`);
  }
  persist() { if (this.user) saveStore(this.store); }
  profile() { return this.user ? this.store.users[this.user] : null; }
  save() { const p = this.profile(); if (!p) return this.guestSave; p.save = NS.fixSave(p.save); return p.save; }
  entry(labelText, secret) {
    const box = new Gtk.Box({ spacing: 8 }), e = new Gtk.Entry({ visibility: !secret }), l = Gtk.Label.new_with_mnemonic(labelText);
    l.set_mnemonic_widget(e); this.name(e, labelText.replace(/_/g, "").replace(/:$/, ""));
    box.pack_start(l, false, false, 0); box.pack_start(e, true, true, 0); return [box, e];
  }
  combo(labelText, options, value, onChange) {
    const box = new Gtk.Box({ spacing: 8 }), c = new Gtk.ComboBoxText(), l = Gtk.Label.new_with_mnemonic(labelText);
    options.forEach(o => c.append_text(o)); c.set_active(value); l.set_mnemonic_widget(c); this.name(c, labelText.replace(/_/g, "").replace(/:$/, ""));
    c.connect("changed", () => onChange(c.get_active()));
    box.pack_start(l, false, false, 0); box.pack_start(c, false, false, 0); return [box, c];
  }
  // ---- pages shared with the phone and web app (pages.js)
  show(spec, here) {
    this.persist(); this.here = here;
    const text = new Gtk.Box({ orientation: Gtk.Orientation.VERTICAL, spacing: 8 }); this.fill(text, spec); this.goes = spec.buttons;
    const grid = spec.grid || null, skip = grid ? grid.n : 0, n = spec.buttons.length - skip;
    const buttons = spec.buttons.map((b, i) => {
      if (i < skip) { const c = this.button(b.face.replace(/_/g, "__"), () => this.doButton(b), "", b.label); if (b.mark) c.get_style_context().add_class("found"); c.get_child().set_line_wrap(true); return c; }
      const w = this.button((b.desc ? b.label + " (" + b.desc + ")" : b.label).replace(/_/g, "__"), () => this.doButton(this.goes[i]), "", b.label + (b.desc ? ", " + b.desc : "") + ", " + (i - skip + 1) + " of " + n); w.get_child().set_xalign(0); w.get_child().set_line_wrap(true); return w; });
    let art = null;
    if (spec.picture && this.settings.pictures) { art = new Gtk.DrawingArea({ height_request: 170, hexpand: true }); art.connect("draw", (w, cr) => { NS.drawScene(spec.picture, cairoPen(cr), w.get_allocated_width(), w.get_allocated_height()); cr.$dispose(); return false; }); this.name(art, " "); }
    let table = null; if (grid) { table = new Gtk.Grid({ row_spacing: 4, column_spacing: 4, column_homogeneous: true }); for (let i = 0; i < skip; i++) { buttons[i].set_hexpand(true); table.attach(buttons[i], i % grid.cols, Math.floor(i / grid.cols), 1, 1); } }
    const first = buttons[spec.focus || 0] || buttons[0];
    this.page(spec.id || here[0], spec.title, [art].concat(spec.lines.length || spec.place ? text : null, table, buttons.slice(skip)), first);
    this.menu = buttons; this.grid = grid; this.hint = spec.hint || null; this.textBox = text; this.turn = spec.turn || null; this.place = spec.place || "";
    this.backFn = spec.back ? () => this.open(...spec.back) : spec.backAct ? () => this.job(spec.backAct) : null;
    if (spec.ambience) this.audio.music(spec.ambience);
    if (spec.sound) this.audio.play(spec.sound);
    if (spec.sayWait && this.settings.sounds) this.speaker.stop();
    // Then the first button, which already has the focus, unless a screen reader says it.
    const said = spec.say.slice(); this.last = said; if (this.turn) this.turnSaid = said;
    this.later(this.settings.sounds ? spec.sayWait : 0, () => { this.say(said, true); if (this.settings.speech && this.settings.speakMenus && first.has_focus && !grid && !spec.quiet) this.speak([["narrator", Atk.Object.prototype.get_name.call(first.get_accessible()) + "."]], false); });
  }
  fill(box, spec) { for (const c of box.get_children()) box.remove(c); for (const l of (spec.place ? [spec.place] : []).concat(spec.lines)) { const w = this.label(l); w.set_selectable(true); w.set_can_focus(false); box.pack_start(w, false, false, 0); } box.show_all(); }
  // The voice has read a page of a story to its end. The buttons and the focus stay, so a screen reader does not talk over the story.
  turnPage() {
    const go = this.turn; if (!go || this.pageId !== "story") return;
    if (go[0] !== "story") { this.open(...go); return; }
    const spec = NS.PAGES.story(this.save(), go[1], go[2], true); this.persist(); this.here = go; this.goes = spec.buttons; this.turn = spec.turn; this.place = spec.place; this.backFn = () => this.open(...spec.back);
    this.fill(this.textBox, spec); const top = this.stack.get_visible_child().get_vadjustment(); top.set_value(0);
    this.last = this.turnSaid = spec.say; this.say(spec.say, false);
  }
  // A page may hold back its sound or its words, so they do not talk over each other. Leaving the page stops both.
  later(ms, fn) { if (!ms) { fn(); return; } const n = this.pageCount; GLib.timeout_add(GLib.PRIORITY_DEFAULT, ms, () => { if (n === this.pageCount) fn(); return false; }); }
  open(name, ...args) { if (name === "home") this.homePage(); else this.show(NS.PAGES[name](this.save(), ...args), [name, ...args]); }
  job(name) { if (name === "account") this.accountPage(); else if (name === "settings") this.settingsPage(); else if (name === "quit") this.win.close(); else this.signInPage(); }
  doButton(b) { if (b.act) this.job(b.act); else if (b.go[0] === "home") this.homePage(); else this.open(...b.go); }
  // Up and Down in a menu, around at the ends.
  move(step, to) {
    const m = this.menu, at = m.indexOf(this.win.get_focus()); let i = to !== undefined ? to : at < 0 ? 0 : at + step;
    if (i < 0 || i >= m.length) { i = (i + m.length) % m.length; this.audio.play("wrap"); }
    m[i].grab_focus();
  }
  // The arrows in a grid. Up and Down leave it at the bottom, for the buttons below, and come back.
  moveGrid(key) {
    const m = this.menu, G = this.grid, at = m.indexOf(this.win.get_focus()), end = m.length - G.n; let to;
    if (at < 0) to = 0;
    else if (at >= G.n) { if (key === "Up") to = at > G.n ? at - 1 : G.n - G.cols; else if (key === "Down") to = at + 1; else return; }
    else if (key === "Left" || key === "Right") { const row = Math.floor(at / G.cols) * G.cols, w = Math.min(G.cols, G.n - row), c = at - row + (key === "Left" ? -1 : 1); if (c < 0 || c >= w) this.audio.play("wrap"); to = row + (c + w) % w; }
    else { to = at + (key === "Up" ? -G.cols : G.cols); if (to >= G.n) to = G.n; }
    if (to < 0) { this.audio.play("wrap"); to = m.length - 1; } else if (to >= m.length) { this.audio.play("wrap"); to = 0; }
    if (end >= 0) m[to].grab_focus();
  }
  inCase() { const s = this.save(); return this.signedIn && s.cur && !s.games[s.cur].solved && NS.isCasePage(this.pageId); }
  homePage(greet) { this.show(NS.PAGES.home(this.save(), this.user, greet), ["home"]); this.backFn = null; }
  // ---- sign in
  nameTaken(n, except) { return Object.keys(this.store.users).some(k => k !== except && k.toLowerCase() === n.toLowerCase()); }
  badName(n, except) { return !n ? "Please type a name first." : n === "__proto__" || n.length > 40 ? "Please choose a shorter name." : this.nameTaken(n, except) ? "There is already a player called " + n + ". Choose another name, or sign in as " + n + "." : ""; }
  problem(text, entry) { this.audio.play("wrong"); this.say(text, true); if (entry) { this.quiet = true; entry.grab_focus(); this.quiet = false; } }
  signInPage(first) {
    this.signedIn = false; this.user = null; this.audio.music("theme");
    const names = Object.keys(this.store.users).sort((a, b) => (b === this.store.last) - (a === this.store.last) || a.localeCompare(b));
    const people = names.map(n => this.plain("Play as " + n, () => this.signIn(n), (this.store.users[n].salt ? "Has a password. " : "") + NS.plural(NS.totalSolved(NS.fixSave(this.store.users[n].save)), "case") + " solved"));
    const fresh = this.button("_New player", () => this.newPlayerPage(), "Make a player to save your progress"), how = names.length ? "Choose your name to sign in, make a new player, or play as a guest." : "Make a new player to save your progress, or play as a guest.";
    this.page("signin", "Welcome to " + NAME, [this.label(NS.WELCOME), this.label(how), ...people, fresh, this.button("Play as a _guest", () => this.useProfile(null), "Nothing is saved"), this.button("_Help", () => this.helpPage()), this.button("_Quit", () => this.quit())], people[0] || fresh);
    this.say((first ? NAME + ". " + NS.WELCOME + " " : "") + how + " Use Tab or the arrow keys to move, and Enter to choose.", !first);
  }
  signIn(name) {
    const u = this.store.users[name]; if (!u.salt) { this.useProfile(name); return; }
    const [box, e] = this.entry("_Password:", true);
    const go = () => { if (hashPin(e.get_text(), u.salt) === u.hash) this.useProfile(name); else { e.set_text(""); this.problem("That password is not right. Try again.", e); } };
    e.connect("activate", go);
    this.page("password", "Password for " + name, [box, this.button("_Sign in", go), this.button("_Back", () => this.signInPage())], e); this.backFn = () => this.signInPage();
    this.say("Type the password for " + name + ", then press Enter.", true);
  }
  newPlayerPage(keepGuest) {
    const [nb, nm] = this.entry("Your _name:"), [pb, pin] = this.entry("_Password (you can leave it empty):", true), [pb2, pin2] = this.entry("_Type the password again:", true); nm.set_max_length(40);
    const back = () => this.signedIn ? this.accountPage() : this.signInPage();
    const go = () => {
      const n = nm.get_text().trim().replace(/\s+/g, " "), err = this.badName(n);
      if (err) { this.problem(err, nm); return; }
      if (pin.get_text() !== pin2.get_text()) { this.problem("The two passwords are not the same.", pin); return; }
      const salt = pin.get_text() ? GLib.uuid_string_random() : "";
      this.store.users[n] = { salt: salt, hash: salt ? hashPin(pin.get_text(), salt) : "", settings: keepGuest ? this.settings : fillSettings({}), save: keepGuest ? this.guestSave : NS.newSave() };
      this.useProfile(n, true);
    };
    for (const e of [nm, pin, pin2]) e.connect("activate", go);
    this.page("newplayer", "New player", [this.label("Your progress is saved on this computer only. If you forget a password, it cannot be found again."), nb, pb, pb2, this.button("_Make my player", go), this.button("_Back", back)], nm); this.backFn = back;
    this.say("New player. Type your name. A password is only needed if you want one. Then press Enter.", true);
  }
  changeNamePage() {
    const [nb, nm] = this.entry("New _name:"); nm.set_max_length(40); nm.set_text(this.user);
    const go = () => {
      const n = nm.get_text().trim().replace(/\s+/g, " "); if (n === this.user) { this.accountPage(); return; }
      const err = this.badName(n, this.user); if (err) { this.problem(err, nm); return; }
      this.store.users[n] = this.store.users[this.user]; delete this.store.users[this.user]; this.store.last = this.user = n; this.persist(); this.accountPage("Your name is now " + n + ".");
    };
    nm.connect("activate", go);
    this.page("rename", "Change my name", [nb, this.button("_Use this name", go), this.button("_Back", () => this.accountPage())], nm); this.backFn = () => this.accountPage();
    this.say("Type your new name, then press Enter.", true);
  }
  useProfile(name, fresh) {
    this.user = name; this.signedIn = true;
    if (name) { const u = this.store.users[name]; u.settings = fillSettings(u.settings); u.save = NS.fixSave(u.save); this.settings = u.settings; this.store.last = name; this.persist(); }
    else { this.settings = fillSettings({}); this.guestSave = NS.newSave(); }
    NS.setOptions(this.settings); this.audio.settings = this.settings; this.audio.refreshMusic(); this.applyStyle(); this.audio.play("hello");
    this.homePage(name ? (fresh ? "Welcome, " + name + "!" : "Welcome back, " + name + "!") : "Hello, guest! Your progress will not be saved.");
  }
  // ---- account, settings, help
  accountPage(note) {
    const items = []; let text;
    if (this.user) {
      text = "You are signed in as " + this.user + ". Your progress saves by itself.";
      items.push(this.button("_Save now", () => { this.persist(); this.audio.play("find"); this.say("Saved!", true, true); }), this.button("Change my _name", () => this.changeNamePage()), this.button("_Change my password", () => this.passwordPage()), this.button("S_witch player", () => this.signInPage()), this.button("_Make a new player", () => this.newPlayerPage()));
    } else {
      text = "You are playing as a guest, so nothing is saved yet. Make a player to keep your progress.";
      items.push(this.button("_Make a player and keep my progress", () => this.newPlayerPage(true)), this.button("Sign _in", () => this.signInPage()));
    }
    items.push(this.button("_Back", () => this.homePage()));
    this.page("account", "Sign in and save progress", [this.label(text), ...items], items[0]); this.backFn = () => this.homePage();
    this.say((note ? note + " " : "") + "Sign in and save progress. " + text, true);
  }
  passwordPage() {
    const u = this.store.users[this.user];
    const [ob, old] = this.entry("_Old password:", true), [pb, pin] = this.entry("_New password (empty for none):", true), [pb2, pin2] = this.entry("_Type the new password again:", true);
    const ok = this.button("C_hange password", () => {
      if (u.salt && hashPin(old.get_text(), u.salt) !== u.hash) { this.audio.play("wrong"); this.say("The old password is not right.", true); return; }
      if (pin.get_text() !== pin2.get_text()) { this.audio.play("wrong"); this.say("The two new passwords are not the same.", true); return; }
      u.salt = pin.get_text() ? GLib.uuid_string_random() : ""; u.hash = u.salt ? hashPin(pin.get_text(), u.salt) : "";
      saveStore(this.store); this.accountPage(u.salt ? "Your new password is saved." : "Your password is removed.");
    });
    this.page("password2", "Change my password", (u.salt ? [ob] : []).concat([pb, pb2, ok, this.button("_Back", () => this.accountPage())]), u.salt ? old : pin); this.backFn = () => this.accountPage();
    this.say("Change your password. " + (u.salt ? "Type your old password first." : "Type a new password, twice."), true);
  }
  settingsPage() {
    const st = this.settings, back = () => this.homePage();
    const check = (label, key, after) => { const c = Gtk.CheckButton.new_with_mnemonic(label); c.set_active(!!st[key]); this.name(c, label.replace(/_/g, "")); c.connect("toggled", () => { st[key] = c.get_active(); this.persist(); if (after) after(); this.audio.play("click"); }); return c; };
    const scale = (label, key, lo, hi, after) => { const box = new Gtk.Box({ spacing: 8 }), sc = Gtk.Scale.new_with_range(Gtk.Orientation.HORIZONTAL, lo, hi, 5); sc.set_value(st[key]); sc.set_hexpand(true);
      const l = Gtk.Label.new_with_mnemonic(label); l.set_mnemonic_widget(sc); this.name(sc, label.replace(/_/g, "").replace(/:$/, ""));
      sc.connect("value-changed", () => { st[key] = Math.round(sc.get_value()); this.persist(); if (after) after(); }); box.pack_start(l, false, false, 0); box.pack_start(sc, true, true, 0); return box; };
    const pick = (label, key, table) => { const names = Object.keys(table); return this.combo(label, names.map(n => n + ": " + table[n]), names.indexOf(st[key]), v => { st[key] = names[v]; NS.setOptions(st); this.persist(); this.say(names[v] + ". " + table[names[v]] + ".", true); }); };
    const [dbox, combo] = pick("_Difficulty:", "difficulty", NS.DIFFICULTY), [bbox] = pick("How much is _said:", "verbosity", NS.VERBOSITY);
    const who = Object.keys(NS.SDAVoice.VOICES), [vbox] = this.combo("The st_oryteller:", who.map(k => NS.SDAVoice.VOICES[k]), who.indexOf(st.voice), v => { st.voice = who[v]; this.persist(); this.say("Hello, my name is " + NS.SDAVoice.VOICES[st.voice].split(",")[0] + ". I will tell you the story.", true); });
    this.page("settings", "Settings", [dbox, bbox,
      check("The app's own _voice", "speech", () => { if (!st.speech) this.speaker.stop(); }), vbox, check("Read _buttons aloud as I move", "speakMenus"), scale("Voice s_peed:", "rate", 90, 300), scale("Voice volum_e:", "voiceVolume", 10, 100, () => this.speaker.volume()),
      check("Sound _effects", "sounds"), scale("Effects _volume:", "effectsVolume", 0, 100), check("_Background sound: rain, clocks and jazz", "music", () => this.audio.refreshMusic()), scale("Rain and clocks vol_ume:", "musicVolume", 0, 100, () => this.audio.musicVolume()), check("Soft _jazz", "jazz", () => this.audio.jazz()), scale("Ja_zz volume:", "jazzVolume", 0, 100, () => this.audio.jazz()),
      check("Show p_ictures", "pictures"), check("_Large text", "large", () => this.applyStyle()), check("_High contrast", "contrast", () => this.applyStyle()),
      this.label(this.user ? "Settings are saved for " + this.user + "." : "You are a guest: settings are not saved."), this.button("_Back", () => back())], combo); this.backFn = back;
    this.say("Settings. Difficulty of the hints, how much is said, voice, sounds, pictures and text size. Use Tab to move. Press Escape when you are done.", true);
  }
  helpPage() {
    const from = this.inCase() ? ["place"] : this.pageId === "pz" ? ["pz"] : null; this.show(NS.PAGES.help(this.save(), !this.signedIn), ["help"]);
    if (from) { this.backFn = () => this.open(...from); this.menu[0].connect("clicked", () => this.open(...from)); }
  }
  whereText() { return NS.whereAmI(this.save(), this.title, this.pageId) + (this.place ? " " + this.place + "." : ""); }
  // ---- keys
  keyName(ev) { return Gdk.keyval_name(ev.get_keyval()[1]) || ""; }
  onKey(ev) {
    const name = this.keyName(ev), st = this.settings;
    if (name === "F1") { if (this.pageId !== "help") this.helpPage(); return true; }
    if (name === "F2") { st.speech = !st.speech; this.persist(); if (!st.speech) this.speaker.stop(); this.speaker.say(st.speech ? "Voice on." : "Voice off.", true, st.rate); return true; }
    if (name === "F3") { st.sounds = !st.sounds; this.persist(); this.say(st.sounds ? "Sound effects on." : "Sound effects off.", true); return true; }
    if (name === "F4") { st.music = !st.music; this.persist(); this.audio.refreshMusic(); this.say(st.music ? "Background sound on." : "Background sound off.", true); return true; }
    if (name === "Escape") {
      this.speaker.stop(); if (this.backFn) this.backFn();
      return true;
    }
    const mods = ev.get_state()[1], ctrl = !!(mods & Gdk.ModifierType.CONTROL_MASK), alt = !!(mods & (Gdk.ModifierType.MOD1_MASK | Gdk.ModifierType.SUPER_MASK));
    if (ctrl && /^[sS]$/.test(name)) { this.persist(); this.audio.play("find"); this.say(this.user ? "Saved." : "You are a guest. Make a player to save: Sign in and save progress, in the main menu.", true, true); return true; }
    if (ctrl || alt || this.win.get_focus() instanceof Gtk.Entry) return false;
    const arrow = /^(?:KP_)?(Up|Down|Left|Right)$/.exec(name);
    if (this.menu && this.grid && arrow) { this.moveGrid(arrow[1]); return true; }
    if (name === "F5") { if (this.last) this.say(this.last, true); return true; }
    if (this.menu) {
      if (name === "Down" || name === "KP_Down") { this.move(1); return true; }
      if (name === "Up" || name === "KP_Up") { this.move(-1); return true; }
      if (name === "Home") { this.move(0, 0); return true; }
      if (name === "End") { this.move(0, this.menu.length - 1); return true; }
      if (!this.grid && /^(KP_)?[0-9]$/.test(name)) { const b = this.menu[(+name.slice(-1) + 9) % 10]; if (b) b.clicked(); else this.audio.play("wrong", 0, 0.5); return true; }
    }
    if (!this.signedIn && !/^[rRwWpP]$/.test(name)) return false;
    if (name === "bracketleft" || name === "bracketright") { st.rate = Math.max(90, Math.min(300, st.rate + (name === "bracketleft" ? -15 : 15))); this.persist(); this.say("Voice speed " + Math.round(st.rate / 1.65) + " percent.", true, true); return true; }
    if (!/^[a-zA-Z]$/.test(name)) return false;
    const k = name.toLowerCase();
    if (k === "r") { if (this.last) this.say(this.last, true); return true; }
    // P: stop for a moment, and go on. If something else was said in between, the page begins again.
    if (k === "p") { if (this.speaker.busy()) this.speaker.pause(); else if (this.last) this.say(this.last, true); return true; }
    if (k === "w") { this.say(this.whereText(), true, true); return true; }
    if (k === "j") { st.jazz = !st.jazz; this.persist(); this.audio.jazz(); this.say(st.jazz ? (st.music ? "Jazz on." : "Jazz on, but background sound is off. Press F4 to hear it.") : "Jazz off.", true, true); return true; }
    if (k === "v") { const V = Object.keys(NS.VERBOSITY); st.verbosity = V[(V.indexOf(st.verbosity) + 1) % V.length]; NS.setOptions(st); this.persist(); this.say(st.verbosity + ": " + NS.VERBOSITY[st.verbosity] + ".", true, true); return true; }
    if (k === "h" && this.hint) { this.open(...this.hint); return true; }
    if (/^[hnt]$/.test(k)) { if (this.inCase()) this.open({ h: "hint", n: "notebook", t: "think" }[k]); else this.say("That key works during a case.", true, true); return true; }
    return false;
  }
  quit() { this.audio.stopAll(); this.speaker.close(); this.persist(); this.win.destroy(); }
}

// A check for tests: play the whole case with the real window on a hidden screen, by keys and buttons, then quit.
function selfTest(w) {
  const fail = m => { printerr("SELFTEST FAIL " + m); System.exit(3); };
  const settle = () => { while (Gtk.events_pending()) Gtk.main_iteration(); }; let n = 0;
  const label = b => Atk.Object.prototype.get_name.call(b.get_accessible());
  const press = text => { settle(); const b = w.menu.find(b => label(b).startsWith(text)); if (!b) fail("no button " + text + " on " + w.title); b.clicked(); settle(); n++; };
  try {
    w.store.users["Test Person"] = { salt: "s", hash: hashPin("pw", "s"), settings: {}, save: NS.newSave() }; w.useProfile("Test Person");
    // The menu goes around, and every button says its place in the menu.
    settle(); w.move(-1); if (w.win.get_focus() !== w.menu[w.menu.length - 1]) fail("no wrap up"); w.move(1); if (w.win.get_focus() !== w.menu[0]) fail("no wrap down");
    w.menu.forEach((b, i) => { if (!label(b).endsWith((i + 1) + " of " + w.menu.length)) fail("no count: " + label(b)); });
    const playCase = (c, begin) => {
      for (const t of begin) press(t); press("Start this case"); press("Begin");
      const g = () => w.save().games[c.id], know = l => l.find(x => g().clues.includes(x) || g().said.includes(x));
      const topic = id => { for (const p in c.people) for (const t of c.people[p].topics) if (t.id === id) return [p, t.name]; };
      const choose = id => { if (c.clues[id]) { press("Clues"); press(c.clues[id].name); } else { const [p, t] = topic(id); press("What " + c.people[p].name + " said"); press(t); } };
      for (let i = 0; i < 100; i++) {
        const s = NS.nextStep(c, g()); w.open("place"); settle(); if (s.kind === "accuse") break;
        if (s.place && s.place !== g().loc) { press("Go somewhere else"); press(c.places[s.place].name); }
        if (s.kind === "look") { press("Examine something"); press(c.things[s.thing].name); } else if (s.kind === "ask") { press("Talk to"); press(c.people[s.person].name); press(topic(s.topic)[1]); }
        else { const q = c.questions.find(q => q.id === s.q); press("Think it over"); press(q.ask); press(q.answers[q.right]); choose(know(q.proof[0])); choose(know(q.proof[1])); if (w.title !== "That fits!") fail("link " + q.id + " " + w.title); }
      }
      return () => { w.open("place"); press("Name the culprit"); press(c.people[c.accuse.who].name); press(c.accuse.how.answers[c.accuse.how.right]); press(c.accuse.why.answers[c.accuse.why.right]); for (const p of c.accuse.proof) choose(know(p.ok));
        if (w.title !== "Case solved!" || !loadStore().users["Test Person"].save.solved[c.id]) fail("not solved: " + w.title); };
    };
    const c = NS.CASES[0], finish = playCase(c, ["Cases", "The Silent Clock"]);
    for (const p of ["notebook", "timeline", "conclusions", "hint"]) { w.open(p); settle(); } if (!/You are in the/.test(w.whereText())) fail("where: " + w.whereText());
    w.helpPage(); w.backFn(); if (w.pageId !== "place") fail("help did not go back");
    // Saved, and read back from the file.
    const back = loadStore().users["Test Person"].save.games.clock; if (back.clues.length !== 10 || back.ded.length !== c.questions.length) fail("not saved");
    finish();
    // A made case, found through the menus.
    press("Go to the main menu"); playCase(NS.madeCase("g1"), ["Cases", "Next case"])(); if (w.save().lv !== 2) fail("level 2 is not open");
    // Every puzzle game, by its buttons.
    const cell = i => { settle(); w.menu[i].clicked(); settle(); n++; };
    for (const gm of NS.GAMES) {
      w.homePage(); press("Puzzle games"); press(gm.name); press("Play level 1"); const z = w.save().pz, d = NS.puzzle(z); press("Hint");
      if (gm.id === "match") { if (!w.grid) fail("no grid"); d.cards.forEach((a, i) => d.cards.forEach((b, j) => { if (j > i && a[1] === b[1]) { cell(i); cell(j); } })); }
      else if (gm.id === "words") { w.menu[0].grab_focus(); const at = () => w.menu.indexOf(w.win.get_focus()); w.moveGrid("Right"); if (at() !== 1) fail("grid right"); w.moveGrid("Down"); if (at() !== 1 + d.size) fail("grid down"); w.moveGrid("Left"); w.moveGrid("Left"); if (at() !== 2 * d.size - 1) fail("grid wrap"); w.menu[d.size * d.size - 1].grab_focus(); w.moveGrid("Down"); if (at() !== d.size * d.size) fail("grid leave"); w.moveGrid("Up"); if (at() !== d.size * (d.size - 1)) fail("grid back " + at()); for (const x of d.words) { cell(x.from); if (at() !== x.from) fail("grid focus"); cell(x.to); } }
      else if (gm.id === "lock") { for (const x of d.secret) cell(x - 1); }
      else for (const q of d.qs) press(q.right);
      if (w.title !== "You did it!") fail(gm.id + ": " + w.title);
    }
    w.homePage(); press("Famous detectives"); press("Detectives from stories"); press("Sherlock Holmes"); press("Read the whole history"); if (!w.save().read.includes("holmes")) fail("not marked as read"); press("Next detective"); if (w.title !== "Hercule Poirot") fail("next detective: " + w.title);
    // A Sherlock Holmes story: turn a page by hand and by the voice, go back, go on, and come to the end.
    w.homePage(); press("Famous detectives"); press("The Sherlock Holmes stories"); press("The Adventures of"); press("The Red-Headed League"); press("Start the story"); if (!/Page 1 of/.test(w.whereText())) fail("page: " + w.whereText());
    press("Next page"); const button = w.win.get_focus(); w.turnPage(); settle(); const shown = w.textBox.get_children().map(l => l.get_text()), T = NS.tale("redheaded"), should = T.P.slice(...T.pages[2]); if (w.win.get_focus() !== button) fail("the focus moved"); if (!/Page 3 of/.test(w.whereText()) || shown.slice(1).join() !== should.join()) fail("the voice did not turn the page: " + w.whereText());
    press("Page before"); if (!/Page 2 of/.test(w.whereText())) fail("page before: " + w.whereText()); press("Next page"); press("Stop here"); if (loadStore().users["Test Person"].save.marks.redheaded === undefined) fail("the place is not saved");
    w.homePage(); press("Famous detectives"); press("Go on with The Red-Headed League"); if (!/Page 3 of/.test(w.whereText())) fail("go on: " + w.whereText());
    for (let i = 0; w.title !== "The end"; i++) { if (i > 80) fail("the story has no end"); w.turnPage(); settle(); } if (!w.save().heard.includes("redheaded")) fail("not finished");
    w.homePage(); press("Daily quest"); w.homePage(); press("My progress");
    w.homePage(); w.accountPage(); w.settingsPage(); w.changeNamePage(); w.passwordPage(); w.newPlayerPage(true); w.signInPage(); w.signIn("Test Person"); settle();
    print("SELFTEST OK " + n + " buttons pressed, case solved"); w.quit();
  } catch (e) { fail(e + "\n" + e.stack); }
}
// A second check: the real voices and the rain, played into nowhere.
function voiceTest(w) {
  const sp = w.speaker, began = GLib.get_monotonic_time(); let step = 0, held = 0, saidThen = 0;
  w.audio.music("rain");
  GLib.timeout_add(GLib.PRIORITY_DEFAULT, 50, () => {
    const fail = m => { print("VOICE FAILED " + m + " said " + JSON.stringify(sp.said)); w.quit(); return false; };
    if (GLib.get_monotonic_time() - began > 90e6) return fail("too slow, step " + step + " loops " + w.audio.loops);
    if (step === 0 && sp.kind) { if (sp.kind !== "natural") return fail("not Piper"); sp.stop(); sp.said = []; w.speak([["narrator", "The storyteller says a sentence."], ...["w3", "w4", "m3", "m4"].map(x => [x, "A new voice says a sentence."]), ["finch", "Mrs. Finch says a sentence."], ["rosalind", "Rosalind says a sentence."], ["walter", "Mr. Crumb says a sentence."], ["oliver", "Oliver says a sentence."]], false); step = 1; }
    else if (step === 1 && sp.said.length === 9 && (SILENT || w.audio.loops >= 2 && w.audio.jazzLoops >= 2)) { if (sp.failed) return fail(sp.failed + " pieces failed"); step = 2; sp.stop(); sp.said = []; NS.HOLMES.load = () => "The first page ends here.\n# Two\nThe second page.\n# Three\nThe third page is the last one."; w.useProfile(null); w.open("story", "scandal", 0); }
    else if (step === 2 && sp.now) { step = 3; sp.pause(); held = GLib.get_monotonic_time(); saidThen = sp.said.length; }
    else if (step === 3 && GLib.get_monotonic_time() - held > 4e6) { if (sp.said.length !== saidThen || w.pageId !== "story") return fail("did not pause"); sp.pause(); step = 4; }
    else if (step === 4 && w.pageId === "storyend") { const all = sp.said.join(" "); if (!/first page.*second page.*last one/.test(all)) return fail("pages"); print("VOICE OK Piper, nine voices, the rain went around " + w.audio.loops + " times, the jazz " + w.audio.jazzLoops + "; the story paused, went on, and turned its own pages"); w.quit(); return false; }
    return true;
  });
}
const app = new Gtk.Application({ application_id: APP_ID, flags: Gio.ApplicationFlags.FLAGS_NONE });
let main = null;
app.connect("activate", () => {
  if (main) { main.win.present(); return; }
  main = new Win(app);
  if (GLib.getenv("DAZZLING_SLEUTH_VOICETEST")) voiceTest(main);
  if (GLib.getenv("DAZZLING_SLEUTH_SELFTEST")) GLib.timeout_add(GLib.PRIORITY_DEFAULT, 500, () => { selfTest(main); return false; });
});
app.run([System.programInvocationName].concat(ARGV));
