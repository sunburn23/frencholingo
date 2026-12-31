// Picks the words of each day. `saved.day` is { date, words, again }: `words` are French words, in order,
// and `again` is when the learner began to practice them again, if they did.

const WORDS_PER_DAY = 40; // Fewer in the first days, when few words were met before.
const NEW_PER_DAY = 7; // The rest of the day's words were met before.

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
