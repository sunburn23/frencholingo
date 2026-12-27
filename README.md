# Frencholingo

French vocabulary cards with Polish translations. Each day, a train travels from Paris to Warsaw as you
learn the day's words.

## Run it

Open `index.html` in a browser. There is nothing to install. The typefaces load from Google Fonts;
offline, the app uses the system's.

It needs a browser from late 2022 or newer; on an iPhone, iOS 16.

## How it works

- A card asks in French (white) or in Polish (blue), picked at random each time.
- Turn a card, then say whether you knew it, with the buttons or a swipe: right for yes, left for no.
- Each day has 30 words to learn, plus ten from the day before, picked at random. Words you still miss
  at the end of a day are among the next day's 30.
- Every seven to ten cards, you type the translation of a word you have met. Accents and articles
  count. If your answer is not exactly the one in the list, you see both and decide.
- A missed word returns after the wait you choose: 1 minute, 5 minutes, 1 hour or 1 day.
- A word you knew returns after ten times that wait, if the day is not over by then.
- A dog, picked at random, cheers every time you know a word.
- Skipping sends a word to the end of the list and does not mark it. Swiping a card you have not
  turned skips it.
- Words due for review come first, then the rest of the day's words, with all subjects mixed at random.

Progress is saved in the browser you use. Clearing the site's data starts over.

## Change it

| To change | Edit |
|-----------|------|
| The words | `words.js`, one line per word |
| The waits, or how much longer known words wait | `WAITS` and `KNOWN_FACTOR` in `schedule.js` |
| How many words a day has, and how many come back | `LEARN_PER_DAY` and `BACK_PER_DAY` in `schedule.js` |
| How often you type | `CARDS_PER_TYPED` in `schedule.js` |
| What is on the page and what the buttons do | `index.html` and `app.js` |
| The dogs and what they say | `DOGS` and `CHEERS` in `cheer.js`, pictures in `dogs/` |
| The look | `style.css`; the train is in `index.html`, the hills in `hills.svg` |

Open `tests.html` after changing the words or the rules. The first line must say that all passed.

## Pictures

The dogs come from the "Preppy Dogs" clipart by It Girl Digital, used under licence. Please do not
reuse them.

## Specs

The app was specified with [Spec Kit](https://github.com/github/spec-kit). The principles
(`.specify/memory/constitution.md`) and the spec, plan and tasks (`specs/001-vocabulary-cards/`) stay
with the working copy and are not published.
