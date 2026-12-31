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
- Each day has seven new words, plus up to 33 you have met before. The first days are shorter: seven
  words, then up to 14, and so on.
- Each time in a row you know a word, it becomes half as likely to be picked for a new day. Missing it
  starts that over. Words you still miss at the end of a day come first the next day.
- Once you know all of the day's words, "Keep practicing" brings them back in a new order, as often as you
  like.
- Every seven to ten cards, you type the translation of a word you have met. Small typos and missing
  accents are fine, and you then see the exact spelling. The article and the first letter have to be
  right. If the app does not accept your answer, you see both and decide.
- A missed word returns after the rest of the day's words, until you know it. A word you knew is done
  for the day.
- The dog at the bottom, "Statistics", shows how many words you have learned in total, have left today and
  failed today. A failed word counts once, even if you know it later that day. Skipped words count in none of them.
- A dog, picked at random, cheers every time you know a word.
- Skipping removes a word for good. "Undo" brings it back, until you move on from the next card. Swiping
  a card you have not turned skips it.
- There are 610 words from 27 subjects, mixed at random. Most are at level B1, some at B2, a few at A2.

Progress is saved in the browser you use. Clearing the site's data starts over.

## Change it

| To change | Edit |
|-----------|------|
| The words | `vocabulary/words.js`, one line per word |
| How many words a day has, and how many are new | `WORDS_PER_DAY` and `NEW_PER_DAY` in `learning/day.js` |
| How fast known words become rare | `weight` in `learning/day.js` |
| How often you type | `CARDS_PER_TYPED` in `typing/turns.js` |
| How many typos are fine | `LETTERS_PER_TYPO` in `typing/spelling.js` |
| What is on the page and what the buttons do | `index.html` and `app.js` |
| The dogs and what they say | `DOGS` and `CHEERS` in `cheer/cheer.js`, pictures in `cheer/dogs/` |
| The colors and the layout | `shared/page.css` |
| The look of one part | the `.css` file in its folder; the train is in `index.html`, the hills in `journey/hills.svg` |

Each folder holds one part of the app, with its rules, its look and its tests:

| Folder | What it holds |
|--------|---------------|
| `vocabulary/` | The words |
| `learning/` | The words of each day, what the learner knows, and saving it |
| `typing/` | Which cards are typed, and which typos are fine |
| `card/` | The card and its swipes |
| `cheer/` | The dogs that cheer |
| `journey/` | The train from Paris to Warsaw |
| `statistics/` | The three numbers |
| `shared/` | What several parts use |

`app.js` connects them. They are plain scripts, not modules, because browsers do not load modules when a
page is opened as a file. A new file needs a line in `index.html`, and in `tests.html` if it is tested.

Open `tests.html` after changing the words or the rules. The first line must say that all passed.

## Pictures

The cheering dogs come from the "Preppy Dogs" clipart by It Girl Digital, used under licence. The dog
with glasses is a separate drawing. Please do not reuse any of them.

## Specs

The app was specified with [Spec Kit](https://github.com/github/spec-kit). The principles
(`.specify/memory/constitution.md`) and the spec, plan and tasks (`specs/001-vocabulary-cards/`) stay
with the working copy and are not published.
