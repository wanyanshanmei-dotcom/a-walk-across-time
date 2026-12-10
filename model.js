import {
  pythonDict, make_curve, view_range, playback_range, compose_passage, compose_score,
  draw_future_scenario, imagined_events,
} from './engine.js?v=python-engine';

const EXPRESSIONS = new Set(['flow', 'repeat', 'rest', 'accent']);
export const STORAGE_KEY = 'walk-across-time:v1';

export function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

export function scoreLabel(score) {
  if (score < 20) return 'Very hard';
  if (score < 40) return 'Somewhat hard';
  if (score < 60) return 'Steady';
  if (score < 80) return 'Pretty good';
  return 'Very good';
}

export function normalizeProfile(raw) {
  if (!raw || typeof raw !== 'object' || !Array.isArray(raw.events)) {
    throw new Error('This file contains no readable life entries.');
  }
  const name = typeof raw.name === 'string' ? raw.name.trim() : '';
  if (name.length > 30) throw new Error('Use a name of 30 characters or fewer.');
  if (raw.events.length > 120) throw new Error('A story can hold up to 120 entries.');
  const ages = new Set();
  const events = raw.events.map((event, index) => {
    if (!event || typeof event !== 'object') throw new Error('One of the entries is incomplete.');
    if (!Number.isFinite(event.age) || event.age < 0 || event.age > 110) {
      throw new Error('Each entry’s age must be between 0 and 110.');
    }
    if (ages.has(event.age)) throw new Error('Combine experiences at the same age in one entry, or use a half-year to distinguish them.');
    ages.add(event.age);
    if (!Number.isFinite(event.score) || event.score < 0 || event.score > 100) {
      throw new Error('Each entry’s height must be between 0 and 100.');
    }
    const title = typeof event.title === 'string' ? event.title.trim() : '';
    const description = typeof event.description === 'string' ? event.description.trim() : '';
    if (title.length > 60 || description.length > 1000) throw new Error('An entry is too long. Shorten it before saving.');
    return {
      id: typeof event.id === 'string' && event.id.length < 100 ? event.id : 'imported-' + index,
      age: event.age,
      score: event.score,
      title: title || 'Untitled entry',
      description,
      expression: EXPRESSIONS.has(event.expression) ? event.expression : 'flow',
    };
  }).sort((a, b) => a.age - b.age);
  const ids = new Set();
  events.forEach((event, index) => {
    if (ids.has(event.id)) {
      let candidate = 'node-' + index + '-' + event.age;
      while (ids.has(candidate)) candidate += '-copy';
      event.id = candidate;
    }
    ids.add(event.id);
  });
  // The score ends at the latest entry. Keep the version 1 field for existing saved scores.
  const currentAge = events.at(-1)?.age ?? 0;
  return { name: name || 'Me', currentAge, kind: raw.kind === 'example' && events.length ? 'example' : 'personal', events };
}

export function serializeProfile(profile) {
  return JSON.stringify({ format: 'walk-across-time', version: 1, profile: normalizeProfile(profile) }, null, 2);
}

export function parseProfile(text) {
  if (text.length > 250000) throw new Error('This file is too large. Choose an entries file downloaded from this exhibit.');
  let data;
  try { data = JSON.parse(text); } catch { throw new Error('This file could not be read. Choose a valid JSON score.'); }
  if (data.format !== 'walk-across-time' || data.version !== 1) {
    throw new Error('This file’s format or version is unsupported.');
  }
  return normalizeProfile(data.profile);
}

// Draw with the same interpolator that the Python score engine uses.
export const makeCurve = make_curve;
export const viewRange = view_range;
export const playbackRange = playback_range;
export const imaginedEvents = imagined_events;

// Transcrypt dictionaries supply Python's dict.get() without altering the exhibit's data.
const engineEvent = event => pythonDict({ ...event });
const engineProfile = profile => ({ ...profile, events: profile.events.map(engineEvent) });
const engineHistory = history => pythonDict({
  ...history,
  events: history.events.map(engineEvent),
  anchors: history.anchors?.map(engineEvent),
});

export function composePassage(history, profile, track, event, tempo = 72) {
  return compose_passage(engineHistory(history), engineProfile(profile), track, engineEvent(event), tempo);
}

export function composeScore(history, profile, mode, includeFuture, tempo = 72, focus = 'youth', imagined = []) {
  return compose_score(engineHistory(history), engineProfile(profile), mode, includeFuture, tempo, focus,
    imagined.map(engineEvent));
}

export function drawFutureScenario(rows, age, random = Math.random) {
  return draw_future_scenario(rows, age, random);
}
