// The numbers the dog with glasses shows.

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

function drawStatistics(numbers) {
  for (const name in numbers) $(`#${name}`).textContent = numbers[name];
}
