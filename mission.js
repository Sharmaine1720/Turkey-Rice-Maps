import { createSpeechSession, parseMovement } from './speech.js?v=classroom-1';
import { createNavigation, sampleEdge } from './navigation.js?v=classroom-1';
import { missions } from './maps.js?v=classroom-1';

const query = new URLSearchParams(location.search);
const pageMission = Number(document.querySelector('.game').dataset.mission) || 1;
const missionNumber = pageMission === 1 && query.get('level') === '2' ? 2 : pageMission;
const mission = missions[missionNumber];
const { mapSize, nodes, initialHeading } = mission;
const { chooseEdge, drawGraph, scoreMission, start, destination } = createNavigation(mission);
const byId = (id) => document.getElementById(id);

document.title = mission.title + ' | Pikmin’s Turkey Rice Adventure!';
byId('mission-title').textContent = mission.title;
byId('restaurant').textContent = mission.restaurant;
byId('restaurant-zh').textContent = mission.chinese;
byId('result-restaurant').textContent = 'You found ' + mission.restaurant + '!';
const character = './assets/characters/pikmin' + missionNumber + '.webp';
const originalCharacter = './pikmin' + missionNumber + '.jpg';
for (const image of document.querySelectorAll('.mission-character')) {
  function useOriginal() {
    image.dataset.original = 'true';
    if (image.getAttribute('src') !== originalCharacter) image.src = originalCharacter;
  }
  image.addEventListener('error', useOriginal, { once: true });
  image.width = mission.spriteWidth;
  if (image.getAttribute('src') !== character) image.src = character;
  else if (image.complete && image.naturalWidth === 0) useOriginal();
}
byId('mission-icon').href = character;

const stage = byId('stage');
const map = byId('map');
const sprite = byId('sprite');
const mic = byId('mic');
const undo = byId('undo');
const history = [];
const status = byId('status');
const heard = byId('heard');
const result = byId('result');
const retry = byId('retry');
const mapStatus = byId('load-status');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const labels = {
  ready: 'Tap to Speak',
  starting: 'Starting microphone…',
  listening: 'Listening...',
  recognizing: 'Understanding…',
  moving: 'Pikmin is walking!',
  retry: 'Try Again',
};
const errors = {
  'not-allowed': 'Allow microphone access in Safari’s Website Settings, then try again.',
  'service-not-allowed': 'Ask your teacher to check Safari and school device settings.',
  network: 'Check your Wi-Fi and try again.',
  timeout: 'Tap again and speak when you see Listening.',
  'no-speech': 'Speak close to your iPad.',
};
let node = start;
let facing = initialHeading;
let previous = null;
let commands = 0;
let traveled = 0;
let frame = 0;
let mapImage;
let mapReady = false;
let attempt = 0;

function place([x, y], direction) {
  sprite.style.left = (100 * x / mapSize.width) + '%';
  sprite.style.top = (100 * y / mapSize.height) + '%';
  byId('facing').style.transform = 'rotate(' + (direction + Math.PI / 2) + 'rad)';
}

function resizeMap() {
  const scale = Math.min(stage.clientWidth / mapSize.width, stage.clientHeight / mapSize.height);
  map.style.width = (mapSize.width * scale) + 'px';
  map.style.height = (mapSize.height * scale) + 'px';
}

const speech = createSpeechSession({
  onState(state) {
    show(state, state === 'recognizing' ? 'Understanding your direction...' : labels[state]);
  },
  onResult(words) {
    heard.textContent = 'Heard: “' + words + '”';
    heard.hidden = false;
    const command = parseMovement(words);
    if (!command) {
      show('retry', 'Please try again! Say one direction.');
      return;
    }
    const edge = chooseEdge(node, facing, command, previous);
    if (!edge) {
      show('retry', 'Oops! There’s no road there. Try another direction!');
      return;
    }
    walk(edge);
  },
  onError(error) {
    show('retry', 'Please try again! ' + (errors[error] || 'Tap to start a new microphone session.'));
  },
});

function show(state, message) {
  mic.dataset.state = state;
  mic.setAttribute('aria-label', labels[state]);
  const available = isSecureContext && speech.supported;
  const idle = ['ready', 'retry'].includes(state);
  mic.disabled = !available || !mapReady || !idle;
  undo.disabled = !idle || !history.length;
  status.textContent = !available
    ? (isSecureContext ? 'Speech recognition is unavailable in this browser.' : 'Open the HTTPS page to use voice controls.')
    : message;
}

function showResult() {
  const score = scoreMission(commands, traveled, true);
  byId('score').textContent = score + ' / 100';
  byId('commands').textContent = commands + ' successful directions';
  for (const element of [stage, document.querySelector('.voice'), document.querySelector('.privacy')]) {
    element.hidden = true;
  }
  result.hidden = false;
  result.focus();
}

function walk(edge) {
  show('moving', 'Pikmin is walking!');
  sprite.dataset.walking = String(!reducedMotion.matches);
  const duration = reducedMotion.matches ? 100 : Math.min(2000, Math.max(650, edge.length * 3.5));
  const started = performance.now();

  function tick(now) {
    const progress = Math.min(Math.max((now - started) / duration, 0), 1);
    const { point, facing: direction } = sampleEdge(edge, progress);
    place(point, direction);
    if (progress < 1) {
      frame = requestAnimationFrame(tick);
      return;
    }
    frame = 0;
    sprite.dataset.walking = 'false';
    history.push({ node, facing, previous });
    previous = node;
    node = edge.to;
    facing = edge.arrival;
    commands += 1;
    traveled += edge.length;
    if (node === destination) {
      speech.cancel();
      showResult();
    } else if (!['straight', 'left', 'right'].some((command) => chooseEdge(node, facing, command, previous))) {
      show('ready', 'This road ends here. Try Undo Last Move.');
    } else {
      show('ready', 'Which way now?');
    }
  }

  frame = requestAnimationFrame(tick);
}

function reset() {
  speech.cancel();
  cancelAnimationFrame(frame);
  frame = 0;
  sprite.dataset.walking = 'false';
  node = start;
  previous = null;
  facing = initialHeading;
  commands = traveled = 0;
  history.length = 0;
  result.hidden = true;
  stage.hidden = false;
  document.querySelector('.voice').hidden = false;
  document.querySelector('.privacy').hidden = false;
  heard.hidden = true;
  resizeMap();
  place(nodes[node], facing);
  show('ready', 'Where should I go?');
}

function loadMap() {
  attempt += 1;
  retry.hidden = true;
  mapStatus.textContent = 'Loading the map…';
  const image = new Image();
  image.alt = 'Map ' + missionNumber + '. Sing An Elementary School and ' + mission.restaurant + '.';
  image.width = mapSize.width;
  image.height = mapSize.height;
  const timeout = setTimeout(() => finish(false), 7000);

  function finish(loaded) {
    clearTimeout(timeout);
    image.onload = image.onerror = null;
    if (!loaded) {
      mapStatus.textContent = 'The map could not load. Check your Wi-Fi and try again.';
      retry.hidden = false;
      return;
    }
    mapImage?.remove();
    mapImage = image;
    map.prepend(image);
    mapReady = true;
    map.hidden = false;
    byId('load').hidden = true;
    reset();
  }

  image.onload = () => finish(true);
  image.onerror = () => finish(false);
  const source = './map' + missionNumber + '.jpg?v=20261127';
  image.src = attempt === 1 ? source : source + '&retry=' + attempt;
}

undo.addEventListener('click', () => {
  if (undo.disabled) return;
  const saved = history.pop();
  ({ node, facing, previous } = saved);
  place(nodes[node], facing);
  heard.hidden = true;
  show('ready', 'Back at the previous spot. Which way now?');
});
retry.addEventListener('click', loadMap);
byId('restart').addEventListener('click', reset);
byId('replay').addEventListener('click', () => {
  reset();
  mic.focus();
});
mic.addEventListener('click', () => {
  heard.hidden = true;
  speech.start();
});
function interrupt() {
  if (!['starting', 'listening', 'recognizing'].includes(mic.dataset.state)) return;
  speech.cancel();
  show('retry', 'The microphone session was interrupted. Please try again!');
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden) interrupt();
});
window.addEventListener('pagehide', interrupt);
if ('ResizeObserver' in window) new ResizeObserver(resizeMap).observe(stage);
else window.addEventListener('resize', resizeMap);

const localPreview = ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
if (localPreview && query.get('debug') === '1') {
  byId('debug').hidden = false;
  drawGraph(byId('debug'));
}

show('ready', 'Where should I go?');
loadMap();
