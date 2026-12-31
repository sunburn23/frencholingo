test("every seventh to tenth card is typed", () => {
  const gaps = new Set();
  let left = countDown();
  for (let card = 1, last = 0; card < 5000; card++, left = countDown(left)) {
    if (left === 1) { gaps.add(card - last); last = card; }
  }
  equal([...gaps].sort((a, b) => a - b), [7, 8, 9, 10]);
});

test("a word to type was met before and is not the last one shown", () => {
  const progress = { a: KNOWN, b: MISSED };
  for (let i = 0; i < 50; i++) equal(wordToType(list, progress, list[0]).fr, "b");
  equal(wordToType(list, {}, undefined), undefined);
});
