import { createSpeechSession, isGoStraight, speechErrorMessage } from './speech.js?v=speech-start-2';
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
    show('retry', 'Please try again! ' + speechErrorMessage(error));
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
