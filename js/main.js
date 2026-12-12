const loader = document.getElementById('intro');
function enterSite() {
  loader.classList.add('is-leaving');
  setTimeout(() => {
    loader.classList.add('is-done');
  }, 500);
}

document.getElementById('sound').addEventListener('click', enterSite);
document.getElementById('enternosound').addEventListener('click', enterSite);
//The mods/page switching part
const mods = document.querySelectorAll('.mod');

mods.forEach((m) => {
  m.querySelector('button').addEventListener('click', () => {
    mods.forEach((x) => x.classList.remove('on'));
    m.classList.add('on');
  });
});