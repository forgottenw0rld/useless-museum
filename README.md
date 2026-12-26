# Museum of Useless Things

A small pixel museum of things nobody needs. Open all night. Guarded by a cat.

![The Night Museum](images/night.png)

Forty-six exhibits in twelve halls, each in its own time or universe: a museum at night, an attic in 1987, a fireside room in 1893, a room where it is always Tuesday, a branch on the Moon, Ancient Egypt, the bottom of the sea, a medieval cellar, an office that never closes, the age of the dinosaurs and a homepage from 1999. The twelfth hall is closed. Collect the stamps to find out why. There is also a lift that goes to floor −1, but the door wants a code.

## What you can do

- Walk with the buttons, the arrow keys or the hall numbers at the top.
- Touch the exhibits. You should not, but there is a button. The glass gets dirty, and you can wipe it.
- Pet the guard. He sleeps, walks around and sometimes sits down to look at an exhibit.
- Read the security report. The guard writes down everything you do, gives out useless achievements and has a verdict about you. A hint costs one fish. Something happens to those who have done everything.
- Turn the signs over and see what the curator really thinks.
- Leave the button that says “Do not press” alone.
- Donate a useless thing of your own. It gets a pedestal, a very serious plaque and a picture you can send to a friend.
- Print a ticket with your name, find a pair for a sock, work a night shift.
- Follow the map. The cat drew it.
- Find the letters: there are ten of them.
- Turn on the audio guide. The guide is also the guard and loses the thread.
- Come back after midnight, after a week, or around New Year.

There are more things to find. Nobody has counted them, except the guard.

Everything is remembered in your browser and nothing is sent anywhere: not the report, not your name, not the things you donate. A word filter keeps rude names off the plaques, though no filter catches everything.

## Run it

Open `index.html` in a browser. There is nothing to install.

## How it is made

Plain HTML, CSS and JavaScript, without libraries. The halls and exhibits are drawn by code on a 192 x 108 canvas.

| File | Purpose |
|---|---|
| `js/exhibits.js` | the collection, the letters, the guest book and what the guard says: add your own useless thing here |
| `js/words.js` | remarks of the guard, the button, telephone calls, the other side of the signs, achievements |
| `js/art.js` | pictures of the exhibits, the cat and the visitors, one letter is one pixel |
| `js/halls.js` | how the halls look and move |
| `js/life.js` | the walking cat, visitors, dirty glass, winter lights, darkness |
| `js/watch.js` | the security report: what is noticed and what is written down |
| `js/toys.js` | strange buttons, the lift, the map and the small games |
| `js/donate.js`, `js/cards.js` | plaques for donated things, the word filter, pictures to save |
| `js/extras.js` | letters, gift shop, guest book, audio guide |
| `js/main.js`, `js/start.js` | walking, touching, stamps |
| `js/sound.js`, `js/ambience/` | the sound of the halls: free recordings (CC0), and a little code |
| `js/purr.js`, `js/meow.js` | the voices of real cats |
| `js/voice.js`, `js/voice/` | the voice of the guard, made with the open Kokoro model |
| `css/style.css` | the page around the museum |
| `fonts/` | VT323 and Press Start 2P with their licences |

## About

A personal project.
