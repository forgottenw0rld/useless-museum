// Everything beside the exhibits: letters, the gift shop, the guest book, the audio guide and the storage of donated things.
const make = (tag, text = "", name = "") => { const node = document.createElement(tag); node.textContent = text; node.className = name; return node; };

// --- windows: one is open at a time, Escape closes it

let opener = null;
const covered = () => document.querySelector(".cover:not([hidden])");
function openWindow(id) {
  opener = document.activeElement;
  $(id).hidden = false;
  $(id).scrollTop = 0;
  ($(id).querySelector("[data-first]") || $(id).querySelector("button:not([hidden])")).focus({ preventScroll: true });
}
function closeWindow() {
  const cover = covered();
  if (!cover || cover.id === "entrance") return;
  cover.hidden = true;
  (opener?.isConnected && opener.offsetParent ? opener : $("#next")).focus({ preventScroll: true });
}
document.querySelectorAll("[data-close]").forEach((button) => { button.onclick = closeWindow; });
document.querySelectorAll(".cover").forEach((cover) => cover.addEventListener("click", (event) => { if (event.target === cover) closeWindow(); }));
addEventListener("keydown", (event) => { if (event.key === "Escape") closeWindow(); });

// --- letters of the two socks

const LETTER_HALLS = Object.keys(LETTERS);
const reunited = () => LETTER_HALLS.every((id) => state.letters.includes(id));

function showEnvelope() {
  const id = now().hall.id, spot = SCENES[id].letter, button = $("#envelope");
  button.hidden = !spot || state.letters.includes(id);
  if (!button.hidden) { button.style.left = `${((spot[0] + 4) / W) * 100}%`; button.style.top = `${((spot[1] + 2.5) / H) * 100}%`; }
  const total = state.letters.length;
  $("#open-letters").textContent = `Letters ${total}/${LETTER_HALLS.length}`;
  $("#open-letters").hidden = total === 0;
}
// fresh: the hall whose letter was picked up just now
function showLetters(fresh) {
  const list = $("#letters .list"), found = LETTER_HALLS.filter((id) => state.letters.includes(id));
  $("#letters h2").textContent = fresh ? "You found a letter" : "The letters";
  $("#letters .small").textContent = reunited() ? "That was the last one. Somebody should look at Exhibit No. 001." : `${found.length} of ${LETTER_HALLS.length}. The rest are lying around in other halls.`;
  list.replaceChildren(...(fresh ? [fresh] : found).map((id) => {
    const letter = LETTERS[id], paper = make("div", "", "letter");
    paper.append(make("p", letter.to), make("p", letter.text), make("p", letter.by, "by"));
    return paper;
  }));
  openWindow("#letters");
}
$("#envelope").onclick = () => {
  const id = now().hall.id;
  if (busy || state.letters.includes(id)) return;
  state.letters.push(id); save();
  note(`Subject picked up a letter in ${now().hall.name}. It was private.`);
  if (reunited()) award("letters");
  Sound.play("paper", mute());
  showEnvelope(); showPlaque();
  showLetters(id);
};
$("#open-letters").onclick = () => showLetters();

// --- the gift shop and the guest book

let asked = 0;
function showShop() {
  const receipt = make("div", "", "row");
  $("#shop .list").replaceChildren(...SHOP.map((item) => {
    const row = make("div", "", "row"), words = make("div"), button = make("button", "Buy");
    words.append(make("b", item.name), make("span", item.note));
    button.setAttribute("aria-label", `Buy: ${item.name}`);
    button.onclick = () => {
      if (item.name === "The cat") { const tries = did("cat"); note("Subject tried to buy me."); if (tries >= 10) award("cat"); }
      $("#shop .seller").textContent = SELLER[asked % SELLER.length];
      if (asked % SELLER.length === SELLER.length - 1) receipt.hidden = false;
      asked++;
    };
    row.append(words, button);
    return row;
  }), receipt);
  const words = make("div"), button = make("button", state.receipt ? "Bought" : "Buy");
  words.append(make("b", "Nothing, one piece"), make("span", "The last one. No refunds"));
  button.disabled = state.receipt;
  button.onclick = () => {
    state.receipt = true; save();
    button.disabled = true; button.textContent = "Bought";
    Sound.play("stamp", mute());
    $("#shop .seller").textContent = "Here is your receipt: “1 x nothing”. Take good care of it.";
  };
  receipt.append(words, button);
  receipt.hidden = !state.receipt;
  $("#shop .seller").textContent = "Welcome to the gift shop. Everything is sold out.";
  openWindow("#shop");
}
function showBook() {
  const halls = HALLS.filter((hall) => hall.exhibits.some((exhibit) => state.seen.includes(exhibit.art))).length;
  const you = ["You", `Came in, saw ${halls} ${halls === 1 ? "hall" : "halls"}, touched things ${times()}. Wrote nothing. The guard wrote this.`];
  $("#book .list").replaceChildren(...[...GUESTS, you].map(([name, words]) => {
    const entry = make("div", "", "entry");
    entry.append(make("p", words), make("p", name, "by"));
    return entry;
  }));
  openWindow("#book");
}
const times = () => state.touches === 0 ? "zero times" : state.touches === 1 ? "once" : `${state.touches} times`;
$("#open-shop").onclick = showShop;
$("#open-book").onclick = showBook;

// --- the audio guide: the cat says two things about every exhibit and loses the thread

let guiding = false, guideTimer = 0, tour = 0;
async function recording(number) {
  const { hall, art } = now();
  if (mute() || !await loadScript("js/voice.js")) return [];
  const [before, thing, after] = VOICE[number];
  if (GUIDE[number].includes("{title}") && !hall.yours && !hall.director) await loadScript(`js/voice/${hall.id}.js`);
  return [before, VOICE_NAMES[hall.id]?.[art]?.[number] || thing, after].filter(Boolean);   // a donated thing is just "this one"
}
function guide(delay = 700, left = 2) {
  clearTimeout(guideTimer);
  if (!guiding || !left) return;
  const mine = tour;
  guideTimer = setTimeout(async () => {
    const number = state.guide % GUIDE.length, parts = await recording(number);
    if (mine !== tour) return;                          // the visitor walked on while the voice was loading
    if (covered() || busy) { guide(1500, left); return; }
    const line = GUIDE[number].replaceAll("{title}", now().title);
    state.guide++; save();
    $("#caption").textContent = line.charAt(0).toUpperCase() + line.slice(1);
    $("#caption").hidden = false;
    $("#bubble").hidden = true;
    const spoken = await Sound.speak(parts, mute(), "old");
    if (mine !== tour) return;
    guideTimer = setTimeout(() => { $("#caption").hidden = true; guide(2500, left - 1); }, spoken ? spoken * 1000 + 600 : 3500 + line.length * 45);
  }, delay);
}
function quiet() { tour++; clearTimeout(guideTimer); Sound.shutUp(); $("#caption").hidden = true; }
$("#guide").onclick = () => {
  guiding = !guiding;
  $("#guide").setAttribute("aria-pressed", guiding);
  quiet();
  if (guiding) { Sound.play("meow", mute()); guide(1100); }
};

// --- donated things

const YOURS = { id: "yours", name: "The Hall of Your Things", era: "Donated by a generous visitor", yours: true, exhibits: [] };
function storeGifts() {
  YOURS.exhibits = state.gifts.map((gift, i) => ({ ...describe(gift, i), hall: YOURS }));
  OFFICE.exhibits = state.director ? [{ ...directorSign(), hall: OFFICE }] : [];
  ALL = [...COLLECTION, ...YOURS.exhibits, ...OFFICE.exhibits];
}
function showDonate() {
  const full = state.gifts.length >= MOST;
  $("#donate .answer").textContent = full ? `The storage room holds ${MOST} things. Take one back first.` : "";
  $("#donate-send").disabled = full;
  openWindow("#donate");
}
$("#shapes").replaceChildren(...SHAPES.map(([art, words], i) => {
  const label = make("label"), input = make("input"), picture = make("canvas"), rows = ART[art];
  input.type = "radio"; input.name = "shape"; input.value = art; input.id = "shape-" + art; input.checked = i === 0;
  picture.width = 20; picture.height = 16;
  pen(picture.getContext("2d")).sprite(rows, Math.floor((20 - rows[0].length) / 2), 16 - rows.length);
  label.append(input, picture, make("span", words));
  return label;
}));
$("#open-donate").onclick = showDonate;
$("#donate-form").onsubmit = (event) => {
  event.preventDefault();
  if (busy || state.gifts.length >= MOST) return;
  const name = $("#thing").value.trim().replace(/\s+/g, " "), no = refusal(name);
  if (no) { $("#donate .answer").textContent = no; $("#thing").focus(); return; }
  state.gifts.push({ name, shape: document.querySelector("[name=shape]:checked").value });
  $("#thing").value = "";
  storeGifts(); save();
  award("gift"); note(`Subject gave us: ${name}. We said thank you. We looked at each other.`);
  $("#donate").hidden = true;
  $("#next").focus({ preventScroll: true });
  go(COLLECTION.length + state.gifts.length - 1, true);
  Sound.play("stamp", mute());
};
$("#take-back").onclick = () => {
  const at = state.at - COLLECTION.length;
  if (busy || at < 0 || !now().hall.yours) return;
  go(state.gifts.length > 1 ? COLLECTION.length + Math.max(0, at - 1) : 0, true, () => { state.gifts.splice(at, 1); storeGifts(); });
};

// an unfinished name survives when a new version of the page is loaded on claude.ai
window.claude?.hot?.snapshot(() => ({ thing: $("#thing").value }));
$("#thing").value = window.claude?.hot?.data?.thing || "";

$("#picture").onclick = async () => {
  if (busy) return;
  const exhibit = now();
  if (exhibit.hall.director) { showCard(await directorCard(state.director), "director", "Your appointment", `The appointment of ${state.director} as director of the museum`); return; }
  showCard(await postcard(exhibit, state.at + 1), plain(exhibit.title).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "useless-thing", "A picture for a friend", `${exhibit.title} on a pedestal, with its plaque`);
};

// --- small secrets

const midnight = () => forced || new Date().getHours() < 5;
let forced = false, typed = "", misses = 0;
const SPOTS = {                                         // places in a hall that have something to say: x, y, width, height
  fire: [[66, 10, 18, 19, "That is my grandfather. He did not blink. Portraits do not blink."]],
  egypt: [[84, 74, 20, 12, "A good likeness. The nose is better in real life."]],
  sea: [[115, 96, 11, 9, "That is the night shift."]],
  cellar: [[64, 16, 18, 19, "Sir Whiskers the Brave. He fainted."], [126, 87, 14, 11, "Nobody lives behind the barrels. He asked me to say so."]],
  office: [[64, 8, 18, 19, "Employee of the month. Every month. There is one employee."], [96, 10, 17, 17, "It has been 17:58 since 2009."]],
  web: [[6, 8, 56, 42, "It has been loading since 1999. I can feel it getting closer."]],
  minus: [[64, 12, 18, 19, "My other grandfather. He was useful. We do not talk about him."]],
  dino: [[88, 0, 36, 22, "Do not look up. It is only Thursday."]],
  silent: [[14, 14, 34, 34, "( nobody is looking at you )"]],
};
function secret(x, y) {
  const run = mouse(seconds());
  if (run !== null && Math.abs(x - run - 4) < 8 && y > 98) return "She has a season ticket.";
  return (SPOTS[now().hall.id] || []).find(([sx, sy, w, h]) => x >= sx && x < sx + w && y >= sy && y < sy + h)?.[4] || "";
}
// a mouse runs along the floor about once a minute
function mouse(t) {
  const run = t % 64 - 50;
  return calm.matches || ["sea", "moon"].includes(now().hall.id) || run < 0 || run > 6 ? null : Math.round(run * 34) - 8;
}
addEventListener("keydown", (event) => {
  if (covered() || event.key.length !== 1) return;
  typed = (typed + event.key.toLowerCase()).slice(-8);
  if (typed.endsWith("meow")) {
    typed = ""; awake = seconds() + 3;
    Sound.play("meow", mute());
    say(state.sound ? "Your accent is terrible. Thank you for trying." : "( a silent meow, but a warm one )", 3600);
  }
  if (typed.endsWith("strange") && !calm.matches) { typed = ""; strangeNext = true; if (guest.state !== "away") guest.state = "out"; say("Somebody is at the door. I think it is somebody.", 3600); }
  if (typed === "midnight") { typed = ""; forced = !forced; say(forced ? GUARD.late[0] : "Good morning. Nothing happened.", 4200); if (forced) award("night"); }
});
const TITLE = document.title;
document.addEventListener("visibilitychange", () => { document.title = document.hidden ? "The cat is not waiting for you" : TITLE; });
