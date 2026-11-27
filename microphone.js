import { createSpeechSession, isGoStraight } from './speech.js?v=classroom-1';
import { missionPage, setMicrophoneReady } from './readiness.js?v=mission-4';

const mission = new URLSearchParams(location.search).get('mission');

const button = document.querySelector('#speak');
const status = document.querySelector('#status');
const heard = document.querySelector('#heard');

const states = {
  ready: 'Tap to Speak',
  starting: 'Starting microphone…',
  listening: 'Listening...',
  recognizing: 'Understanding your direction...',
  retry: 'Try Again',
  unsupported: 'Microphone unavailable',
};

function show(state, message = '') {
  button.dataset.state = state;
  button.disabled = !['ready', 'retry'].includes(state);
  button.setAttribute('aria-label', states[state]);
  status.textContent = message || states[state];
}

const errors = {
  'not-allowed': 'In Safari, open the page menu, choose Website Settings, and allow Microphone access. Then try again.',
  'service-not-allowed': 'Speech recognition is blocked. Ask your teacher to check Safari and school device settings.',
  'audio-capture': 'The microphone could not start. Check that another app is not using it and try again.',
  network: 'The speech service could not connect. Check your Wi-Fi and try again.',
  timeout: 'The microphone timed out. Tap Try Again and speak after you see Listening.',
  'no-speech': 'No words were recognized. Speak close to your iPad.',
  'language-not-supported': 'English speech recognition is unavailable. Ask your teacher to check your device’s speech settings.',
};

const speech = createSpeechSession({
  onState: (state) => show(state),
  onResult(words) {
    heard.hidden = false;
    heard.textContent = 'Heard: “' + words + '”';
    if (!isGoStraight(words)) {
      show('retry', 'Please try again! Say “Go straight!”');
      return;
    }
    setMicrophoneReady();
    show('ready', 'Microphone Ready! Let’s Play!');
    button.disabled = true;
    const next = setTimeout(() => location.replace(missionPage(mission)), 700);
    window.addEventListener('pagehide', () => clearTimeout(next), { once: true });
  },
  onError(error) {
    show('retry', 'Please try again! ' + (errors[error] || 'Tap Try Again to restart the microphone.'));
  },
});

if (!window.isSecureContext) {
  show('unsupported', 'Open the HTTPS version of this page to use the microphone.');
} else if (!speech.supported) {
  show('unsupported', 'This browser does not offer speech recognition. Ask your teacher to check Safari on this iPad.');
} else {
  show('ready', 'Tap the microphone to start.');
  button.addEventListener('click', () => {
    heard.hidden = true;
    heard.textContent = '';
    speech.start();
  });
  const interrupt = () => {
    if (!['starting', 'listening', 'recognizing'].includes(button.dataset.state)) return;
    speech.cancel();
    show('retry', 'The microphone session was interrupted. Please try again!');
  };
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) interrupt();
  });
  window.addEventListener('pagehide', interrupt);
}
