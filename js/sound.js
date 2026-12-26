// The halls sound like real places: the recordings are in ambience/, voices in voice/, cats in purr.js and meow.js.
// The Moon, the storage and small sounds of the buttons are made by code. The Silent Wing is silent on purpose.

// Recordings are large, so every file is loaded only when it is needed
const loaded = {};
const loadScript = (file) => loaded[file] ||= new Promise((done) => {
  const script = document.createElement("script");
  script.src = file;
  script.onload = () => done(true);
  script.onerror = () => { delete loaded[file]; done(false); };   // then the museum goes on without this sound
  document.head.append(script);
});
const AMBIENCE = {};

const Sound = (() => {
  let audio, master, end, noise, room = null, timers = [], beds = [], volume = 1;
  const loudness = () => 1.7 * volume ** 2;             // squared, so that the middle of the slider sounds like the middle

  function start() {
    if (audio) { audio.resume(); return; }
    const Context = window.AudioContext || window.webkitAudioContext;
    if (!Context) return;
    // on an iPhone the sound of a page is otherwise switched off together with the ringer
    try { if (navigator.audioSession) navigator.audioSession.type = "playback"; } catch { /* then the ringer decides */ }
    audio = new Context();
    audio.resume();
    master = audio.createGain();
    master.gain.value = loudness();
    small = matchMedia("(hover: none) and (pointer: coarse)").matches;
    end = small ? forPhones() : master;
    end.connect(audio.destination);
    noise = audio.createBuffer(1, audio.sampleRate * 3, audio.sampleRate);
    const data = noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    loadCat();
  }

  // The speaker of a telephone is small: it cannot play low sounds, and quiet ones get lost.
  // So high sounds are lifted there, and every hall has its own level: deep halls are louder, bright halls are quieter
  const PHONE = { night: 1.1, attic: 0.5, fire: 1.4, rain: 0.45, moon: 1.8, egypt: 0.75, sea: 1.2, cellar: 1, office: 0.55, dino: 0.45, web: 2, minus: 2, yours: 1.6, director: 1.6 };
  let small = false, base = 1;
  function forPhones() {
    const low = audio.createBiquadFilter(), high = audio.createBiquadFilter(), louder = audio.createGain(), limit = audio.createDynamicsCompressor();
    low.type = "highpass"; low.frequency.value = 140;
    high.type = "highshelf"; high.frequency.value = 600; high.gain.value = 9;
    louder.gain.value = 0.95;
    limit.threshold.value = -6; limit.knee.value = 3; limit.ratio.value = 20; limit.attack.value = 0.002; limit.release.value = 0.12;   // nothing gets rough
    master.connect(low).connect(high).connect(louder).connect(limit);
    return limit;
  }

  const gain = (value, to) => { const node = audio.createGain(); node.gain.value = value; node.connect(to); return node; };
  const filter = (type, frequency, to, q = 0.7) => {
    const node = audio.createBiquadFilter();
    node.type = type; node.frequency.value = frequency; node.Q.value = q; node.connect(to);
    return node;
  };
  function tone(frequency, to, type = "sine") {
    const source = audio.createOscillator();
    source.type = type; source.frequency.value = frequency; source.connect(to); source.start();
    return source;
  }
  // a short sound that fades out by itself
  function note(frequency, length, volume, { type = "sine", slide = 1, to = master, after = 0 } = {}) {
    const at = audio.currentTime + after, level = audio.createGain(), source = audio.createOscillator();
    source.type = type;
    source.frequency.setValueAtTime(frequency, at);
    source.frequency.exponentialRampToValueAtTime(frequency * slide, at + length);
    level.gain.setValueAtTime(0.0001, at);
    level.gain.exponentialRampToValueAtTime(volume, at + Math.min(0.02, length / 4));
    level.gain.exponentialRampToValueAtTime(0.0001, at + length);
    source.connect(level).connect(to);
    source.start(at); source.stop(at + length + 0.02);
  }
  function tick(frequency, length, volume, { to = master, after = 0 } = {}) {
    const at = audio.currentTime + after, level = audio.createGain(), source = audio.createBufferSource();
    source.buffer = noise;
    level.gain.setValueAtTime(volume, at);
    level.gain.exponentialRampToValueAtTime(0.0001, at + length);
    source.connect(filter("bandpass", frequency, level, 1.5)); level.connect(to);
    source.start(at, Math.random() * 2, length + 0.02);
  }
  const random = (from, to) => from + Math.random() * (to - from);
  // repeat something at uneven moments until the visitor leaves the hall
  function often(from, to, action) {
    const timer = { id: 0 };
    const again = () => { timer.id = setTimeout(() => { if (audio.state === "running") action(); again(); }, random(from, to) * 1000); };
    again();
    timers.push(timer);
  }

  const ROOMS = {
    moon(to) {                                          // slow chords and a lost signal
      [110, 164.8, 220.6, 277.2].forEach((f, i) => { const level = gain(0.028, to); tone(f, level); tone(0.05 + i * 0.023, gain(0.018, level.gain)); });
      often(5, 10, () => { const f = [880, 987.8, 1318.5][Math.floor(Math.random() * 3)]; for (let i = 0; i < 4; i++) note(f, 0.5, 0.035 / (i * 1.6 + 1), { to, after: i * 0.34 }); });
    },
    minus(to) {                                         // music of a very old lift
      tone(58, gain(0.03, to));
      const tune = [392, 494, 587, 494, 440, 523, 659, 523]; let step = 0;
      often(0.62, 0.62, () => { const f = tune[step % tune.length]; step++; note(f, 0.5, 0.035, { to, type: "triangle" }); if (step % 4 === 1) { note(f / 2, 1.8, 0.03, { to }); note(f * 0.75, 1.8, 0.02, { to }); } });
    },
    yours(to) {                                         // a small music box
      tone(60, gain(0.02, to));
      often(5, 9, () => [784, 988, 1175, 988, 1319].forEach((f, i) => note(f, 0.7, 0.028, { to, after: i * 0.32 })));
    },
    director(to) { this.yours(to); },
    silent() {},
  };

  const decode = (mp3) => audio.decodeAudioData(Uint8Array.from(atob(mp3), (letter) => letter.charCodeAt(0)).buffer);
  function playBuffer(buffer, volume, to) {
    const source = audio.createBufferSource();
    source.buffer = buffer; source.connect(gain(volume, to)); source.start();
    return source;
  }
  // a recorded hall: one long loop and a few sounds that come and go
  async function record(hall, to) {
    if (!await loadScript(`js/ambience/${hall}.js`)) return;
    const { loop, seconds, level, drops } = AMBIENCE[hall];
    const [bed, ...sounds] = await Promise.all([decode(loop), ...drops.map((drop) => Promise.all(drop.sounds.map(decode)))]).catch(() => []);
    if (!bed || room !== to) return;                    // the visitor has already left
    const source = audio.createBufferSource();
    source.buffer = bed; source.loop = true;
    source.loopStart = 0.2; source.loopEnd = 0.2 + seconds;
    source.connect(gain(level, to));
    source.start(0, 0.2 + Math.random() * (seconds - 1));
    drops.forEach((drop, i) => {
      let turn = 0;
      often(drop.from, drop.to, () => playBuffer(sounds[i][drop.inOrder ? turn++ % sounds[i].length : Math.floor(Math.random() * sounds[i].length)], drop.level, to));
    });
    beds.push(source);
  }

  // There is only one purr. Petting again makes it last longer, it never starts a second one on top.
  let purring = null, purrTimer = 0, cat = null, mew = null, mewed = 0;
  function loadCat() {
    const read = (mp3, done) => audio.decodeAudioData(Uint8Array.from(atob(mp3), (letter) => letter.charCodeAt(0)).buffer, done, () => {});
    read(PURR.mp3, (buffer) => { cat = buffer; });
    read(MEOW, (buffer) => { mew = buffer; });
  }
  function meow() {
    if (!mew || audio.currentTime < mewed) return;      // one at a time, like the purr
    mewed = audio.currentTime + mew.duration;
    const source = audio.createBufferSource();
    source.buffer = mew; source.connect(gain(0.3, master)); source.start();
  }
  // The audio guide speaks: a few recordings, one after another. Tells how many seconds it takes, or 0 when there is nothing to hear
  let speech = [], turn = 0;
  // tone: "old" is the headphones of the audio guide, "phone" is a telephone, otherwise the cat speaks for himself
  function speak(parts, tone) {
    shutUp();
    const mine = turn;
    return Promise.all(parts.map(decode)).then((buffers) => {
      if (mine !== turn) return 0;                      // the visitor has already walked on
      const old = tone === "old" ? filter("highpass", 380, filter("lowpass", 3000, gain(0.44, master), 1), 1)
        : tone === "phone" ? filter("highpass", 520, filter("lowpass", 2300, gain(0.5, master), 1.2), 1) : gain(0.4, master);
      let at = audio.currentTime + 0.05;
      speech = buffers.map((buffer) => {
        const source = audio.createBufferSource();
        source.buffer = buffer; source.connect(old); source.start(at);
        at += buffer.duration;
        return source;
      });
      speech[speech.length - 1].onended = shutUp;
      if (room) room.gain.setTargetAtTime(base * 0.45, audio.currentTime, 0.2);   // the hall is a little quieter meanwhile
      return at - audio.currentTime;
    }).catch(() => 0);
  }
  function shutUp() {
    turn++;
    if (!speech.length) return;
    speech[speech.length - 1].onended = null;
    speech.forEach((source) => source.stop());
    speech = [];
    if (room) room.gain.setTargetAtTime(base, audio.currentTime, 0.4);
  }
  function purr() {
    if (!cat) return;
    if (!purring) {
      const source = audio.createBufferSource();
      purring = gain(0, master);
      source.buffer = cat;
      source.loop = true;                               // the recording repeats itself after PURR.seconds
      source.loopStart = 0.1; source.loopEnd = 0.1 + PURR.seconds;
      source.connect(purring);
      source.start(0, 0.1 + Math.random() * 5);
    }
    clearTimeout(purrTimer);
    purring.gain.setTargetAtTime(0.6, audio.currentTime, 0.2);
    purrTimer = setTimeout(hush, 2200);
  }
  function hush() {
    clearTimeout(purrTimer);
    if (purring) purring.gain.setTargetAtTime(0, audio.currentTime, 0.45);
  }

  function leave() {
    hush(); shutUp();
    timers.forEach((timer) => clearTimeout(timer.id));
    timers = [];
    if (!room) return;
    const old = room;
    old.gain.setTargetAtTime(0, audio.currentTime, 0.15);
    const quiet = beds; beds = [];
    setTimeout(() => { quiet.forEach((source) => source.stop()); old.disconnect(); }, 1200);
    room = null;
  }

  return {
    get level() { return end; },
    wake() { if (audio && room && audio.state !== "running") audio.resume(); },
    on(hall) {
      start();
      if (!audio) return;
      leave();
      room = audio.createGain();
      room.gain.value = 0;
      base = small ? PHONE[hall] || 1 : 1;
      room.gain.setTargetAtTime(base, audio.currentTime + 0.05, 0.5);
      room.connect(master);
      if (ROOMS[hall]) ROOMS[hall](room); else record(hall, room);
    },
    volume(value) { volume = value; if (audio) master.gain.setTargetAtTime(loudness(), audio.currentTime, 0.03); },
    off() { if (audio) { leave(); setTimeout(() => { if (!room) audio.suspend(); }, 700); } },
    sleep(hidden) { if (audio && room) hidden ? audio.suspend() : audio.resume(); },
    speak(parts, quiet, tone) { return !audio || quiet || !parts.length ? Promise.resolve(0) : speak(parts, tone); },
    shutUp,
    // small sounds. "quiet" is true in the Silent Wing and when the sound is off
    play(name, quiet, number = 0) {
      if (!audio || quiet) return;
      if (name === "lamp") { tick(1800, 0.02, 0.35); tick(700, 0.03, 0.25, { after: 0.02 }); }
      if (name === "touch") { const f = 220 * 2 ** ([0, 3, 5, 7, 10, 12][number % 6] / 12); note(f, 0.14, 0.12, { type: "triangle", slide: 1.4 }); }
      if (name === "stamp") { tick(180, 0.12, 0.9); [523, 659, 784].forEach((f, i) => note(f, 0.22, 0.07, { type: "triangle", after: 0.12 + i * 0.1 })); }
      if (name === "paper") { tick(2600, 0.09, 0.22); tick(3400, 0.12, 0.16, { after: 0.08 }); }
      if (name === "ring" || name === "camera") loadScript("js/ambience/phone.js").then((ok) => ok && decode(AMBIENCE.phone[name]).then((buffer) => { if (audio.state === "running") playBuffer(buffer, name === "ring" ? 0.3 : 0.35, master); }));
      if (name === "no") note(160, 0.28, 0.12, { type: "square", slide: 0.8 });
      if (name === "key") note(620 + number * 40, 0.07, 0.06, { type: "square" });
      if (name === "wipe") { tick(3200, 0.08, 0.2); tick(3800, 0.1, 0.16, { after: 0.09 }); }
      if (name === "award") [659, 880].forEach((f, i) => note(f, 0.16, 0.05, { type: "triangle", after: i * 0.09 }));
      if (name === "purr") purr();
      if (name === "meow") meow();
    },
  };
})();
