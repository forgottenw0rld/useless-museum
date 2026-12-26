// "Donate a thing": a visitor names something useless and the museum gives it a plaque and a pedestal.
// Donated things stay in the browser of the visitor, nobody else can see them.

// Rude words, kept in base64 so that this file stays polite. PARTS are caught anywhere in a word, WORDS only as a whole word.
const PARTS = atob("YXJzZWhvbGUgYXNzaG9sZSBiYXN0YXJkIGJpdGNoIGJsaWFkIGJsb3dqb2IgYmx5YWQgYmx5YXQgYm9vYiBjb2Nrc3VjayBjdW50IGRpY2toZWFkIGRpbGRvIGViYW51IGViYW55IGViYXQgZmFnZyBmYWdnb3QgZnVjayBmdWsgZ2FuZG9uIGhhbmRqb2IgaGVpbCBoZW50YWkgaGl0bGVyIGhvbG9jYXVzdCBodWVzb3MgaHVpbG8gaHVqbG8gaHV5bG8gaml6eiBtYW5kYSBtYXN0dXJiIG1vdGhlcmYgbXVkYWsgbmF6aSBuaWdnIG9yZ2FzbSBwYWVkbyBwZWRvIHBlbmlzIHBpZGFyIHBpZG9yIHBpZHIgcGl6ZCBwb3JuIHB1c3N5IHJhcGlzdCByZXRhcmQgc2hpdCBzaGx1aCBzaGx5dWggc2x1dCB0aXRzIHRyYW5ueSB1ZWJpc2ggdWVib2sgdmFnaW5hIHdhbmsgd2hvcmUgeW9iYW55IHphZWIgemFsdXA=").split(" ");
const WORDS = atob("YW5hbCBhbnVzIGFyc2UgYXNzIGJvbGxvY2tzIGNoaW5rIGNvY2FpbmUgY29jayBjb29uIGNvcnBzZSBjdW0gZGljayBkeWtlIGZhZyBnb29rIGhlcm9pbiBodWkgaHVqIGh1eSBoeXUgaXNpcyBraWtlIGtrayBtZXRoIG5haHVpIG5haHVqIG5haHV5IG51ZGUgbnVkZXMgcGFraSBwaXNzIHBvc2hlbCBwcmljayByYXBlIHJhcGVkIHNleCBzZXh5IHNwaWMgc3VrYSBzdWtpIHRob3QgdGl0IHR1cmQgdHdhdCB4dWkgeHV5").split(" ");
const FINE = /shitake|mishit|snigger|therapist|scunthorpe|penistone|wankel|retardant|titsingh|mandarin|mandal|mandat|mandolin|torpedo|encyclopedo/g;   // innocent words with a rude part
const PEOPLE = ("ex boss boyfriend girlfriend husband wife brother sister mom mum mother dad father son daughter friend friends "
  + "teacher neighbour neighbor colleague classmate roommate kid kids child children baby people men women man woman family parents").split(" ");
const MOST = 8;                                        // the storage room is small

const plain = (text) => text.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "");
function rude(name) {
  const swap = { 0: "o", 1: "i", 3: "e", 4: "a", 5: "s", 7: "t", "!": "i" };
  const tokens = plain(name).split(/[^a-z0-9!]+/).filter(Boolean)
    .map((word) => /[a-z]/.test(word) ? word.replace(/!+$/, "").replace(/[013457!]/g, (c) => swap[c]) : word);
  // letters written one by one are read as one word
  const joined = tokens.join(" ").replace(/\b(\w) (?=\w\b)/g, "$1").split(" ");
  return [...tokens, ...joined].some((word) => {
    const forms = [word, word.replace(/(.)\1+/g, "$1"), word.replace(/(.)\1+/g, "$1$1")].map((form) => form.replace(FINE, ""));
    return forms.some((form) => PARTS.some((part) => form.includes(part)))
      || [word, word.replace(/(.)\1{2,}/g, "$1$1")].some((form) => WORDS.includes(form) || WORDS.includes(form.replace(/e?s$/, "")));
  });
}

// Why a thing cannot be taken, or an empty line when it can
function refusal(name) {
  const bare = plain(name).replace(/^(my|the|a|an|our)\s+/, "").replace(/[^a-z0-9 ]/g, "").trim();
  if (!/[a-z\u00c0-\u024f]/i.test(name) && /\p{L}/u.test(name)) return "The curator only reads Latin letters. He is sorry about it.";
  if (!/^[\w\u00c0-\u024f '’,.!?&()-]+$/.test(name) || name.includes("_")) return "The label printer only knows letters, numbers and simple punctuation.";
  if (!/[a-z\u00c0-\u024f]{2}/i.test(name)) return "The committee needs a name. At least two letters, please.";
  if (/(\d[ .,-]*){6}/.test(name)) return "That is a lot of numbers. The museum does not collect phone numbers.";
  if (/^(me|myself|i|us|my ?self|life)$/.test(bare)) return "Not accepted. You are not useless. The committee was unanimous.";
  if (/^(cat|cats|guard|the guard|kitten)$/.test(bare)) return "The guard read this. The position is taken.";
  if (/suicid|self ?harm|(kill|hurt|hang)(ing)? ?my ?self|^(my )?(death|depression)$/.test(bare)) return "This one is too heavy for a small museum. Please do not carry it alone: tell somebody close to you today.";
  if (PEOPLE.includes(bare)) return "The museum does not accept people. Please take them home.";
  if (rude(name)) return "The curator read it, blushed and lost the form. Please bring something else.";
  return "";
}

// Why a name cannot be printed on a ticket or a door, or an empty line when it can
function nameProblem(name) {
  if (!/[a-z\u00c0-\u024f]/i.test(name)) return /\p{L}/u.test(name) ? "The printer only knows Latin letters. It is from 1926." : "A name is needed. Any name.";
  if (!/^[\w\u00c0-\u024f '’.,-]+$/.test(name) || /(\d[ .,-]*){6}/.test(name)) return "Letters, please. The printer is old and easily upset.";
  return rude(name) ? "The cashier has read worse, but will not print it." : "";
}

const SHAPES = [["cloth", "Something soft"], ["carton", "Something boxy"], ["bundle", "Something wrapped"], ["oddity", "Hard to describe"]];
const PAINTS = [["#7f9fd9", "#5b76ad"], ["#d98a7f", "#ad5f5b"], ["#8cc49a", "#5f9470"], ["#e0b45c", "#b0873a"], ["#b08fd0", "#8264a3"], ["#6fbfc4", "#478f98"], ["#e29abc", "#b56d90"]];
const PLAQUES = {
  made: ["Unknown materials, one owner", "Mostly good intentions", "Whatever was on sale", "Several parts, one of them missing", "Dust, and something under the dust"],
  first: ["Scholars have studied it for minutes.", "Bought for a purpose that nobody present can recall.", "Used once, then moved from room to room for years.",
    "The instructions were lost. It is thought that they would not have helped.", "Survived four house moves without being unpacked.",
    "Experts agree that this is one. They do not agree on what one is.", "It was going to be useful on Monday."],
  second: ["The museum considers it one of the finest pieces it has ever failed to explain.", "In its presence, visitors often remember that they have to be somewhere.",
    "It has never let anybody down, because nobody has ever relied on it.", "A second one is not known to exist. Nobody has looked.",
    "Its value is estimated at one button, without the thread.", "Please admire it for as long as you feel comfortable.", "It asks for nothing. It gives the same."],
  from: ["Donated by you, with visible relief", "Donated by you. It cannot be undone, except with the button", "A generous visitor who left quickly", "You. The museum will remember this"],
  touch: ["It feels exactly as useless as before.", "It missed you. A little.", "You gave it away and you are touching it again.", "A small part of it came off. That was the useful part."],
};
// the same name always gets the same plaque
function describe(gift, i) {
  let seed = 7;
  for (const letter of plain(gift.name)) seed = (seed * 31 + letter.charCodeAt(0)) % 1000003;
  const pick = (list) => { seed = (seed * 48271 + 11) % 2147483647; return list[seed % list.length]; };
  const [q, Q] = pick(PAINTS), year = 1950 + (seed % 70);
  const title = gift.name.replace(/^(my|the|a|an)\s+(?=\S)/i, "").replace(/(^|[\s-])(\p{Ll})/gu, (all, gap, letter) => gap + letter.toUpperCase());
  return { id: "gift" + i, art: gift.shape, colors: { ...COLORS, q, Q }, title, made: `${pick(PLAQUES.made)}. Around ${year}`,
    text: `${pick(PLAQUES.first)} ${pick(PLAQUES.second)}`, back: pick(GIFT_BACKS), from: pick(PLAQUES.from), touch: pick(PLAQUES.touch) };
}
