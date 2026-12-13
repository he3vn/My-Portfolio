const loader = document.getElementById('intro');

function enterSite(withSound) {
  if (window.enableSound) window.enableSound(withSound);
  loader.classList.add('is-leaving');
  setTimeout(() => {
    loader.classList.add('is-done');
  }, 500);
}

document.getElementById('sound').addEventListener('click', () => enterSite(true));
document.getElementById('enternosound').addEventListener('click', () => enterSite(false));

const mods = document.querySelectorAll('.mod');

const sections = {
  spiral: document.getElementById('workspiral'),
  list: document.getElementById('worklist')
};

const aboutEl = document.getElementById('about');
const contactEl = document.getElementById('contact');
const modsEl = document.getElementById('viewdif');

let route = 'works';

function render() {
  const mode = localStorage.getItem('mode') || 'spiral';
  const isWorks = route === 'works';

  sections.spiral.classList.toggle('is-hidden', !isWorks || mode !== 'spiral');
  sections.list.classList.toggle('is-hidden', !isWorks || mode !== 'list');
  aboutEl.classList.toggle('is-hidden', route !== 'about');
  contactEl.classList.toggle('is-hidden', route !== 'contact');

  mods.forEach((x) => x.classList.toggle('on', x.dataset.mode === mode));
  modsEl.classList.toggle('is-faded', !isWorks);
  document.body.classList.toggle('dark', (isWorks && mode === 'list') || route === 'about');
  window.scrollTo(0, 0);
}

function showMode(mode) {
  localStorage.setItem('mode', mode);
  route = 'works';
  render();
}

mods.forEach((m) => {
  m.querySelector('button').addEventListener('click', () => showMode(m.dataset.mode));
});

const menuBar = document.getElementById('menubar');
const menuBackdrop = document.getElementById('menubackdrop');
const menuOpen = document.getElementById('menuopen');

function setMenu(open) {
  menuBar.classList.toggle('is-open', open);
  menuBackdrop.classList.toggle('is-open', open);
  menuOpen.setAttribute('aria-expanded', String(open));
  if (window.playSound) window.playSound(open ? 'longclick' : 'close');
}

menuOpen.addEventListener('click', () => setMenu(true));
document.getElementById('menuclose').addEventListener('click', () => setMenu(false));
menuBackdrop.addEventListener('click', () => setMenu(false));

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') setMenu(false);
});

document.querySelectorAll('.menulink').forEach((link) => {
  link.addEventListener('click', (e) => {
    e.preventDefault();
    route = link.dataset.route;
    render();
    setMenu(false);
  });
});

render();

const PROJECTS = [
  { name: 'Notifio', image: './assets/projects/notifio-hero.png', url: 'https://github.com/he3vn/Notifio' },
  { name: 'Aroe', image: './assets/projects/aroe-tui.png', url: 'https://github.com/he3vn/Aroe' },
  { name: 'Re-Beats', image: './assets/projects/rebeats-menu.png', url: 'https://github.com/he3vn/Re-Beats' },
  { name: 'ReBook', image: './assets/projects/rebook-hero.jpg', url: 'https://github.com/he3vn/ReBook' },
  { name: 'MyPortfolio', image: './assets/projects/myportfolio-hero.png', url: 'https://github.com/he3vn/MyPortfolio' },
  { name: 'HackClubbieHakari', image: './assets/projects/arch-showcase.png', url: 'https://github.com/he3vn/HackClubbieHakari' }
];

const listView = document.getElementById('worklist');
const cursorWrap = document.getElementById('cursorwrap');
const pillWrap = document.getElementById('hoverpillwrap');
const pillImg = pillWrap.querySelector('img');
const pillName = pillWrap.querySelector('strong');

let hovered = null;
let raf = null;
let stack = [];
let scale = 0.55;
const cur = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
const tgt = { x: cur.x, y: cur.y };

listView.addEventListener('mousemove', (e) => {
  tgt.x = e.clientX;
  tgt.y = e.clientY;
});

function tick() {
  if (!hovered) {
    raf = null;
    return;
  }
  cur.x += (tgt.x - cur.x) * 0.18;
  cur.y += (tgt.y - cur.y) * 0.18;
  scale += (1 - scale) * 0.18;
  cursorWrap.style.transform =
    'translate3d(' + cur.x.toFixed(1) + 'px,' + cur.y.toFixed(1) + 'px,0) translate(-25%,-75%) scale(' + scale.toFixed(3) + ')';
  raf = requestAnimationFrame(tick);
}

document.querySelectorAll('.list-item').forEach((row) => {
  const btn = row.querySelector('button');
  const project = PROJECTS.find((p) => p.name === btn.textContent.trim());
  if (!project) return;

  row.addEventListener('mouseenter', () => {
    if (window.playSound) window.playSound('hover');
    if (!hovered) scale = 0.55;
    hovered = project;

    if (!stack.length || stack[stack.length - 1].name !== project.name) {
      stack.push(project);
      if (stack.length > 3) stack.shift();
      cursorWrap.innerHTML = stack
        .map((p) => '<img class="cursorimg" src="' + p.image + '" alt="">')
        .join('');
    }

    cursorWrap.classList.remove('hidden-cursor');
    pillImg.src = project.image;
    pillName.textContent = project.name;
    pillWrap.classList.add('visible');

    if (!raf) raf = requestAnimationFrame(tick);
  });

  row.addEventListener('mouseleave', () => {
    hovered = null;
    cursorWrap.classList.add('hidden-cursor');
    pillWrap.classList.remove('visible');
  });

  btn.addEventListener('click', () => {
    window.open(project.url, '_blank', 'noopener');
  });
});