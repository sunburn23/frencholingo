// The day's words, which one comes next, and which cards are typed. Nothing here touches the page or
// saves anything.
//
// `again` is when the learner began to practice the day's words again, if they did. Marks from before that
// do not count as done any more.
//
// `progress` maps a French word to { known, streak, marked, failed, skipped }. `streak` is how many times
// in a row the word was known. `marked` is when the word was last marked, in milliseconds, and `failed`
// whether it was missed that day; a new day clears both. A word with `skipped` is gone for good.

const WORDS_PER_DAY = 40; // Fewer in the first days, when few words were met before.
const NEW_PER_DAY = 7; // The rest of the day's words were met before.
const CARDS_PER_TYPED = [7, 8, 9, 10]; // One card in this many, at random, is typed.
const LETTERS_PER_TYPO = 5; // One typo is fine for every five letters.

function withoutSkipped(words, progress) {
  return words.filter((word) => !progress[word.fr]?.skipped);
}

// How much a word met before needs to come back. Each time in a row it was known halves its weight. Words
// saved before streaks existed count as known once.
function weight({ known, streak = 1 }) {
  return known ? 1 / 2 ** streak : Infinity; // A word still missed always goes first.
}

// The words in random order, those with more weight tending to come first (Efraimidis-Spirakis).
function shuffleByWeight(words, progress) {
  return shuffle(words)
    .map((word) => ({ word, rank: -Math.log(1 - Math.random()) / weight(progress[word.fr]) }))
    .sort((a, b) => a.rank - b.rank)
    .map(({ word }) => word);
}

// Picks the words of a new day: a few new ones, then words met before, by weight.
function startDay(words, saved, date) {
  const available = withoutSkipped(words, saved.progress);
  const isNew = ({ fr }) => saved.progress[fr]?.known === undefined;
  const newOnes = shuffle(available.filter(isNew)).slice(0, NEW_PER_DAY);
  const met = available.filter((word) => !isNew(word));
  const back = shuffleByWeight(met, saved.progress).slice(0, WORDS_PER_DAY - newOnes.length);
  const today = shuffle([...newOnes, ...back]);

  const fresh = Object.fromEntries(today.map(({ fr }) => {
    const { known, streak } = saved.progress[fr] ?? {};
    return [fr, { known, streak }];
  }));
  return {
    ...saved,
    progress: { ...saved.progress, ...fresh },
    day: { date, words: today.map(({ fr }) => fr) },
  };
}

// The same day, once all of its words are known, for the learner to go through them again.
function practiceAgain(day, now) {
  return { ...day, words: shuffle(day.words), again: now };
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
  const before = entry?.streak ?? (entry?.known ? 1 : 0);
  return { known, streak: known ? before + 1 : 0, marked: now, failed: !known || Boolean(entry?.failed) };
}

// When a word was marked, or 0 if that was not today or not since practicing began.
function markedAt(word, progress, again = 0) {
  const marked = progress[word.fr]?.marked ?? 0;
  return marked > again ? marked : 0;
}

function isDone(word, progress, again) {
  return Boolean(progress[word.fr]?.known && markedAt(word, progress, again));
}

// Words not marked yet come first, in the order given, then the missed ones, the oldest first.
function nextWord(words, progress, again) {
  return words
    .filter((word) => !isDone(word, progress, again))
    .sort((a, b) => markedAt(a, progress, again) - markedAt(b, progress, again))[0];
}

// The three numbers in the bubble. Skipped words count in none of them. Practicing starts once no word is
// left, and it stays that way.
function countWords(words, today, progress, again) {
  const remaining = withoutSkipped(today, progress);
  return {
    learned: withoutSkipped(words, progress).filter(({ fr }) => progress[fr]?.known).length,
    left: again ? 0 : remaining.filter((word) => !isDone(word, progress)).length,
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

// Capitals and spaces do not matter.
function plain(text) {
  return text.normalize().toLowerCase().replaceAll("’", "'").replace(/\s+/g, " ").trim();
}

function withoutAccents(text) {
  return text.normalize("NFD").replace(/\p{M}/gu, "").replaceAll("ł", "l").replaceAll("œ", "oe");
}

// The whole answer, then each of its meanings, because one of them is enough.
function meanings(answer) {
  return [answer, ...answer.split(", ")];
}

// Whether the answer is exact, accents included.
function isRight(typed, answer) {
  return meanings(answer).map(plain).includes(plain(typed));
}

// The meaning the learner typed with small typos, or undefined. Another word of the vocabulary, such as
// "la douceur" for "la douleur", is not a typo.
function almostRight(typed, answer, vocabulary) {
  if (vocabulary.some((other) => isRight(typed, other))) return undefined;
  return meanings(answer).find((meaning) => isTypo(typed, meaning));
}

// A wrong article means a wrong gender, and a wrong first letter often means another word, such as
// "différent" for "indifférent". Neither is a typo. Accents are not counted.
function isTypo(typed, answer) {
  const split = (text) => withoutAccents(plain(text)).match(/^(le |la |les |un |une |)(.*)$/);
  const [, typedArticle, typedWord] = split(typed);
  const [, article, word] = split(answer);
  return typedArticle === article && typedWord[0] === word[0] &&
    countTypos(typedWord, word) <= Math.floor(word.length / LETTERS_PER_TYPO);
}

// How many letters to add, remove, replace or swap with their neighbour to get from one text to the other
// (Damerau-Levenshtein). typos[i][j] compares the first i letters of `a` with the first j letters of `b`.
function countTypos(a, b) {
  const typos = [Array.from({ length: b.length + 1 }, (_, j) => j)];
  for (let i = 1; i <= a.length; i++) {
    typos[i] = [i];
    for (let j = 1; j <= b.length; j++) {
      const swapped = i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1];
      typos[i][j] = Math.min(
        typos[i - 1][j] + 1,
        typos[i][j - 1] + 1,
        typos[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1),
        swapped ? typos[i - 2][j - 2] + 1 : Infinity,
      );
    }
  }
  return typos[a.length][b.length];
}
