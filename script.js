const GIFTS = [
  {
    id: "gave-1",
    box: "#f0e6d8",
    lid: "#e4d7c3",
    ribbon: "#a63d40",
    ribbonDark: "#8c3235",
    recipient: "Lisa",
    item: {
      title: "iPhone 18",
      image: "assets/iphone-18.svg",
      text: "Kjære Lisa! Årets gave er en iPhone 18 i midnatt. Den lanseres i mars 2027, så nå kan du glede deg til enda finere bilder av alle juleøyeblikkene som kommer. God jul!"
    }
  },
  {
    id: "gave-2",
    box: "#dfe4ea",
    lid: "#cfd6df",
    ribbon: "#2c4a34",
    ribbonDark: "#213a29",
    recipient: null,
    item: null
  },
  {
    id: "gave-3",
    box: "#e9ddc8",
    lid: "#dccdb2",
    ribbon: "#c8a165",
    ribbonDark: "#a8854e",
    recipient: null,
    item: null
  }
];

const giftsEl = document.getElementById("gifts");
const overlay = document.getElementById("overlay");
const backdrop = document.getElementById("backdrop");
const closeBtn = document.getElementById("closeBtn");
const stage = document.getElementById("stage");
const bigGift = document.getElementById("bigGift");
const form = document.getElementById("nameForm");
const input = document.getElementById("nameInput");
const hint = document.getElementById("hint");
const note = document.getElementById("note");
const reveal = document.getElementById("reveal");
const revealTo = document.getElementById("revealTo");
const revealImage = document.getElementById("revealImage");
const revealTitle = document.getElementById("revealTitle");
const revealText = document.getElementById("revealText");

let current = null;
let arriveTimer = null;

function giftSVG(gift) {
  return `
    <svg viewBox="0 0 200 190" aria-hidden="true">
      <ellipse cx="100" cy="176" rx="72" ry="10" fill="rgba(43,43,40,0.12)"/>
      <rect x="32" y="74" width="136" height="98" rx="10" fill="${gift.box}"/>
      <rect x="32" y="106" width="136" height="14" fill="${gift.ribbon}" opacity="0.9"/>
      <rect x="92" y="74" width="16" height="98" fill="${gift.ribbon}" opacity="0.9"/>
      <g class="lid">
        <rect x="24" y="52" width="152" height="30" rx="9" fill="${gift.lid}"/>
        <rect x="92" y="52" width="16" height="30" fill="${gift.ribbon}"/>
        <path d="M100 52 C 78 50 66 36 76 28 C 86 20 98 34 100 52 Z" fill="${gift.ribbon}"/>
        <path d="M100 52 C 122 50 134 36 124 28 C 114 20 102 34 100 52 Z" fill="${gift.ribbon}"/>
        <circle cx="100" cy="50" r="7" fill="${gift.ribbonDark}"/>
      </g>
    </svg>`;
}

GIFTS.forEach((gift, index) => {
  const button = document.createElement("button");
  button.className = "gift";
  button.type = "button";
  button.setAttribute("aria-label", `Åpne gave ${index + 1}`);
  button.innerHTML = `${giftSVG(gift)}<span class="gift__tag">Til …</span>`;
  button.addEventListener("click", () => openGift(gift, button));
  giftsEl.appendChild(button);
});

function openGift(gift, button) {
  current = { gift, button };
  clearTimeout(arriveTimer);
  button.style.visibility = "hidden";
  overlay.hidden = false;
  document.body.style.overflow = "hidden";

  stage.classList.remove("is-arrived");
  bigGift.className = "big-gift flight";
  bigGift.style.cssText = "";
  bigGift.innerHTML = giftSVG(gift);

  form.reset();
  form.style.display = gift.recipient ? "" : "none";
  hint.textContent = "";
  input.classList.remove("shake");
  note.hidden = Boolean(gift.recipient);
  reveal.hidden = true;
  reveal.classList.remove("is-visible");

  const rect = button.getBoundingClientRect();
  const finalWidth = Math.min(340, window.innerWidth * 0.78);
  const finalLeft = (window.innerWidth - finalWidth) / 2;
  const finalTop = Math.max(76, window.innerHeight * 0.1);

  bigGift.style.left = `${rect.left}px`;
  bigGift.style.top = `${rect.top}px`;
  bigGift.style.width = `${rect.width}px`;
  stage.style.paddingTop = `${finalTop}px`;

  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      overlay.classList.add("is-visible");
      bigGift.style.left = `${finalLeft}px`;
      bigGift.style.top = `${finalTop}px`;
      bigGift.style.width = `${finalWidth}px`;
    });
  });

  let arrived = false;
  const arrive = () => {
    if (arrived || !current) return;
    arrived = true;
    bigGift.removeEventListener("transitionend", onEnd);
    clearTimeout(arriveTimer);
    bigGift.classList.remove("flight");
    bigGift.style.cssText = "";
    stage.classList.add("is-arrived");
    if (gift.recipient) input.focus({ preventScroll: true });
  };
  const onEnd = (event) => {
    if (event.propertyName === "width") arrive();
  };
  bigGift.addEventListener("transitionend", onEnd);
  arriveTimer = setTimeout(arrive, 1000);
}

function closeOverlay() {
  if (overlay.hidden) return;
  clearTimeout(arriveTimer);
  overlay.classList.remove("is-visible");
  stage.classList.remove("is-arrived");
  setTimeout(() => {
    overlay.hidden = true;
    bigGift.className = "big-gift";
    bigGift.style.cssText = "";
    if (current) current.button.style.visibility = "";
    document.body.style.overflow = "";
    current = null;
  }, 380);
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!current || !current.gift.recipient) return;
  const value = input.value.trim().toLowerCase();

  if (value && value === current.gift.recipient.toLowerCase()) {
    hint.textContent = "";
    form.style.display = "none";
    bigGift.classList.add("is-open");
    const item = current.gift.item;
    revealTo.textContent = `Til ${current.gift.recipient}`;
    revealImage.src = item.image;
    revealImage.alt = item.title;
    revealTitle.textContent = item.title;
    revealText.textContent = item.text;
    setTimeout(() => {
      if (!current) return;
      reveal.hidden = false;
      requestAnimationFrame(() => reveal.classList.add("is-visible"));
    }, 650);
  } else {
    hint.textContent = "Det navnet står ikke på lappen. Prøv en gang til.";
    input.classList.remove("shake");
    void input.offsetWidth;
    input.classList.add("shake");
  }
});

closeBtn.addEventListener("click", closeOverlay);
backdrop.addEventListener("click", closeOverlay);
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeOverlay();
});
