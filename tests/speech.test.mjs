import assert from 'node:assert/strict';
import test from 'node:test';
import { createSpeechSession, isGoStraight } from '../speech.js';

function setup(timeoutMs) {
  const states = [];
  const transcripts = [];
  const errors = [];
  const instances = [];

  class Recognition {
    constructor() { instances.push(this); }
    start() { this.onstart?.(); }
    abort() { this.aborted = true; }
    say(transcript, isFinal = true) {
      this.onresult?.({ results: [Object.assign([{ transcript }], { isFinal })] });
    }
  }

  const speech = createSpeechSession({
    Recognition,
    timeoutMs,
    onState: (state) => states.push(state),
    onResult: (words) => transcripts.push(words),
    onError: (error) => errors.push(error),
  });

  return { speech, instances, states, transcripts, errors };
}

test('accepts the practice phrase and rejects unrelated or conflicting speech', () => {
  for (const words of ['GO STRAIGHT!', 'Go straight ahead.', 'Please go straight']) {
    assert.equal(isGoStraight(words), true, words);
  }
  for (const words of ['turn left', 'go straight then turn right', 'do not go straight', 'warp']) {
    assert.equal(isGoStraight(words), false, words);
  }
});

test('detects a browser without speech recognition', () => {
  const speech = createSpeechSession({ Recognition: null });
  assert.equal(speech.supported, false);
  assert.equal(speech.start(), false);
});

test('requests a single English session and delivers one final result', () => {
  const { speech, instances, states, transcripts } = setup();
  assert.equal(instances.length, 0);
  assert.equal(speech.start(), true);
  assert.equal(speech.start(), false);
  const [recognition] = instances;
  assert.equal(recognition.lang, 'en-US');
  assert.equal(recognition.continuous, false);
  assert.equal(recognition.interimResults, false);
  recognition.say('go', false);
  recognition.onspeechend();
  const staleResult = recognition.onresult;
  recognition.say('Go straight!');
  staleResult({ results: [Object.assign([{ transcript: 'again' }], { isFinal: true })] });
  assert.equal(recognition.aborted, true);
  assert.deepEqual(states, ['starting', 'listening', 'recognizing']);
  assert.deepEqual(transcripts, ['Go straight!']);
});

test('errors and silence permit retry', (context) => {
  context.mock.timers.enable({ apis: ['setTimeout'] });
  const { speech, instances, errors } = setup();
  for (const error of ['not-allowed', 'network', 'audio-capture']) {
    assert.equal(speech.start(), true);
    instances.at(-1).onerror({ error });
    assert.equal(instances.at(-1).aborted, true);
  }
  assert.equal(speech.start(), true);
  instances.at(-1).onend();
  context.mock.timers.tick(300);
  assert.deepEqual(errors, ['not-allowed', 'network', 'audio-capture', 'no-speech']);
});

test('a synchronous permission error releases the session', () => {
  const errors = [];
  class Denied {
    start() { throw new DOMException('Permission denied', 'NotAllowedError'); }
    abort() {}
  }
  const speech = createSpeechSession({
    Recognition: Denied,
    onState() {},
    onError: (error) => errors.push(error),
  });
  assert.equal(speech.start(), false);
  assert.equal(speech.start(), false);
  assert.deepEqual(errors, ['not-allowed', 'not-allowed']);
});

test('times out, releases the session, and permits retry', (context) => {
  context.mock.timers.enable({ apis: ['setTimeout'] });
  const { speech, instances, errors } = setup(9000);
  speech.start();
  context.mock.timers.tick(8999);
  assert.deepEqual(errors, []);
  context.mock.timers.tick(1);
  assert.deepEqual(errors, ['timeout']);
  assert.equal(instances[0].aborted, true);
  assert.equal(speech.start(), true);
  speech.cancel();
});

test('cancel discards delayed events even after a new session starts', () => {
  const { speech, instances, transcripts, errors } = setup();
  speech.start();
  const staleResult = instances[0].onresult;
  const staleError = instances[0].onerror;
  speech.cancel();
  speech.start();
  staleResult({ results: [Object.assign([{ transcript: 'old' }], { isFinal: true })] });
  staleError({ error: 'network' });
  instances[1].say('Go straight');
  assert.deepEqual(transcripts, ['Go straight']);
  assert.deepEqual(errors, []);
});

test('a final transcript queued just after the end event is accepted', (context) => {
  context.mock.timers.enable({ apis: ['setTimeout'] });
  const { speech, instances, transcripts, errors } = setup();
  speech.start();
  const [recognition] = instances;
  recognition.onend();
  context.mock.timers.tick(100);
  recognition.say('Go straight');
  context.mock.timers.tick(300);
  assert.deepEqual(transcripts, ['Go straight']);
  assert.deepEqual(errors, []);
  assert.equal(recognition.aborted, undefined);
});

test('unrecognized sound and silent sessions report different failures', (context) => {
  context.mock.timers.enable({ apis: ['setTimeout'] });
  const { speech, instances, errors } = setup();
  speech.start();
  instances.at(-1).onsoundstart();
  instances.at(-1).onend();
  context.mock.timers.tick(300);
  speech.start();
  instances.at(-1).onnomatch();
  speech.start();
  instances.at(-1).onend();
  context.mock.timers.tick(300);
  assert.deepEqual(errors, ['no-match', 'no-match', 'no-speech']);
});

test('audio start shows Listening even if the browser skips the start event', () => {
  const states = [];
  let recognition;
  class AudioOnly {
    constructor() { recognition = this; }
    start() { this.onaudiostart(); }
    abort() {}
  }
  const speech = createSpeechSession({
    Recognition: AudioOnly, onState: state => states.push(state), onError: assert.fail,
  });
  speech.start();
  recognition.onstart();
  assert.deepEqual(states, ['starting', 'listening']);
  speech.cancel();
});

test('a browser that ends before starting gets a distinct retry error', (context) => {
  context.mock.timers.enable({ apis: ['setTimeout'] });
  const states = [];
  const errors = [];
  class EndsEarly {
    start() { this.onend(); }
    abort() {}
  }
  const speech = createSpeechSession({
    Recognition: EndsEarly, onState: state => states.push(state), onError: error => errors.push(error),
  });
  speech.start();
  context.mock.timers.tick(300);
  assert.deepEqual(states, ['starting']);
  assert.deepEqual(errors, ['ended-before-listening']);
  assert.equal(speech.start(), true);
  speech.cancel();
});
