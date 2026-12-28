// The day's words, which one comes next, and which cards are typed. Nothing here touches the page or
// saves anything.
//
// `progress` maps a French word to { known, marked, failed, skipped }. `marked` is when the word was
// last marked, in milliseconds, and `failed` whether it was missed that day; a new day clears both. A
// word with `skipped` is gone for good.

const LEARN_PER_DAY = 30;
const BACK_PER_DAY = 10; // Words from the day before that come back, on top of the ones to learn.
const CARDS_PER_TYPED = [7, 8, 9, 10]; // One card in this many, at random, is typed.

function withoutSkipped(words, progress) {
  return words.filter((word) => !progress[word.fr]?.skipped);
}

// Picks the words of a new day: ten from the day before, then thirty of the others, the missed ones
// first, then new ones, and known ones only when nothing else is left.
function startDay(words, saved, date) {
  const before = saved.day?.words ?? [];
  const known = ({ fr }) => saved.progress[fr]?.known;
  const available = withoutSkipped(words, saved.progress);
  const met = available.filter((word) => before.includes(word.fr) && known(word) !== undefined);
  const back = shuffle(met).slice(0, BACK_PER_DAY);
  const others = shuffle(available.filter((word) => !back.includes(word)));
  const toLearn = [false, undefined, true]
    .flatMap((state) => others.filter((word) => known(word) === state))
    .slice(0, LEARN_PER_DAY);
  const today = shuffle([...back, ...toLearn]);

  const fresh = Object.fromEntries(today.map((word) => [word.fr, { known: known(word) }]));
  return {
    ...saved,
    progress: { ...saved.progress, ...fresh },
    day: { date, words: today.map(({ fr }) => fr) },
  };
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

// A word's entry once the learner has said whether they knew it.
function mark(entry, known, now) {
  return { known, marked: now, failed: !known || Boolean(entry?.failed) };
}

function isDone(word, progress) {
  const { known, marked } = progress[word.fr] ?? {};
  return Boolean(known && marked);
}

// Words not marked today come first, in the order given, then the missed ones, the oldest first.
function nextWord(words, progress) {
  const marked = (word) => progress[word.fr]?.marked ?? 0;
  return words
    .filter((word) => !isDone(word, progress))
    .sort((a, b) => marked(a) - marked(b))[0];
}

// The three numbers in the bubble. Skipped words count in none of them.
function countWords(words, today, progress) {
  const remaining = withoutSkipped(today, progress);
  return {
    learned: withoutSkipped(words, progress).filter(({ fr }) => progress[fr]?.known).length,
    left: remaining.filter((word) => !isDone(word, progress)).length,
    failed: remaining.filter(({ fr }) => progress[fr]?.failed).length,
  };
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
