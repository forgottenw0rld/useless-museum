// What the guard notices about a visitor, and other things that are said outside the plaques.
// [what is shown] or [what is shown, what the voice says when the shown text has a number or a name in it]
const REMARKS = {
  run: ["No running in the museum."],
  runAgain: ["That was running. I saw your feet. You have one foot and it is an arrow."],
  still: ["You have not moved for a minute. You are an exhibit now. Do not touch yourself."],
  nine: ["The exhibit felt that. All nine times."],
  away: ["You left for {time}. I was not worried. It was {exact}.", "You left. I was not worried. I counted every second."],
  narrow: ["Please stop. These walls are load-bearing. So am I."],
  wide: ["Thank you. I can feel my tail again."],
  photo: ["No photographs, please."],
  photoAgain: ["I blinked. Take it again. I mean, do not."],
  copy: ["You copied the sign. The sign is flattered."],
  almost: ["You thought about it. That counts."],
  letter: ["I have put the letter back. Do not look closely."],
  dark: ["Good. I see better this way."],
  light: ["Too bright. I was doing something."],
  glass: ["There is glass there. We all know that now."],
  wiped: ["Clean. I will miss the fingerprints."],
  wrongCode: ["The door says no."],
  below: ["Fine. Go down. Do not tell the others that things are useful there."],
  map: ["That is not where that is. I drew it with great confidence."],
  soon: ["Back already? I had just stretched out."],
  days: ["You were gone for {n} days. I counted. On my paws.", "You were gone for days. I counted. On my paws."],
  long: ["It has been a long time. I kept your ticket. Then I slept on it. It is still your ticket."],
  party: ["Happy New Year. The hat was not my idea."],
  back: ["The button came back. Be kind."],
  strange: ["Did you see that? Write it down. Nobody ever believes me."],
  director: ["Good evening, director. I was not asleep. I was resting my eyes on duty."],
};

// Every press of the button that should not be pressed. "do" is what happens to the museum.
const PRESSES = [
  ["It says “do not press”."], ["It still says it."], ["Perhaps you thought it was a suggestion."], ["The button has feelings. Two of them."],
  ["You have switched off the lamp. Are you happy?", "dark"], ["It is back on. No thanks to you."], ["Nothing happened here. Something happened in another museum."],
  ["Somewhere, a man has just lost his hat."], ["Now look what you have done.", "flip"], ["Ten. Most people stop at ten."],
  ["You are not most people. I have written that down."], ["It is getting smaller. It is trying to hide.", "small"], ["This one was unlucky. For the button."],
  ["We asked the button what it wants. It wants a window."], ["You have used up all the colour.", "grey"], ["The colour is back. We borrowed it from next week."],
  ["I used to press things too. Then I became a guard."], ["This press was free. The next one is also free. That is the problem."],
  ["A form has been filled in about you. It is a short form."], ["Twenty. The button would like to speak to the manager.", "shake"], ["I am the manager."],
  ["The manager agrees with the button."], ["It is not the pressing. It is the way you do it."], ["It told me that it once dreamed of being a door."],
  ["It is asking nicely now.", "please"], ["You pressed “please”. Who does that?"], ["Somebody will write a very short book about this."],
  ["One more, and it will do something that it cannot take back."], ["It is packing.", "shake"], ["It has left. It left a note. The note says “useful at last”.", "leave"],
];

// The telephone in the office
const CALLS = [
  "Hello? This is the Moon. We can see your lamp from here. It is very nice. Could you turn it down a little? Some of us are trying to be a crescent.",
  "Hello, it is the Moon again. We have found a footprint of a sock. One. We are not worried. We only wanted to tell somebody.",
  "This is the Moon. Is it still Friday there? It is always night here. We have stopped asking.",
  "Hello. No, nothing happened. It is only quiet up here, and your number was on the wall.",
];

// The other side of every plaque: what the curator really thinks
const BACKS = {
  sock: "I look at this one after closing time. I do not know why I am telling you.", pair: "I cried. Write that it was the dust.",
  charger: "I tried it on everything in the building. The cat did not charge.", lid: "I bought a container for it. It did not fit. I now own eleven containers.",
  pen: "This sign was written with another pen. Please do not mention it in here.", tape: "The voice that says “is it recording” is mine.",
  puzzle: "I finished the puzzle without it. Then I felt bad and took one more piece out.", key: "It fits the staff toilet. We decided that a mystery sells better.",
  bags: "There is a smaller bag of bags inside. I stopped looking after that.", monocle: "I wore it to a meeting. Everybody agreed with me.",
  teacup: "I drank from it once. The doctor asked no questions. That hurt more.", candle: "My birthday is in May. Nobody lit it then either. It is fine.",
  umbrella: "It rained in here once. I was the only one who was ready.", mug: "It is my coffee. I came back for it. There was already a sign.",
  gymcard: "It is still being paid for. By the museum. I am looking into it.", cactus: "I watered it. We all watered it. Nobody told the others.",
  clock: "I have been late since 2014.", jar: "It is an ordinary jar. I opened it to check. Now it is ordinary air as well.",
  remote: "On clear nights I press the volume button. Somewhere a television gets louder.", flag: "We tried a fan. Then we remembered about the air.",
  rightSock: "I knew where it was. I did not know how to say it to the other one.", gone: "I left the lamp on, in case it comes to visit.",
  papyrus: "The password was “password”. I would rather not have learned this.", cube: "Between us, I like it more than the pointed ones.",
  sand: "I spilled some. I replaced it with sand from the playground. It is happier now.", nose: "I say good morning to it. It is easier than it sounds.",
  teabag: "It took me nine years to notice that the tea was not getting stronger.", bottle: "I wrote back. I wrote “ok”. It should arrive in 2089.",
  bicycle: "I cannot ride one. The fish has been very kind about it.", towel: "I touched it this morning. Not yet.",
  sword: "It is stuck to the floor. We are not telling the knights.", shield: "The window can be opened. That was the second mistake.",
  repellent: "I put some on for a date. No dragons came. Neither did she.", corner: "My sketch had it, so now the table has it. I was asked not to be named.",
  email: "It is from me. I sent it to myself. I still have not read it.", stapler: "The staples are in the drawer. We like the hope.",
  plant: "I talked to it every day. Looking back, I complained a lot.", sticky: "It was my mother's birthday.",
  claw: "If a large person asks, you did not see this.", insurance: "We are also insured there. I would like to talk about something else.",
  scratcher: "It works on people too, if they are brave and lie down.", egg: "I knit small sweaters. I do not know how many arms.",
  note: "This side will be finished soon.", mirror: "You turned around to check what we think of you. We think you are nice.",
  counter: "Most of those visits were me. I had two computers.", barrier: "I promised to finish the page by Friday. I never said which one.",
  modem: "My sister picked up the telephone. The picture was at 96 percent. We do not talk about it.", link: "I click on it every year. You never know.",
  container: "I have not told the lid upstairs. I would have to close a whole exhibition.", spoon: "I eat lunch with it. Then I put it back and look serious.",
  ducttape: "Please do not take it. The west wing is mostly this.", kindword: "It was you, by the way. You said it when you came in.",
};
const GIFT_BACKS = ["I did not want to say it in front of the thing, but I like it.", "We put it next to the good ones. Do not tell the good ones.", "I tried to use it. I am sorry. It resisted.", "You will want it back one day. Everybody does. There is a button."];

// Useless achievements
const AWARDS = {
  run: "Ran in a museum", still: "Became an exhibit", nine: "Knocked nine times and was not let in", away: "Left, and came back",
  jar: "Stood for a minute in front of an empty jar", touchAll: "Touched everything. There was a sign", cat: "Tried to buy the cat ten times",
  photo: "Photographed a guard against his will", almost: "Almost touched something", press: "Drove away a button", dark: "Sat in the dark with a cat",
  backs: "Read ten signs from behind", phone: "Took a call from the Moon", wipe: "Cleaned up after yourself", squeeze: "Squashed a museum",
  lost: "Trusted the map", socks: "Won nothing, fairly", duty: "Worked a night for one fish", ticket: "Has a name on a ticket that nobody checks",
  below: "Found something useful. We are sorry", letters: "Read all of somebody else's letters", cap: "Took a cap from a cat",
  gift: "Gave away something useless", night: "Came after midnight", letter: "Improved our name",
};

// What the guard says about a missing achievement when he gets a fish
const HINTS = {
  run: "There is a rule about speed in here. Nobody has ever kept it. On a telephone, rub the picture very fast.",
  still: "Do nothing. No, less than that. For a whole minute.",
  nine: "Touching something once is an accident. Nine times, quickly, is a conversation.",
  away: "Leave. Look at something else for a while. Miss me. Come back.",
  jar: "There is a jar on the Moon with nothing in it. Give it a minute of your time.",
  touchAll: "There is a sign on everything. You know what to do about signs. All of them.",
  cat: "The gift shop says that I am not for sale. Ask again. Ask ten times.",
  photo: "Try the other button of your mouse, on me. On a telephone, hold your finger down. I will not smile.",
  almost: "Go to the button that says touch. Stay there. Then change your mind and slide away.",
  press: "There is a red button. It says not to. It has thirty things to tell you.",
  dark: "Everything looks different without the lamp. I do not.",
  backs: "Every sign has another side. Read ten of them. I wrote none of it.",
  phone: "Something rings in the office. Somebody should pick it up. Not me.",
  wipe: "Make the glass dirty. Then be sorry about it, with a cloth.",
  squeeze: "Make the window of the museum narrower. I will hold the wall. A telephone can be turned on its side and back.",
  lost: "I drew a map. Please follow it. Please.",
  socks: "Somewhere there is a sock that has lost somebody. Find three pairs.",
  duty: "First you need my cap. Then ask about the night shift.",
  ticket: "Tell the cashier a name. It does not have to be yours.",
  below: "The lift wants four numbers. Look at the dinosaurs, in Egypt, in the cellar and in the attic. In that order.",
  letters: "Two socks write to each other. There are ten letters. They are not hidden very well.",
  cap: "Pet me. Not once. I will not tell you how often. Fifty.",
  gift: "Give us something that you do not need. We have a form for it.",
  night: "Come after midnight. Or type the word midnight. I did not say that.",
  letter: "The letters of our name are not glued on very well. Pull one.",
};

// What the report says in the end
const VERDICTS = {
  toucher: ["a Toucher", "Subject read the sign, understood the sign and touched it too. The sign has asked for a holiday."],
  friend: ["a Friend of the Guard", "This report is not objective. The guard was being scratched behind the ear while he wrote it."],
  sleepwalker: ["a Sleepwalker", "Subject stood so still that the dust was making plans. Please do not wake. Please do not dust."],
  runner: ["a Runner", "Subject saw three thousand years in four minutes and asked if there was a shorter tour."],
  suspicious: ["a Suspicious Person", "Nothing is missing. That is the suspicious part. The guard has moved his bowl."],
  scholar: ["a Quiet Scholar", "Subject reads signs from both sides and other people's letters from one. Knows a great deal now. None of it helps."],
  ordinary: ["an Ordinary Visitor", "Nothing to report. This has never happened before. The guard is worried."],
};
