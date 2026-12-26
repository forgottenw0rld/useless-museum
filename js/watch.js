// The guard watches the visitor and writes everything down. The report stays in this browser and is never sent anywhere.

const did = (what) => { state.did[what] = (state.did[what] || 0) + 1; return state.did[what]; };
const clock = () => new Date().toTimeString().slice(0, 5);
// lines with the same key replace each other while nothing else has happened: the number in them grows
function note(text, key) {
  const last = state.log[state.log.length - 1];
  if (last && key && last.key === key) { last.text = text; last.at = clock(); }
  else if (last && last.text === text) { last.n++; last.at = clock(); }
  else state.log.push({ at: clock(), text, n: 1, key });
  if (state.log.length > 80) state.log.shift();
  save();
}
const again = ({ n }) => n === 1 ? "" : n === 2 ? " Again." : n === 3 ? " And again." : ` ${n} times by now.`;

// Something the guard says about you. He does not do it more often than every nine seconds, and never over the audio guide
let lastRemark = -99;
function remark(id, words = {}, always = false) {
  const t = seconds();
  if (!inside || covered() || !$("#caption").hidden || (!always && t - lastRemark < 9)) return;
  lastRemark = t;
  const text = REMARKS[id][0].replace(/\{(\w+)\}/g, (all, name) => words[name]);
  awake = t + 3;
  say(text, 2600 + text.length * 40);
  voice(id);
}
async function voice(id, tone) {
  if (mute() || !await loadScript("js/voice/remarks.js")) return 0;
  return Sound.speak([VOICE_SAYS[id]], mute(), tone);
}

// --- useless achievements

const toasts = [];
function award(id) {
  if (state.awards[id]) return;
  state.awards[id] = clock();
  save();
  toasts.push(AWARDS[id]);
  if (toasts.length === 1) toast();
  if (allDone() && !state.director) appoint();
}
async function toast() {
  while (toasts.length) {
    $("#toast span").textContent = toasts[0];
    $("#toast").hidden = false;
    Sound.play("award", mute());
    await wait(3600);
    $("#toast").hidden = true;
    await wait(250);
    toasts.shift();
  }
}

// --- what is noticed

let lastInput = seconds(), arrived = seconds(), idleSaid = false;
for (const name of ["pointermove", "pointerdown", "keydown", "wheel", "touchstart"]) addEventListener(name, () => {
  lastInput = seconds();
  if (idleSaid) { idleSaid = false; note("Subject is a visitor again."); }
}, { passive: true });

let ways = 0, waysAt = 0, fast = 0, lastSpot = null;
addEventListener("pointermove", (event) => {            // running
  const finger = event.pointerType === "touch";           // a finger is slower than a mouse
  if (!finger && event.buttons) { lastSpot = null; return; }
  const t = seconds();
  if (lastSpot) ways += Math.hypot(event.clientX - lastSpot[0], event.clientY - lastSpot[1]);
  lastSpot = [event.clientX, event.clientY];
  if (t - waysAt < 0.3) return;
  fast = ways / (t - waysAt) > (finger ? 1500 : 3800) && t - waysAt < 0.6 ? fast + 1 : 0;
  ways = 0; waysAt = t;
  if (fast === 3 && !covered() && inside) {
    remark(did("run") % 2 ? "run" : "runAgain");
    note("Subject was running in the museum."); award("run");
  }
}, { passive: true });

const knocks = [];
function knock() {                                      // nine touches in three seconds
  const t = seconds();
  knocks.push(t);
  while (t - knocks[0] > 3) knocks.shift();
  if (knocks.length < 9) return false;
  knocks.length = 0;
  note(`Subject touched ${now().title} nine times without breathing in.`);
  award("nine"); remark("nine", {}, true);
  return true;
}

const count = (n, one) => `${n} ${one}${n === 1 ? "" : "s"}`;
const span = (s) => s < 60 ? count(s, "second") : s < 3600 ? count(Math.floor(s / 60), "minute") : count(Math.floor(s / 3600), "hour");
const exact = (s) => s < 60 ? `${count(s, "second")}. Exactly` : s < 3600 ? `${count(Math.floor(s / 60), "minute")} and ${count(s % 60, "second")}` : `${count(Math.floor(s / 3600), "hour")} and ${count(Math.floor(s / 60) % 60, "minute")}`;
let leftAt = 0;
document.addEventListener("visibilitychange", () => {    // another tab
  if (document.hidden) { leftAt = Date.now(); return; }
  const gone = Math.round((Date.now() - leftAt) / 1000);
  lastInput = arrived = seconds();
  if (!inside || !leftAt || gone < 8) return;
  note(`Subject left for ${span(gone)}. I was not worried. ${exact(gone)}.`);
  award("away"); setTimeout(() => remark("away", { time: span(gone), exact: exact(gone) }, true), 500);
});

let width = innerWidth, widthTimer = 0;
addEventListener("resize", () => {                       // the walls move with the window
  clearTimeout(widthTimer);
  widthTimer = setTimeout(() => {
    const change = innerWidth - width;
    if (Math.abs(change) < 70) return;
    width = innerWidth;
    if (!inside || covered()) return;
    if (change < 0) { if (!calm.matches) squeeze = seconds() + 2.8; note("Subject made the museum narrower. I held the wall."); award("squeeze"); remark("narrow", {}, true); }
    else { note("Subject gave the museum back."); remark("wide"); }
  }, 220);
});

function flash() {
  Sound.play("camera", mute());
  if (calm.matches) return;
  $("#flash").classList.remove("on"); void $("#flash").offsetWidth; $("#flash").classList.add("on");
}
$("#museum").addEventListener("contextmenu", (event) => {   // the pictures in the windows can still be saved with the right button
  event.preventDefault();
  if (!inside) return;
  flash();
  remark(did("photo") % 2 ? "photo" : "photoAgain", {}, true);
  note("Subject took a photograph. I was not ready."); award("photo");
});
$("#museum").addEventListener("copy", () => { flash(); note("Subject copied a sign. The words are still there."); remark("copy", {}, true); });

let over = 0;                                            // almost touching
$("#touch").addEventListener("pointerenter", () => { over = seconds(); });
$("#touch").addEventListener("pointerleave", (event) => {   // a finger has to slide off the button first
  if (event.pointerType === "touch" && $("#touch").contains(document.elementFromPoint(event.clientX, event.clientY))) return;
  if (!over || seconds() - over < 0.7 || !inside) return;
  over = 0;
  note(`Subject thought about touching ${now().title}.`);
  award("almost"); if (did("almost") % 3 === 1) remark("almost");
});

setInterval(() => {                                      // once a second
  if (!inside || document.hidden || covered() || busy) return;
  const t = seconds();
  state.time++;
  if (state.time % 15 === 0) { state.last = Date.now(); save(); }
  ringing(t);
  if (now().id === "jar" && t - arrived > 60) { if (!state.awards.jar) note("Subject looked at an empty jar for a minute."); award("jar"); }
  if (t - lastInput > 60 && !idleSaid) {
    idleSaid = true; did("still");
    note("Subject has not moved for a minute. Subject has become an exhibit.");
    award("still"); remark("still", {}, true);
  }
}, 1000);

// --- the museum remembers when you were here

// Things done before there were achievements count too: the cap, the letters and the rest are already in the visitor's pocket
function catchUp() {
  const earned = { cap: state.cap || state.pets >= 50, letters: reunited(), gift: state.gifts.length > 0, below: state.below, phone: state.calls > 0,
    backs: state.backs.length >= 10, press: !!state.gone || state.returned, ticket: !!state.name, cat: state.did.cat >= 10 };
  for (const id in earned) if (earned[id]) award(id);
}

let greeting = null;
const today = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
function remember() {
  const hours = state.last ? (Date.now() - state.last) / 36e5 : -1, days = Math.floor(hours / 24);
  state.visits++;
  if (state.fishDay !== today()) { state.fishDay = today(); giveFish(); }
  if (days >= 21) greeting = ["long"];
  else if (days >= 2) greeting = ["days", { n: days }];
  else if (hours >= 0.5) greeting = ["soon"];
  else if (SEASON && state.party !== today()) greeting = ["party"];
  if (greeting?.[0] === "party") state.party = today();
  note(state.visits === 1 ? "A new subject came in. It took a ticket. Everybody takes a ticket." : days >= 1 ? `Subject is back after ${count(days, "day")}. I pretended to be asleep.` : `Subject is back. Visit number ${state.visits}.`);
  if (midnight()) { note("Subject came after midnight. So did everything else."); award("night"); }
  ART.counter = numberPlate(state.visits);
  catchUp();
}
function greet() {                                       // instead of the usual words, once for every visit
  if (!greeting) return false;
  const [id, words] = greeting;
  greeting = null;
  remark(id, words, true);
  return true;
}
addEventListener("pagehide", () => { if (inside) { state.last = Date.now(); save(); } });

// --- the report and the verdict

function verdict() {
  const d = state.did, points = {
    toucher: state.touches / 40, friend: state.pets / 25, sleepwalker: (d.still || 0) / 1.5, runner: (d.run || 0) / 3,
    suspicious: ((d.photo || 0) + (d.dark || 0) + (d.cat || 0) / 3 + (d.code || 0) / 2 + state.presses / 12) / 4,
    scholar: (state.backs.length / 14 + state.letters.length / 10) / 1.4,
  };
  const best = Object.keys(points).sort((a, b) => points[b] - points[a])[0];
  return VERDICTS[points[best] >= 0.5 ? best : "ordinary"];
}
// --- hints. The guard sells them for fish

function giveFish() { state.fish++; }
const missing = () => Object.keys(AWARDS).filter((id) => !state.awards[id]);
const allDone = () => !missing().length;
// how far the visitor is, for the achievements that can be counted
function progress(id) {
  const things = COLLECTION.filter((exhibit) => !exhibit.hall.below), left = things.filter((exhibit) => !state.felt.includes(exhibit.id));
  const halls = [...new Set(left.map((exhibit) => HALLS.indexOf(exhibit.hall) + 1))];
  return {
    touchAll: `${things.length - left.length} of ${things.length}. Something is left in ${halls.length === 1 ? "hall" : "halls"} ${halls.join(", ")}`,
    cat: `${Math.min(10, state.did.cat || 0)} of 10`, backs: `${state.backs.length} of 10`, letters: `${state.letters.length} of ${LETTER_HALLS.length}`,
    cap: `${state.pets} of 50`, press: `${state.presses} of ${PRESSES.length}`, below: `${state.digits.length} of 4 numbers found`,
  }[id] || "";
}
function showAwards(fresh) {
  const ids = Object.keys(AWARDS), done = ids.filter((id) => state.awards[id]), open = missing(), told = open.filter((id) => state.hints.includes(id)), rest = open.filter((id) => !state.hints.includes(id));
  $("#report .done").textContent = `Useless achievements: ${done.length} of ${ids.length}`;
  $("#report .awards").replaceChildren(...told.map((id) => { const line = make("li", `“${HINTS[id]}”`, id === fresh ? "told new" : "told"); if (progress(id)) line.append(make("span", progress(id), "progress")); return line; }), ...done.map((id) => make("li", AWARDS[id], "yes")), ...rest.map(() => make("li", "Not noticed yet")));
  $("#hint").hidden = !rest.length;
  $("#hint").disabled = state.fish < 1;
  $("#hint").textContent = "Give a fish for a hint";
  $("#fish").textContent = !open.length ? "" : state.fish ? `You have ${state.fish} fish.` : "You have no fish. Stamps, night shifts and every new day bring one.";
  $("#promote").hidden = !allDone() || !!state.director;
}
$("#hint").onclick = () => {
  const rest = missing().filter((id) => !state.hints.includes(id));
  if (!rest.length || state.fish < 1) return;
  const id = any(rest);
  state.fish--; state.hints.push(id);
  note("Subject paid me one fish. This was not a bribe. It was a small fish.");
  showAwards(id);
  $("#report .new").scrollIntoView({ block: "nearest" });
  voice("hint_" + id);
  if ($("#hint").hidden || $("#hint").disabled) $("#report [data-close]").focus();
};

// --- all twenty-five: the visitor becomes the director

const OFFICE = { id: "director", name: "The Director's Office", era: "As of today", director: true, exhibits: [] };
const directorSign = () => ({ id: "director", art: "nameplate", title: state.director, made: "Director of the museum. Brass",
  text: "Did all twenty-five useless things that can be done here. The committee wept and handed over the keys. They open nothing.",
  from: "Promoted from among the visitors", touch: "It is your own sign. You may.", back: "I knew it when you came in. I say that about everybody. This time I was right." });
function showDirector() { $("#sign").hidden = !state.director; $("#sign").textContent = `Director: ${state.director}`; }
async function appoint() {                               // waits until nothing else is going on
  do await wait(1200); while (!inside || busy || covered() || toasts.length);
  if (!state.director) askDirector();
}
function askDirector() {
  $("#title-name").value = state.director || state.name;
  $("#appoint .answer").textContent = "";
  Sound.play("stamp", mute());
  if (covered()) closeWindow();
  openWindow("#appoint");
}
$("#promote").onclick = askDirector;
$("#rename").onclick = () => { if (!busy) askDirector(); };
$("#appoint-form").onsubmit = (event) => {
  event.preventDefault();
  const name = $("#title-name").value.trim().replace(/\s+/g, " "), no = nameProblem(name), first = !state.director;
  if (no) { $("#appoint .answer").textContent = no; return; }
  state.director = name; state.name ||= name;
  if (first) { note("Subject is the director now. I will have to stop writing “subject”."); greeting = ["director"]; }
  storeGifts(); save(); showDirector();
  closeWindow();
  go(ALL.length - 1, true);
};

function showReport() {
  $("#report .log").replaceChildren(...[...state.log].reverse().map((line) => {
    const row = make("p"); row.append(make("b", line.at), make("span", line.text + again(line))); return row;
  }));
  showAwards();
  $("#report .verdict").hidden = true;
  $("#ask").hidden = false;
  openWindow("#report");
}
$("#open-report").onclick = showReport;
$("#ask").onclick = () => {
  const [name, words] = verdict();
  $("#report .verdict b").textContent = `Subject is ${name}.`;
  $("#report .verdict span").textContent = words;
  $("#report .verdict").hidden = false;
  $("#ask").hidden = true;
  $("#report .ticket").scrollTop = 0;
  Sound.play("stamp", mute());
  $("#verdict-picture").focus();
};
$("#verdict-picture").onclick = async () => showCard(await verdictCard(...verdict()), "security-report", "Your security report", "A security report about the visitor");
$("#my-report").onclick = () => { closeWindow(); showReport(); };
