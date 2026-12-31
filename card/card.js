// Draws the card.

const GOODBYE = { fr: "à bientôt", pl: "do zobaczenia", theme: { fr: "Pause", pl: "Przerwa" } };

// Shows the word, or a goodbye when there is none, with the side in the language `shown` up.
function drawCard(word, shown) {
  const { fr, pl, theme } = word ?? GOODBYE;
  $("#card").classList.toggle("polish-up", shown === "pl");
  $(".french .theme").textContent = theme.fr;
  writeWord($(".french .word"), fr);
  $(".polish .theme").textContent = theme.pl;
  writeWord($(".polish .word"), pl);

  const spoken = shown === "pl" ? pl : fr;
  if ($("#spoken").textContent !== spoken) {
    $("#spoken").lang = shown;
    $("#spoken").textContent = spoken;
  }
}

// Long words get smaller letters. The size is based on the longest line once the text is split
// over two lines in the most even way (or left on one line).
function writeWord(element, text) {
  const parts = text.split(" ");
  const longestLine = (split) =>
    Math.max(parts.slice(0, split).join(" ").length, parts.slice(split).join(" ").length);
  element.style.setProperty("--longest", Math.min(...parts.map((_, i) => longestLine(i + 1))));
  element.textContent = text;
}
