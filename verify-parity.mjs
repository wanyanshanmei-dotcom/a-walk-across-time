import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const baselinePath = process.argv[2];
assert(baselinePath, 'Usage: node verify-parity.mjs /path/to/original/model.js');
const dist = new URL('./dist/', import.meta.url);
const site = existsSync(new URL('index.html', dist)) ? dist : new URL('./', import.meta.url);
const [baseline, current, { EXAMPLE_PROFILE, SU_SHI }, { WELLBEING }] = await Promise.all([
  import(pathToFileURL(resolve(baselinePath))),
  import(new URL('model.js', site)),
  import(new URL('data.js', site)),
  import(new URL('stats-data.js', site)),
]);

// Compare the full output, including note order. Allow only floating-point
// differences in sampled heights and continuous score coordinates.
const continuousFields = new Set(['sample', 'time', 'age', 'duration', 'secondsPerYear', 'velocity']);
function compare(actual, expected, path, field) {
  if (typeof expected === 'number' && continuousFields.has(field)) {
    assert(typeof actual === 'number' && Math.abs(actual - expected) <= 1e-9,
      `${path}: expected ${expected}, received ${actual}`);
  } else if (expected !== null && typeof expected === 'object') {
    assert(actual !== null && typeof actual === 'object', path);
    assert.equal(Array.isArray(actual), Array.isArray(expected), path);
    assert.deepEqual(Object.keys(actual).sort(), Object.keys(expected).sort(), path);
    for (const key of Object.keys(expected)) {
      compare(actual[key], expected[key], `${path}.${key}`, key);
    }
  } else {
    assert.equal(actual, expected, path);
  }
}

function check(output, args, label = output) {
  compare(current[output](...args), baseline[output](...args), label);
}

function checkError(output, input, label) {
  let expected;
  assert.throws(() => baseline[output](input), error => {
    expected = error.message;
    return true;
  });
  assert.throws(() => current[output](input), error => error.message === expected, label);
}

const entry = (age, score, expression = 'flow', id = `age-${age}`) => ({
  age, score, expression, id, title: 'An entry', description: '',
});
const profile = (...events) => baseline.normalizeProfile({ name: 'Example', events });
const empty = profile();
const boundaries = [1, 10, 19, 20, 24, 30, 80, 110].map(age => profile(entry(age, 25)));
const narrow = profile(entry(14.08, 100), entry(14.1, 0));
const expressionProfile = profile(entry(10, 25), entry(20, 90, 'rest'), entry(20.5, 5, 'accent'),
  entry(22, 60, 'repeat'), entry(29, 30));
const spike = profile(entry(10, 50), entry(20.34, 50), entry(20.35, 100), entry(20.36, 50),
  entry(30, 50));

assert.equal(current.STORAGE_KEY, baseline.STORAGE_KEY);
check('clone', [EXAMPLE_PROFILE]);
for (const score of [0, 19.9, 20, 39.9, 40, 59.9, 60, 79.9, 80, 100]) {
  check('scoreLabel', [score], `scoreLabel(${score})`);
}

const legacy = {
  name: '  散步 🚶  ', kind: 'personal', currentAge: 99,
  events: [
    { ...entry(30, 70, 'rest', 'same'), title: '  History  ', description: '  A note  ' },
    { ...entry(10, 15, 'accent', 'same'), title: '' },
    { age: 22.5, score: 45.25, expression: 'unknown' },
    entry(25, 73, 'repeat', 'node-3-30'),
  ],
};
for (const [label, input] of Object.entries({ example: EXAMPLE_PROFILE, empty, legacy })) {
  check('normalizeProfile', [input], `normalizeProfile/${label}`);
  const saved = baseline.serializeProfile(input);
  check('parseProfile', [saved], `parseProfile/${label}`);
  compare(JSON.parse(current.serializeProfile(input)), JSON.parse(saved), `serializeProfile/${label}`);
  compare(baseline.parseProfile(current.serializeProfile(input)), baseline.normalizeProfile(input),
    `original import of new export/${label}`);
}
for (const [label, input] of Object.entries({
  missingEvents: {},
  nameTooLong: { name: '🚶'.repeat(16), events: [] },
  tooManyEntries: { events: Array(121).fill(entry(0, 25)) },
  incompleteEntry: { events: [null] },
  booleanAge: { events: [entry(true, 50)] },
  stringAge: { events: [entry('22', 50)] },
  ageTooHigh: { events: [entry(111, 50)] },
  sameAge: { events: [entry(10, 10), entry(10, 80)] },
  scoreTooLow: { events: [entry(10, -1)] },
  titleTooLong: { events: [{ ...entry(5, 30), title: 'x'.repeat(61) }] },
})) {
  checkError('normalizeProfile', input, label);
}
for (const [label, input] of Object.entries({
  malformedJson: '{',
  largeImport: ' '.repeat(250_001),
  unsupportedVersion: JSON.stringify({ format: 'walk-across-time', version: 2, profile: legacy }),
  unsupportedFormat: JSON.stringify({ format: 'something else', version: 1, profile: legacy }),
  invalidEntries: JSON.stringify({ format: 'walk-across-time', version: 1, profile: { events: [null] } }),
})) {
  checkError('parseProfile', input, label);
}

let curveSamples = 0;
for (const [label, events] of Object.entries({
  history: SU_SHI.anchors, example: EXAMPLE_PROFILE.events, empty: empty.events,
  single: boundaries[0].events, narrow: narrow.events, spike: spike.events,
  unsorted: [...expressionProfile.events].reverse(),
})) {
  const oldCurve = baseline.makeCurve(events);
  const newCurve = current.makeCurve(events);
  compare(newCurve.points, oldCurve.points, `makeCurve/${label}/points`);
  const ages = [...Array.from({ length: 449 }, (_, index) => index / 4 - 1),
    ...events.flatMap(event => [event.age - 1e-5, event.age, event.age + 1e-5])];
  for (const age of ages) {
    compare(newCurve.sample(age), oldCurve.sample(age), `makeCurve/${label}/${age}`, 'sample');
    curveSamples += 1;
  }
}

let scores = 0;
for (const [index, input] of [EXAMPLE_PROFILE, ...boundaries, empty, narrow, expressionProfile, spike].entries()) {
  for (const focus of ['youth', 'adult', 'full']) {
    check('viewRange', [input, focus], `viewRange/${index}/${focus}`);
    for (const mode of ['personal', 'history', 'duet']) {
      for (const future of [false, true]) {
        const label = `composeScore/${index}/${focus}/${mode}/${future}`;
        check('playbackRange', [SU_SHI, input, mode, future, focus], label.replace('composeScore', 'playbackRange'));
        check('composeScore', [SU_SHI, input, mode, future, 72, focus], label);
        scores += 1;
      }
    }
  }
}
for (const tempo of [20, 40, 53, 96, 120, 200]) {
  check('composeScore', [SU_SHI, expressionProfile, 'duet', true, tempo, 'full'], `composeScore/tempo/${tempo}`);
  scores += 1;
}

let passages = 0;
for (const event of SU_SHI.events) {
  check('composePassage', [SU_SHI, EXAMPLE_PROFILE, 'history', event], `composePassage/${event.id}`);
  passages += 1;
}
for (const expression of ['flow', 'rest', 'accent', 'repeat']) {
  for (const age of [10, 20, 22, 29]) {
    const event = { ...expressionProfile.events.find(point => point.age === age), expression };
    check('composePassage', [SU_SHI, expressionProfile, 'personal', event], `composePassage/${expression}/${age}`);
    passages += 1;
  }
}

function randomSequence() {
  const draws = [0.99, 0.99, 0.01, 0.16, 0.35, 0.64, 0.03, 0.02, 0.37, 0.72, 0.6, 0.1, 0.9, 0.45];
  let index = 0;
  return () => draws[index++ % draws.length];
}

let scenarios = 0;
for (const age of [0, 12, 15.9, 16, 19.99, 20, 30, 59, 64, 69.99, 70, 90]) {
  const label = `future/${age}`;
  const oldPath = baseline.drawFutureScenario(WELLBEING.rows, age, randomSequence());
  const newPath = current.drawFutureScenario(WELLBEING.rows, age, randomSequence());
  compare(newPath, oldPath, `${label}/path`);
  const oldEvents = baseline.imaginedEvents(oldPath, age);
  const newEvents = current.imaginedEvents(newPath, age);
  compare(newEvents, oldEvents, `${label}/events`);
  const input = age > 0 ? profile(entry(0, 40), entry(age, 65)) : profile(entry(0, 40));
  for (const mode of ['personal', 'history', 'duet']) {
    compare(current.composeScore(SU_SHI, input, mode, false, 72, 'full', newEvents),
      baseline.composeScore(SU_SHI, input, mode, false, 72, 'full', oldEvents), `${label}/${mode}`);
    scores += 1;
  }
  scenarios += 1;
}

console.log(`Matched the JavaScript baseline for ${scores} complete scores, ${passages} passages, ${curveSamples} curve samples, ${scenarios} future scenarios, and legacy profile import/export and validation.`);
