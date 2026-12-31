const entries = (words, entry) => Object.fromEntries(words.map(({ fr }) => [fr, entry]));
const howMany = (words, frs) => words.filter(({ fr }) => frs.includes(fr)).length;
const firstDay = WORDS.slice(0, 30);
const secondDay = (progress) =>
  startDay(WORDS, { progress, day: { date: "Mon", words: firstDay.map(({ fr }) => fr) } }, "Tue");

test("the first day has seven different words", () => {
  const { day } = startDay(WORDS, { progress: {} }, "Mon");
  equal([day.date, day.words.length, new Set(day.words).size], ["Mon", 7, 7]);
});

test("while few words were met, all of them come back with seven new ones", () => {
  const { day } = secondDay(entries(firstDay, KNOWN));
  equal([day.words.length, new Set(day.words).size, howMany(firstDay, day.words)], [37, 37, 30]);
});

test("a day has seven new words and 33 met before, from any day", () => {
  const met = WORDS.slice(0, 200);
  const { day } = secondDay(entries(met, KNOWN));
  equal([day.words.length, new Set(day.words).size, howMany(met, day.words)], [40, 40, 33]);
});

test("words still missed all come the next day", () => {
  const missed = WORDS.slice(0, 25);
  const known = entries(WORDS.slice(25, 200), KNOWN);
  const { day } = secondDay({ ...known, ...entries(missed, MISSED) });
  equal([day.words.length, howMany(missed, day.words)], [40, 25]);
});

test("the more often a word was known, the less often it comes back", () => {
  const groups = [1, 2, 3, 4].map((streak, i) => ({ streak, words: WORDS.slice(i * 50, i * 50 + 50) }));
  const progress = Object.assign({}, ...groups.map(({ streak, words }) => entries(words, { ...KNOWN, streak })));
  const counts = groups.map(() => 0);
  for (let i = 0; i < 200; i++) {
    const { day } = secondDay(progress);
    groups.forEach(({ words }, group) => { counts[group] += howMany(words, day.words); });
  }
  equal(counts, [...counts].sort((a, b) => b - a));
  equal(counts[0] > 3 * counts[3] && counts[3] > 0, true);
});

test("words the learner did not get to are still new", () => {
  const { day } = secondDay(entries(firstDay.slice(0, 4), KNOWN));
  equal([day.words.length, howMany(firstDay.slice(0, 4), day.words)], [11, 4]);
});

test("once every word was met, a day still has 40 words", () => {
  equal(secondDay(entries(WORDS, KNOWN)).day.words.length, 40);
});

test("skipped words never join a day", () => {
  const skipped = firstDay.slice(0, 20);
  const { day } = secondDay({ ...entries(firstDay, KNOWN), ...entries(skipped, { ...KNOWN, skipped: true }) });
  equal([day.words.length, howMany(skipped, day.words)], [17, 0]);
});

test("a new day opens every word again, and keeps what is known", () => {
  const progress = { a: { ...KNOWN, streak: 2, failed: true }, gone: KNOWN };
  const saved = startDay(list, { cardsToType: 3, progress }, "Mon");
  equal([saved.cardsToType, saved.progress.a, saved.progress.gone], [3, { known: true, streak: 2 }, KNOWN]);
});

test("practicing brings back the day's words in a new order", () => {
  const day = startDay(WORDS, { progress: {} }, "Mon").day;
  const practice = practiceAgain(day, NOW + 9);
  equal([practice.date, practice.again], ["Mon", NOW + 9]);
  equal([...practice.words].sort(), [...day.words].sort());
  equal(JSON.stringify(practice.words) === JSON.stringify(day.words), false);
});

test("a new day ends the practice, and brings back what was missed", () => {
  const practice = practiceAgain({ date: "Mon", words: ["a", "b", "c"] }, NOW + 9);
  const { day, progress } = startDay(list, { progress: { ...allKnown, a: MISSED }, day: practice }, "Tue");
  equal([day.date, day.again, day.words.includes("a"), progress.a], ["Tue", undefined, true, { known: false }]);
});
