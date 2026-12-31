// Which cards are typed.

const CARDS_PER_TYPED = [7, 8, 9, 10]; // One card in this many, at random, is typed.

// How many cards are left until the next one to type, which is the card at 1.
function countDown(left) {
  return left > 1 ? left - 1 : shuffle(CARDS_PER_TYPED)[0];
}

// Any word met before, except the last one shown. Typing a word never seen would only be a guess.
function wordToType(words, progress, last) {
  return shuffle(words.filter((word) => word !== last && progress[word.fr]?.known !== undefined))[0];
}
