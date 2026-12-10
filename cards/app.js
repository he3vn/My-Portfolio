const iconFiles = {
  'Re:Zero': 'imgs/icon-rezero.png',
  Figma: 'imgs/icon-figma.png',
  'VS Code': 'imgs/icon-vscode.png',
  'Hack Club': 'imgs/icon-hackclub.png',
  Arch: 'imgs/icon-arch.png',
  Magnific: 'imgs/icon-magnific.png',
  Framer: 'imgs/icon-framer.png',
  Meta: 'imgs/icon-meta.png',
  Adobe: 'imgs/icon-adobe.png'
};

const cards = [
  { name: 'Framer', num: 7 },
  { name: 'Magnific', num: 6 },
  { name: 'Arch', num: 5 },
  { name: 'Hack Club', num: 4 },
  { name: 'Adobe', num: 10 },
  { name: 'Meta', num: 9 },
  { name: 'Re:Zero', num: 1 },
  { name: 'Figma', num: 2 },
  { name: 'VS Code', num: 3 }
];

const backCanvas = document.getElementById('backCards');
const frontCanvas = document.getElementById('frontCards');
const backContext = backCanvas.getContext('2d');
const frontContext = frontCanvas.getContext('2d');
const personBox = document.getElementById('personWrap');
const heroTitle = document.getElementById('heroTitle');
const titleCanvas = document.getElementById('titleBlueCanvas');
const titleContext = titleCanvas.getContext('2d');
const coordsBox = document.getElementById('coords');
const cursorBox = document.getElementById('cursor');
const cursorLabel = document.getElementById('cursorTag');
const selectionBoxElement = document.getElementById('cursorSel');
const sizeLabel = document.getElementById('cursorDims');
const soundButton = document.getElementById('sound');
const soundText = document.getElementById('soundText');
const menuButton = document.getElementById('menuOpen');
const mobileMenu = document.getElementById('mobileMenu');
const focusList = document.getElementById('heroSub');
const focusFrame = document.getElementById('tfFrame');
const focusItems = focusList ? Array.from(focusList.querySelectorAll('.tf-item')) : [];

const maskImage = new Image();
maskImage.src = 'imgs/person-mask.png';

let cardImages = [];
let screenWidth = window.innerWidth;
let screenHeight = window.innerHeight;
let pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
let mouseOffsetX = 0;
let mouseOffsetY = 0;
let smoothOffsetX = 0;
let smoothOffsetY = 0;
let pointerX = screenWidth * 0.5;
let pointerY = screenHeight * 0.5;
let pointerActive = false;
let hoveredElement = null;
let hoveredCardIndex = -1;
let orbitAngle = 0.65;
let orbitSpeed = 0.42;
let lastFrameTime = performance.now();

const selectionBox = { x: 0, y: 0, width: 12, height: 12, visible: false };

cards.forEach((card) => {
  card.hoverAmount = 0;
  card.spinAmount = 0;
  card.depth = 0;
  card.inFront = false;
  card.bounds = null;
});

function createCardImage(name, num) {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size * 2;
  canvas.height = size * 2;
  const context = canvas.getContext('2d');
  context.scale(2, 2);

  function paintFace(iconImage) {
    context.clearRect(0, 0, size, size);
    context.fillStyle = '#ECECE8';
    context.fillRect(0, 0, size, size);
    context.strokeStyle = '#0000FF';
    context.lineWidth = 3;
    context.strokeRect(1.5, 1.5, size - 3, size - 3);

    const label = String(num + 1).padStart(2, '0');
    context.fillStyle = 'rgba(0, 0, 255, 0.65)';
    context.font = '500 17px "JetBrains Mono", monospace';
    context.textAlign = 'left';
    context.fillText(`FIG. ${label}`, 20, 34);
    context.fillText(`T/${label}`, size - 66, size - 20);

    context.fillStyle = '#0000FF';
    context.fillRect(size - 26, 18, 9, 9);

    if (iconImage) {
      const iconSize = 96;
      context.save();
      context.globalCompositeOperation = 'multiply';
      context.drawImage(iconImage, (size - iconSize) / 2, size / 2 - iconSize / 2 - 26, iconSize, iconSize);
      context.restore();
    }

    context.fillStyle = '#0000FF';
    let fontSize = 26;
    context.font = `800 ${fontSize}px Syne, Satoshi, Arial, sans-serif`;
    while (context.measureText(name).width > size - 44 && fontSize > 16) {
      fontSize -= 2;
      context.font = `800 ${fontSize}px Syne, Satoshi, Arial, sans-serif`;
    }
    context.textAlign = 'center';
    context.fillText(name.toUpperCase(), size / 2, size / 2 + 66);
  }

  paintFace(null);
  const iconImage = new Image();
  iconImage.onload = () => paintFace(iconImage);
  iconImage.src = iconFiles[name];

  return canvas;
}

function drawBlueTitle() {
  if (!maskImage.complete || !maskImage.naturalWidth) return;

  const person = personBox ? personBox.querySelector('.person') : null;
  const imText = heroTitle ? heroTitle.querySelector('.im') : null;
  const nameText = heroTitle ? heroTitle.querySelector('.name') : null;
  if (!person || !imText || !nameText) return;

  const savedPersonTransform = personBox.style.transform;
  const savedTitleTransform = heroTitle.style.transform;
  personBox.style.transform = 'none';
  heroTitle.style.transform = 'none';

  const personRect = person.getBoundingClientRect();
  const imRect = imText.getBoundingClientRect();
  const nameRect = nameText.getBoundingClientRect();
  const imStyle = getComputedStyle(imText);
  const nameStyle = getComputedStyle(nameText);

  personBox.style.transform = savedPersonTransform;
  heroTitle.style.transform = savedTitleTransform;

  const maskWidth = personRect.width;
  const maskHeight = personRect.height || maskWidth * (maskImage.naturalHeight / maskImage.naturalWidth);

  titleContext.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  titleContext.clearRect(0, 0, screenWidth, screenHeight);

  titleContext.save();
  titleContext.fillStyle = '#0000FF';
  titleContext.textBaseline = 'top';

  titleContext.font = `${imStyle.fontWeight} ${imStyle.fontSize} ${imStyle.fontFamily}`;
  if ('letterSpacing' in titleContext) titleContext.letterSpacing = imStyle.letterSpacing;
  titleContext.fillText(imText.textContent, imRect.left, imRect.top);

  titleContext.font = `${nameStyle.fontWeight} ${nameStyle.fontSize} ${nameStyle.fontFamily}`;
  if ('letterSpacing' in titleContext) titleContext.letterSpacing = nameStyle.letterSpacing;
  titleContext.fillText(nameText.textContent, nameRect.left, nameRect.top);

  titleContext.globalCompositeOperation = 'destination-in';
  titleContext.drawImage(maskImage, personRect.left, personRect.top, maskWidth, maskHeight);

  titleContext.globalCompositeOperation = 'destination-over';
  titleContext.fillStyle = '#FFFFFF';
  titleContext.font = `${imStyle.fontWeight} ${imStyle.fontSize} ${imStyle.fontFamily}`;
  if ('letterSpacing' in titleContext) titleContext.letterSpacing = imStyle.letterSpacing;
  titleContext.fillText(imText.textContent, imRect.left, imRect.top);

  titleContext.font = `${nameStyle.fontWeight} ${nameStyle.fontSize} ${nameStyle.fontFamily}`;
  if ('letterSpacing' in titleContext) titleContext.letterSpacing = nameStyle.letterSpacing;
  titleContext.fillText(nameText.textContent, nameRect.left, nameRect.top);
  titleContext.restore();
}

maskImage.onload = drawBlueTitle;
window.addEventListener('load', drawBlueTitle);

function handleResize() {
  screenWidth = window.innerWidth;
  screenHeight = window.innerHeight;
  pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
  backCanvas.width = Math.round(screenWidth * pixelRatio);
  backCanvas.height = Math.round(screenHeight * pixelRatio);
  frontCanvas.width = Math.round(screenWidth * pixelRatio);
  frontCanvas.height = Math.round(screenHeight * pixelRatio);
  titleCanvas.width = Math.round(screenWidth * pixelRatio);
  titleCanvas.height = Math.round(screenHeight * pixelRatio);
  drawBlueTitle();
}
//I HAVE TO DO MATTHSSSS FOR CARDS???
function moveCard(card, index, deltaSeconds, centerX, centerY, radius, tiltX, tiltZ, baseSize) {
  const angle = orbitAngle + (index / cards.length) * Math.PI * 2;
  const ringX = Math.cos(angle) * radius;
  const ringZ = Math.sin(angle) * radius;

  const tiltedY = -ringZ * Math.sin(tiltX);
  const tiltedZ = ringZ * Math.cos(tiltX);

  const x = ringX * Math.cos(tiltZ) - tiltedY * Math.sin(tiltZ);
  const y = ringX * Math.sin(tiltZ) + tiltedY * Math.cos(tiltZ);
  const z = tiltedZ;

  const hoverGoal = index === hoveredCardIndex ? 1 : 0;
  card.hoverAmount += (hoverGoal - card.hoverAmount) * (1 - Math.exp(-deltaSeconds * 12));

  let clickSpinAngle = 0;
  if (card.spinAmount > 0) {
    card.spinAmount = Math.min(1, card.spinAmount + deltaSeconds / 0.8);
    clickSpinAngle = (1 - Math.pow(1 - card.spinAmount, 3)) * Math.PI * 2;
    if (card.spinAmount >= 1) card.spinAmount = 0;
  }

  const cameraDistance = radius * 3.4;
  const perspective = cameraDistance / (cameraDistance - z);
  const screenX = centerX + x * perspective;
  const screenY = centerY + y * perspective;
  const cardSize = baseSize * perspective * (1 + 0.24 * card.hoverAmount);

  const turnAngle = Math.cos(angle) * 0.85 + clickSpinAngle;
  const widthScale = Math.max(0.28, Math.abs(Math.cos(turnAngle)));
  const skew = Math.sin(turnAngle) * 0.14;
  const depthFactor = (z / radius + 1) * 0.5;

  card.depth = z;
  card.inFront = z > 0;
  card.screenX = screenX;
  card.screenY = screenY;
  card.drawSize = cardSize;
  card.widthScale = widthScale;
  card.skew = skew;
  card.opacity = 0.62 + depthFactor * 0.38;

  const halfWidth = (cardSize * widthScale) / 2;
  const halfHeight = cardSize / 2 + Math.abs(skew) * (cardSize / 2);
  card.bounds = {
    x: screenX - halfWidth,
    y: screenY - halfHeight,
    width: halfWidth * 2,
    height: halfHeight * 2
  };
}

function drawCard(context, card, image) {
  context.save();
  context.translate(card.screenX, card.screenY);
  context.transform(card.widthScale, card.skew, 0, 1, 0, 0);
  context.globalAlpha = card.opacity;
  context.drawImage(image, -card.drawSize / 2, -card.drawSize / 2, card.drawSize, card.drawSize);
  context.restore();
}

function findHoveredCard(mouseX, mouseY) {
  const padding = 10;
  let closestIndex = -1;
  let closestDepth = -Infinity;

  for (let i = 0; i < cards.length; i++) {
    const card = cards[i];
    if (!card.bounds) continue;
    const box = card.bounds;
    const hoverMargin = i === hoveredCardIndex ? 1.25 : 1;
    const halfWidth = (box.width * 0.5 + padding) * hoverMargin;
    const halfHeight = (box.height * 0.5 + padding) * hoverMargin;
    const boxCenterX = box.x + box.width * 0.5;
    const boxCenterY = box.y + box.height * 0.5;

    if (Math.abs(mouseX - boxCenterX) <= halfWidth && Math.abs(mouseY - boxCenterY) <= halfHeight && card.depth > closestDepth) {
      closestDepth = card.depth;
      closestIndex = i;
    }
  }
  return closestIndex;
}

function updateSelectionBox() {
  if (!pointerActive) {
    hoveredCardIndex = -1;
    return;
  }

  let targetBox = null;
  if (hoveredElement) {
    hoveredCardIndex = -1;
    const rect = hoveredElement.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0 && rect.width * rect.height < screenWidth * screenHeight * 0.18) {
      targetBox = { x: rect.left - 4, y: rect.top - 4, width: rect.width + 8, height: rect.height + 8 };
    }
  } else {
    hoveredCardIndex = findHoveredCard(pointerX, pointerY);
    if (hoveredCardIndex >= 0) {
      const box = cards[hoveredCardIndex].bounds;
      targetBox = { x: box.x - 4, y: box.y - 4, width: box.width + 8, height: box.height + 8 };
    }
  }

  if (targetBox) {
    if (!selectionBox.visible) {
      selectionBox.x = pointerX - 6;
      selectionBox.y = pointerY - 6;
      selectionBox.width = 12;
      selectionBox.height = 12;
      selectionBox.visible = true;
    }
    selectionBox.x += (targetBox.x - selectionBox.x) * 0.24;
    selectionBox.y += (targetBox.y - selectionBox.y) * 0.24;
    selectionBox.width += (targetBox.width - selectionBox.width) * 0.24;
    selectionBox.height += (targetBox.height - selectionBox.height) * 0.24;

    selectionBoxElement.style.transform = `translate3d(${selectionBox.x.toFixed(2)}px, ${selectionBox.y.toFixed(2)}px, 0)`;
    selectionBoxElement.style.width = `${selectionBox.width.toFixed(1)}px`;
    selectionBoxElement.style.height = `${selectionBox.height.toFixed(1)}px`;
    sizeLabel.textContent = `${Math.round(targetBox.width)} × ${Math.round(targetBox.height)}`;
    selectionBoxElement.classList.add('is-on');
    cursorBox.classList.add('is-snap');
  } else {
    selectionBox.visible = false;
    selectionBoxElement.classList.remove('is-on');
    cursorBox.classList.remove('is-snap');
  }
}

function animate(now) {
  const deltaSeconds = Math.min(0.05, Math.max(0.001, (now - lastFrameTime) * 0.001));
  lastFrameTime = now;

  smoothOffsetX += (mouseOffsetX - smoothOffsetX) * 0.08;
  smoothOffsetY += (mouseOffsetY - smoothOffsetY) * 0.08;

  const targetSpeed = hoveredCardIndex >= 0 ? 0.42 * 0.06 : 0.42;
  orbitSpeed += (targetSpeed - orbitSpeed) * (1 - Math.exp(-deltaSeconds * (hoveredCardIndex >= 0 ? 9 : 2.5)));
  orbitAngle += orbitSpeed * deltaSeconds;

  backContext.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  frontContext.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  backContext.clearRect(0, 0, screenWidth, screenHeight);
  frontContext.clearRect(0, 0, screenWidth, screenHeight);

  const parallax = `translate3d(${(smoothOffsetX * -8).toFixed(2)}px, ${(smoothOffsetY * -5).toFixed(2)}px, 0)`;
  personBox.style.transform = parallax;
  heroTitle.style.transform = parallax;
  titleCanvas.style.transform = parallax;

  const isMobile = screenWidth <= 760;
  const centerX = screenWidth * 0.49 + smoothOffsetX * 10;
  const centerY = (isMobile ? screenHeight * 0.31 : screenHeight * 0.30) + smoothOffsetY * 6;
  const radius = isMobile ? screenWidth * 0.34 : Math.min(screenWidth * 0.30, screenHeight * 0.48, 420);
  const tiltX = 0.22;
  const tiltZ = isMobile ? 0.08 : 0.16;
  const baseSize = Math.min(screenWidth * 0.088, screenHeight * 0.145, 138);

  const drawOrder = [];
  for (let i = 0; i < cards.length; i++) {
    moveCard(cards[i], i, deltaSeconds, centerX, centerY, radius, tiltX, tiltZ, baseSize);
    drawOrder.push(i);
  }
  drawOrder.sort((a, b) => cards[a].depth - cards[b].depth);

  for (let i = 0; i < drawOrder.length; i++) {
    const cardIndex = drawOrder[i];
    const card = cards[cardIndex];
    drawCard(card.inFront ? frontContext : backContext, card, cardImages[cardIndex]);
  }

  updateSelectionBox();
  requestAnimationFrame(animate);
}

window.addEventListener('pointermove', (event) => {
  pointerActive = true;
  pointerX = event.clientX;
  pointerY = event.clientY;
  cursorBox.style.opacity = '1';
  cursorBox.style.transform = `translate3d(${event.clientX}px, ${event.clientY}px, 0)`;
  mouseOffsetX = (event.clientX / screenWidth - 0.5) * 2;
  mouseOffsetY = (event.clientY / screenHeight - 0.5) * 2;

  const gridX = String(Math.round((event.clientX / screenWidth) * 24)).padStart(4, '0');
  const gridY = String(Math.round((event.clientY / screenHeight) * 14)).padStart(4, '0');
  const pixelX = String(Math.round(event.clientX)).padStart(4, '0');
  const pixelY = String(Math.round(event.clientY)).padStart(4, '0');
  coordsBox.textContent = `X ${gridX} Y ${gridY}`;
  cursorLabel.textContent = `X ${pixelX} Y ${pixelY}`;

  const element = document.elementFromPoint(event.clientX, event.clientY);
  hoveredElement = element ? element.closest('a, button') : null;
});

window.addEventListener('pointerleave', () => {
  pointerActive = false;
  hoveredCardIndex = -1;
  cursorBox.style.opacity = '0';
  selectionBoxElement.classList.remove('is-on');
});

window.addEventListener('pointerdown', () => {
  cursorBox.classList.add('is-down');
  selectionBoxElement.classList.add('is-down');
  if (hoveredCardIndex >= 0 && cards[hoveredCardIndex].spinAmount === 0) {
    cards[hoveredCardIndex].spinAmount = 0.001;
  }
});

window.addEventListener('pointerup', () => {
  cursorBox.classList.remove('is-down');
  selectionBoxElement.classList.remove('is-down');
});

function startFocusBox() {
  let activeIndex = 0;
  let isPaused = false;

  function moveFrameTo(index) {
    const item = focusItems[index];
    if (!item) return;
    focusItems.forEach((element, i) => element.classList.toggle('is-active', i === index));
    focusFrame.style.transform = `translate3d(${item.offsetLeft}px, ${item.offsetTop}px, 0)`;
    focusFrame.style.width = `${item.offsetWidth}px`;
    focusFrame.style.height = `${item.offsetHeight}px`;
    focusFrame.classList.add('is-ready');
  }

  focusItems.forEach((item, index) => {
    item.addEventListener('pointerenter', () => {
      isPaused = true;
      activeIndex = index;
      moveFrameTo(index);
    });
    item.addEventListener('pointerleave', () => {
      isPaused = false;
    });
  });

  window.addEventListener('resize', () => moveFrameTo(activeIndex));
  document.fonts.ready.then(() => moveFrameTo(0));
  setInterval(() => {
    if (isPaused) return;
    activeIndex = (activeIndex + 1) % focusItems.length;
    moveFrameTo(activeIndex);
  }, 2600);
}

if (focusList && focusFrame && focusItems.length) {
  startFocusBox();
}

let audioContext = null;
let gainNode = null;
let soundOn = false;

soundButton.addEventListener('click', () => {
  soundOn = !soundOn;
  soundButton.classList.toggle('playing', soundOn);
  soundText.textContent = soundOn ? 'Sound on' : 'Sound off';

  if (soundOn) {
    if (!audioContext) {
      audioContext = new (window.AudioContext || window.webkitAudioContext)();
      const tone1 = audioContext.createOscillator();
      const tone2 = audioContext.createOscillator();
      const filter = audioContext.createBiquadFilter();
      gainNode = audioContext.createGain();
      tone1.type = 'sine';
      tone2.type = 'triangle';
      tone1.frequency.value = 55;
      tone2.frequency.value = 82.41;
      filter.type = 'lowpass';
      filter.frequency.value = 180;
      gainNode.gain.value = 0.001;
      tone1.connect(filter);
      tone2.connect(filter);
      filter.connect(gainNode);
      gainNode.connect(audioContext.destination);
      tone1.start();
      tone2.start();
    }
    if (audioContext.state === 'suspended') audioContext.resume();
    gainNode.gain.setTargetAtTime(0.06, audioContext.currentTime, 0.3);
  } else if (audioContext && gainNode) {
    gainNode.gain.setTargetAtTime(0.0001, audioContext.currentTime, 0.2);
  }
});

menuButton.addEventListener('click', () => {
  mobileMenu.hidden = !mobileMenu.hidden;
});

window.addEventListener('resize', handleResize);
handleResize();
cardImages = cards.map((card) => createCardImage(card.name, card.num));
requestAnimationFrame(animate);

if (document.fonts && document.fonts.ready) {
  document.fonts.ready.then(() => {
    cardImages = cards.map((card) => createCardImage(card.name, card.num));
    drawBlueTitle();
    if (focusList && focusFrame && focusItems.length) {
      const activeIndex = Math.max(0, focusItems.findIndex((item) => item.classList.contains('is-active')));
      const item = focusItems[activeIndex];
      if (item) {
        focusFrame.style.transform = `translate3d(${item.offsetLeft}px, ${item.offsetTop}px, 0)`;
        focusFrame.style.width = `${item.offsetWidth}px`;
        focusFrame.style.height = `${item.offsetHeight}px`;
      }
    }
  });
}