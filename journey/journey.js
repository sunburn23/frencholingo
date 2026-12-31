// The train is in Paris when all of the day's words are left, and in Warsaw when none is.
function drawJourney(left, total) {
  $("#train").style.setProperty("--progress", 1 - left / (total || 1));
}
