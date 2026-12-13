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

document.getElementById('about').classList.add('is-hidden');
document.getElementById('contact').classList.add('is-hidden');

function showMode(mode) {
  localStorage.setItem('mode', mode);
  Object.keys(sections).forEach((key) => {
    sections[key].classList.toggle('is-hidden', key !== mode);
  });
  mods.forEach((x) => x.classList.toggle('on', x.dataset.mode === mode));
  document.body.classList.toggle('dark', mode === 'list');
  window.scrollTo(0, 0);
}

mods.forEach((m) => {
  m.querySelector('button').addEventListener('click', () => {
    showMode(m.dataset.mode);
  });
});

showMode(localStorage.getItem('mode') || 'spiral');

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