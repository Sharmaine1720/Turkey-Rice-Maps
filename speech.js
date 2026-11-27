export function createSpeechSession({
  Recognition = globalThis.SpeechRecognition || globalThis.webkitSpeechRecognition,
  timeoutMs = 9000,
  onState,
  onResult,
  onError,
}) {
  let active = null;

  function finish(session, callback, value) {
    if (active !== session) return;
    active = null;
    clearTimeout(session.timer);
    const recognition = session.recognition;
    recognition.onstart = recognition.onspeechend = recognition.onresult =
      recognition.onerror = recognition.onend = null;
    try { recognition.abort(); } catch { /* Already stopped. */ }
    callback?.(value);
  }

  return {
    supported: Boolean(Recognition),
    start() {
      if (active || !Recognition) return false;
      let recognition;
      try {
        recognition = new Recognition();
        recognition.lang = 'en-US';
        recognition.continuous = false;
        recognition.interimResults = false;
        recognition.maxAlternatives = 1;
      } catch {
        onError('start-failed');
        return false;
      }
      const session = { recognition };
      active = session;
      recognition.onstart = () => {
        if (active === session) onState('listening');
      };
      recognition.onspeechend = () => {
        if (active === session) onState('recognizing');
      };
      recognition.onresult = (event) => {
        const result = event.results[event.resultIndex ?? 0];
        if (!result?.isFinal) return;
        const words = result[0]?.transcript?.trim();
        if (words) finish(session, onResult, words);
        else finish(session, onError, 'no-speech');
      };
      recognition.onerror = (event) => finish(session, onError, event.error);
      recognition.onend = () => finish(session, onError, 'no-speech');
      session.timer = setTimeout(() => finish(session, onError, 'timeout'), timeoutMs);
      onState('starting');
      try {
        recognition.start();
        return true;
      } catch (error) {
        finish(session, onError, error.name === 'NotAllowedError' ? 'not-allowed' : 'start-failed');
        return false;
      }
    },
    cancel() {
      if (active) finish(active);
    },
  };
}

export function isGoStraight(words) {
  const normalized = words.toLowerCase().replace(/[.!?]+$/u, '').trim().replace(/\s+/gu, ' ');
  return /^(?:please )?go straight(?: ahead)?(?: please)?$/u.test(normalized);
}

export function parseMovement(words) {
  const normalized = words.toLowerCase()
    .replace(/['’]/gu, '')
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .trim()
    .replace(/\s+/gu, ' ')
    .replace(/^please /u, '')
    .replace(/ please$/u, '');
  const patterns = [
    ['straight', /^go straight(?: ahead)?(?: (?:on|along|down|up) .+)?$/u],
    ['left', /^turn left(?: (?:at|on|onto|into) .+)?$/u],
    ['right', /^turn right(?: (?:at|on|onto|into) .+)?$/u],
    ['cross', /^cross (?:the )?(?:road|street|.+ (?:road|street|rd|st))$/u],
    ['around', /^(?:turn around|make (?:a )?u ?turn)$/u],
  ];
  const commands = normalized.match(/\b(?:go straight|turn (?:left|right|around)|cross|(?:make (?:a )?)?u ?turn)\b/gu);
  if (commands?.length !== 1 || /\b(?:and|then|or|dont|not)\b/u.test(normalized)) return null;
  return patterns.find(([, pattern]) => pattern.test(normalized))?.[0] ?? null;
}
