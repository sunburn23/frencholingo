// Dragging and tapping the card. A drag to the right is positive, to the left negative.

const SWIPE_DISTANCE = 80; // In pixels. After a shorter drag, the card goes back.
const TAP_DISTANCE = 10; // A finger moves a little when it taps.

let dragStart; // Where the finger went down, or undefined when the card is not held.
let dragged = 0;

const isSwipe = () => Math.abs(dragged) >= SWIPE_DISTANCE;
const pulled = (x) => ({ translate: `${x}px`, rotate: `${x / 40}deg` });

// A copy of the card flies away, so that the next word is ready at once.
function throwCard(direction) {
  const card = $("#card");
  if (!noMotion.matches) {
    const copy = card.cloneNode(true);
    copy.removeAttribute("id");
    card.after(copy);
    copy.animate(pulled(direction * innerWidth), { duration: 350, easing: "ease-in" })
      .onfinish = () => copy.remove();
    card.animate({ scale: [0.9, 1] }, { duration: 350, easing: "ease-out" });
  }
  Object.assign(card.style, pulled(0));
}

// `canDrag()` says whether the card may be held, `label(direction)` what letting go will do. `onSwipe` gets
// the direction, 1 or -1.
function listenToCard({ canDrag, label, onSwipe, onTap }) {
  const card = $("#card");

  function startDrag(event) {
    dragged = 0;
    if (!canDrag() || !event.isPrimary || event.button !== 0) return;
    dragStart = event.clientX;
    card.setPointerCapture(event.pointerId);
  }

  function drag(event) {
    if (dragStart === undefined) return;
    dragged = event.clientX - dragStart;
    Object.assign(card.style, pulled(dragged));
    $("#deck").dataset.swipe = isSwipe() ? label(Math.sign(dragged)) : "";
  }

  function endDrag(event) {
    if (dragStart === undefined) return;
    dragStart = undefined;
    $("#deck").dataset.swipe = "";

    if (event.type === "pointerup" && isSwipe()) {
      onSwipe(Math.sign(dragged));
      return;
    }
    if (!noMotion.matches) {
      card.animate([pulled(dragged), pulled(0)], { duration: 200, easing: "ease-out" });
    }
    Object.assign(card.style, pulled(0));
  }

  card.addEventListener("click", () => { if (Math.abs(dragged) < TAP_DISTANCE) onTap(); });
  card.addEventListener("pointerdown", startDrag);
  card.addEventListener("pointermove", drag);
  card.addEventListener("pointerup", endDrag);
  card.addEventListener("pointercancel", endDrag);
}
