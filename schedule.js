// The day's words, which one comes next, and when it returns. Nothing here touches the page or saves
// anything.
//
// `progress` maps a French word to { known, due, skipped }. Times are in milliseconds, waits in
// minutes.

const WAITS = [1, 5, 60, 1440];
const KNOWN_FACTOR = 10; // A known word waits this many times longer than a missed one.
const LEARN_PER_DAY = 30;
const BACK_PER_DAY = 10; // Words from the day before that come back, on top of the ones to learn.
const CARDS_PER_TYPED = [7, 8, 9, 10]; // One card in this many, at random, is typed.

// Picks the words of a new day: ten from the day before, then thirty of the others, the missed ones
// first, then new ones, and known ones only when nothing else is left.
function startDay(words, saved, date) {
  const before = saved.day?.words ?? Object.keys(saved.progress);
  const known = ({ fr }) => saved.progress[fr]?.known;
  const met = words.filter((word) => before.includes(word.fr) && known(word) !== undefined);
  const back = shuffle(met).slice(0, BACK_PER_DAY);
  const others = shuffle(words.filter((word) => !back.includes(word)));
  const toLearn = [false, undefined, true]
    .flatMap((state) => others.filter((word) => known(word) === state))
    .slice(0, LEARN_PER_DAY);
  const today = shuffle([...back, ...toLearn]);

  // Waits and skips end with the day. Whether a word is known stays.
  const fresh = Object.fromEntries(today.map((word) => [word.fr, { known: known(word) }]));
  return {
    ...saved,
    progress: { ...saved.progress, ...fresh },
    day: { date, words: today.map(({ fr }) => fr) },
  };
}

function endOfDay(now) {
  return new Date(now).setHours(24, 0, 0, 0);
}

function mark(known, wait, now) {
  const minutes = known ? wait * KNOWN_FACTOR : wait;
  return { known, due: now + minutes * 60_000 };
}

function skip(entry, now) {
  return { ...entry, skipped: now };
}

// A new list in random order (Fisher-Yates).
function shuffle(words) {
  const mixed = [...words];
  for (let i = mixed.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [mixed[i], mixed[j]] = [mixed[j], mixed[i]];
  }
  return mixed;
}

// Due words first, longest-waiting first; then new words in the order given; then skipped words.
function nextWord(words, progress, now) {
  const skipped = (word) => progress[word.fr]?.skipped ?? 0;
  const due = (word) => progress[word.fr]?.due;
  const isWaiting = (word) => due(word) > now;
  const newWordsLast = (word) => due(word) ?? now + 1;

  return words
    .filter((word) => !isWaiting(word))
    .sort((a, b) => skipped(a) - skipped(b) || newWordsLast(a) - newWordsLast(b))[0];
}

function nextDue(words, progress) {
  return Math.min(...words.map((word) => progress[word.fr]?.due ?? Infinity));
}

// How many cards are left until the next one to type, which is the card at 1.
function countDown(left) {
  return left > 1 ? left - 1 : shuffle(CARDS_PER_TYPED)[0];
}

// Any word met before, except the last one shown. Typing a word never seen would only be a guess.
function wordToType(words, progress, last) {
  return shuffle(words.filter((word) => word !== last && progress[word.fr]?.known !== undefined))[0];
}

// Accents and articles matter; capitals and spaces do not. One of several meanings is enough.
function isRight(typed, answer) {
  const plain = (text) =>
    text.normalize().toLowerCase().replaceAll("’", "'").replace(/\s+/g, " ").trim();
  return [answer, ...answer.split(", ")].map(plain).includes(plain(typed));
}

function formatWait(minutes) {
  const [amount, unit] =
    minutes < 1 ? [minutes * 60, "second"] :
    minutes < 60 ? [minutes, "min"] :
    minutes < 1440 ? [minutes / 60, "hour"] :
    [minutes / 1440, "day"];
  const count = Math.ceil(amount);
  return `${count} ${unit}${count === 1 || unit === "min" ? "" : "s"}`;
}
