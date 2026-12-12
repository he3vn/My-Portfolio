const loader = document.getElementById('intro');

function enterSite() {
  loader.classList.add('is-leaving');
  setTimeout(() => {
    loader.classList.add('is-done');
  }, 500);
}

document.getElementById('sound').addEventListener('click', enterSite);
document.getElementById('enternosound').addEventListener('click', enterSite);