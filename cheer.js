// A dog cheers when a word is known. Uses `shuffle` from schedule.js, and `$` and `noMotion` from
// app.js.

const DOGS = [
  "black-poodle", "greyhound", "pink-poodle", "red-dachshund",
  "tan-dachshund", "terrier", "whippet", "yellow-poodle",
];
const CHEERS = ["Bravo !", "Super !", "Génial !", "Bien joué !", "Excellent !", "Chapeau !"];

let dog; // The last one that cheered.

for (const name of DOGS) new Image().src = `dogs/${name}.webp`; // So that none comes up late.

// A random dog, but never the same one twice in a row, looks over the card for two seconds.
function cheer() {
  dog = shuffle(DOGS.filter((name) => name !== dog))[0];
  $("#dog").src = `dogs/${dog}.webp`;
  $("#bubble").textContent = shuffle(CHEERS)[0];
  $("#dog").decode().then(jump, () => {}); // A picture that does not load is no reason to stop.
}

function jump() {
  const duration = 2200;
  if (noMotion.matches) {
    $("#dog").animate({ translate: ["0 0", "0 0"] }, duration);
    $("#bubble").animate({ scale: [1, 1] }, duration);
    return;
  }
  $("#dog").animate({
    translate: ["0 100%", "0 -5%", "0 0", "0 -6%", "0 0", "0 -6%", "0 0", "0 0", "0 100%"],
    rotate: ["0deg", "0deg", "0deg", "-2deg", "0deg", "2deg", "0deg", "0deg", "0deg"],
    offset: [0, 0.12, 0.17, 0.24, 0.31, 0.38, 0.45, 0.88, 1],
    easing: "ease-in-out",
  }, duration);
  $("#bubble").animate({ scale: [0, 0, 1.12, 1, 1, 0], offset: [0, 0.1, 0.17, 0.22, 0.86, 0.92] }, duration);
}
