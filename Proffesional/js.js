// Cominvi-style preloader & expanding hero reveal
const loader = document.getElementById("loader");
const loaderWrap = document.getElementById("loaderWrap");
const iconBox = loaderWrap.querySelector(".loader-icon-box");
const loaderTextBox = document.getElementById("loaderTextBox");
const loaderText = document.getElementById("loaderText");
const loaderFrame = document.getElementById("loaderFrame");

const textWidth = loaderTextBox.offsetWidth;
const fullWidth = iconBox.offsetWidth + textWidth;

loaderWrap.style.width = iconBox.offsetWidth + "px";


requestAnimationFrame(() => {
  iconBox.classList.add("is-in");
});

setTimeout(() => {
  loaderWrap.classList.add("has-outline");
  loaderWrap.style.width = fullWidth + "px";
  loaderText.classList.add("is-in");
}, 800);

setTimeout(() => {
  loaderWrap.style.justifyContent = "flex-end";
  loaderWrap.style.transition = "width 0.4s cubic-bezier(0.6, 0, 0, 1)";
  loaderWrap.style.width = textWidth + "px";
}, 1650);

setTimeout(() => {
  const rect = loaderWrap.getBoundingClientRect();
  loaderFrame.style.width = rect.width + "px";
  loaderFrame.style.height = rect.height + "px";
  loaderFrame.style.opacity = "1";

  loaderWrap.classList.remove("has-outline");
  iconBox.style.display = "none";
  loader.classList.add("is-revealing");
  loaderText.classList.add("is-out");

  requestAnimationFrame(() => {
    loaderFrame.classList.add("is-open");
    loaderFrame.style.width = "calc(100vw + 48px)";
    loaderFrame.style.height = "calc(100vh + 48px)";
    document.body.classList.add("hero-enter");
  });
}, 2150);

setTimeout(() => {
  loader.remove();
}, 4000);

const photo = document.getElementById("photo");
const slot = document.getElementById("slot");
const track = document.getElementById("track");

const images = [
    "images/hero1.png",
    "images/hero2.png",
    "images/hero3.jpg",
    "images/hero4.png",
    "images/hero5.jpg",
    "images/hero6.jpg",
    "images/hero7.jpg",
    "images/hero8.jpg"
]
images.forEach((src) => {
  const img = new Image();
  img.src = src;
});

let imgIndex = 0;
photo.src = images[0];

setInterval(() => {
  imgIndex = (imgIndex + 1) % images.length;
  photo.src = images[imgIndex];
}, 180);


let wordIndex = 0;

function moveWord(animate, index) {
  if (animate) {
    track.style.transition = "transform 0.45s cubic-bezier(0.7, 0, 0.3, 1)";
    slot.style.transition = "width 0.45s cubic-bezier(0.7, 0, 0.3, 1)";
  } else {
    track.style.transition = "none";
    slot.style.transition = "none";
  }

  track.style.transform = `translateY(-${index * 20}%)`;
  slot.style.width = track.children[index].offsetWidth + "px";
}

moveWord(false, 0);

setInterval(() => {
  wordIndex++;
  moveWord(true, wordIndex);

  if (wordIndex === 4) {
    setTimeout(() => {
      wordIndex = 0;
      moveWord(false, 0);
    }, 460);
  }
}, 1400);