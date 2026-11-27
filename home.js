import { microphoneReady, missionPage } from './readiness.js';

const art = document.querySelector('#poster-art');
const notice = document.querySelector('#notice');
const message = document.querySelector('#message');
const retry = document.querySelector('#retry-home');
const links = document.querySelectorAll('a[data-mission]');
let opening = false;
let ready = false;
let attempt = 0;
let timer;
let dismiss;

function notify(text, canRetry = false) {
  clearTimeout(dismiss);
  notice.hidden = false;
  message.textContent = text;
  retry.hidden = !canRetry;
  if (!canRetry) dismiss = setTimeout(() => { notice.hidden = true; }, 4000);
}

function checkArt() {
  if (!art.complete) return;
  clearTimeout(timer);
  ready = art.naturalWidth > 0;
  if (ready) {
    notice.hidden = true;
    return;
  }
  notify('The home picture could not load. Check Wi-Fi and try again.', true);
}

function waitForArt() {
  clearTimeout(timer);
  timer = setTimeout(() => {
    if (!ready) notify('The home picture is taking too long. Try again.', true);
  }, 7000);
  checkArt();
}

art.addEventListener('load', checkArt);
art.addEventListener('error', checkArt);
retry.addEventListener('click', () => {
  retry.hidden = true;
  art.src = './homepage.jpg?retry=' + (++attempt);
  waitForArt();
});
waitForArt();

document.querySelector('.fourth').addEventListener('click', () => {
  notify('Chiayi Ren Turkey Rice is coming soon!');
});

for (const link of links) {
  link.addEventListener('click', (event) => {
    if (opening) {
      event.preventDefault();
      return;
    }
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (microphoneReady()) link.href = missionPage(link.dataset.mission);
    opening = true;
  });
}
window.addEventListener('pageshow', () => {
  opening = false;
  for (const link of links) {
    link.href = microphoneReady()
      ? missionPage(link.dataset.mission)
      : './microphone.html?mission=' + link.dataset.mission;
  }
});
