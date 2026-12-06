const EXPRESSIONS = new Set(['flow', 'repeat', 'rest', 'accent']);
const SCALE = [60, 62, 64, 67, 69, 72, 74, 76, 79];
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
  if (text.length > 250000) throw new Error('This file is too large. Choose a score downloaded from this exhibit.');
  let data;
  try { data = JSON.parse(text); } catch { throw new Error('This file could not be read. Choose a valid JSON score.'); }
  if (data.format !== 'walk-across-time' || data.version !== 1) {
    throw new Error('This file’s format or version is unsupported.');
  }
  return normalizeProfile(data.profile);
}

// Monotone cubic interpolation keeps both the chart and the sound within the nodes' range.
export function makeCurve(events) {
  const points = [...events].sort((a, b) => a.age - b.age);
  const slopes = [];
  for (let i = 0; i < points.length - 1; i++) {
    slopes.push((points[i + 1].score - points[i].score) / (points[i + 1].age - points[i].age));
  }
  const tangents = points.map((point, index) => {
    if (points.length === 1) return 0;
    if (index === 0) return slopes[0];
    if (index === points.length - 1) return slopes.at(-1);
    const left = slopes[index - 1];
    const right = slopes[index];
    if (left * right <= 0) return 0;
    const leftWidth = point.age - points[index - 1].age;
    const rightWidth = points[index + 1].age - point.age;
    const firstWeight = 2 * rightWidth + leftWidth;
    const secondWeight = rightWidth + 2 * leftWidth;
    return (firstWeight + secondWeight) / (firstWeight / left + secondWeight / right);
  });

  function sample(age) {
    if (!points.length || age < points[0].age || age > points.at(-1).age) return null;
    if (points.length === 1) return points[0].score;
    let index = points.findIndex(point => point.age >= age);
    if (index === 0) return points[0].score;
    if (index < 0) index = points.length - 1;
    const left = points[index - 1];
    const right = points[index];
    if (age === right.age) return right.score;
    const width = right.age - left.age;
    const t = (age - left.age) / width;
    const score = (2 * t ** 3 - 3 * t ** 2 + 1) * left.score
      + (t ** 3 - 2 * t ** 2 + t) * width * tangents[index - 1]
      + (-2 * t ** 3 + 3 * t ** 2) * right.score
      + (t ** 3 - t ** 2) * width * tangents[index];
    const value = Number.isFinite(score) ? score : left.score + t * (right.score - left.score);
    return Math.max(0, Math.min(100, value));
  }
  return { points, sample };
}

export function viewRange(profile, focus = 'youth') {
  if (focus === 'full') return { start: 0, end: Math.max(70, Math.ceil(profile.currentAge / 10) * 10) };
  const start = focus === 'adult' && profile.currentAge > 20 ? 20 : profile.currentAge > 10 ? 10 : 0;
  return { start, end: Math.max(1, profile.currentAge) };
}

export function playbackRange(history, profile, mode, includeFuture, focus = 'youth') {
  const view = viewRange(profile, focus);
  if (mode === 'history') {
    const first = history.events[0].age;
    const last = history.events.at(-1).age;
    if (focus === 'full') return { start: first, end: last };
    const end = Math.min(view.end, last);
    return { start: Math.min(view.start, end), end };
  }
  const firstPersonal = profile.events[0]?.age ?? profile.currentAge;
  const first = mode === 'personal' ? firstPersonal : Math.min(history.events[0].age, firstPersonal);
  const start = focus === 'full' ? first : view.start;
  const end = includeFuture && mode !== 'personal' ? Math.max(profile.currentAge, history.events.at(-1).age) : profile.currentAge;
  return { start: Math.min(start, end), end };
}

const CHORDS = [
  [48, 55, 62, 64], [45, 52, 60, 67], [41, 48, 55, 60], [43, 50, 60, 62],
  [48, 55, 62, 64], [45, 52, 60, 67], [43, 50, 60, 62], [48, 55, 60, 64],
];
const HISTORY_SCALE = [67, 69, 72, 74, 76, 79, 81, 84];

function chordContains(chord, pitch) {
  return chord.some(note => note % 12 === pitch % 12);
}

function choosePhrase(track, shape, height, chord, previous = null) {
  const scale = track === 'personal' ? SCALE : HISTORY_SCALE;
  const center = (track === 'personal' ? 62.5 : 69.5) + 0.105 * height;
  let best;
  let bestCost = Infinity;
  for (const a of scale) for (const b of scale) for (const c of scale) {
    if (!chordContains(chord, a) || Math.abs(a - b) > 5 || Math.abs(b - c) > 5) continue;
    const matches = shape === 'rise' ? a < b && b < c
      : shape === 'fall' ? a > b && b > c
      : shape === 'peak' ? a < b && b > c
      : shape === 'dip' ? a > b && b < c
      : a === c && Math.abs(b - a) <= 3;
    if (!matches) continue;
    const distance = Math.abs((a + b + c) / 3 - center);
    const leap = previous === null ? 0 : Math.max(0, Math.abs(a - previous) - 3) * 0.75;
    const resolution = chordContains(chord, c) ? 0 : 2;
    const cost = distance + leap + resolution + 0.09 * (Math.abs(a - b) + Math.abs(b - c));
    if (cost < bestCost) {
      best = [a, b, c];
      bestCost = cost;
    }
  }
  return best;
}

function phraseShape(curve, from, to, events) {
  const start = curve.sample(from);
  const end = curve.sample(to);
  const center = (start + end) / 2;
  // Include the actual turns between the boundary samples, however brief.
  let turn = null;
  let prominence = 0;
  for (const event of events) {
    const above = event.score - Math.max(start, end);
    const below = Math.min(start, end) - event.score;
    if (Math.max(above, below) > prominence) {
      prominence = Math.max(above, below);
      turn = event;
    }
  }
  if (turn && prominence >= 4) {
    return { shape: turn.score > center ? 'peak' : 'dip', height: (center + turn.score) / 2, turn };
  }
  const span = end - start;
  return { shape: span >= 2 ? 'rise' : span <= -2 ? 'fall' : 'level', height: center, turn: null };
}

function phraseRhythm(expression, closing = false) {
  if (expression === 'repeat') return [[0.30, 0, 0.44], [0.92, 1, 0.44], [1.62, 0, 0.44], [2.28, 1, 0.62]];
  if (expression === 'rest') return [[0.30, 0, 0.60], [1.55, 1, 0.48], [2.16, 2, 1.04]];
  return [[0.30, 0, 0.60], [1.07, 1, 0.60], [1.85, 2, closing ? 1.35 : 1.14]];
}

function beatsInSeconds(tempo) {
  return 60 / Math.max(40, Math.min(120, tempo));
}

function freshScore(range, bars, beat) {
  const notes = [];
  const length = bars * 4 * beat;
  const span = range.end - range.start;
  const secondsPerYear = span > 1e-8 ? length / span : length;
  const ageAt = time => Math.min(range.end, range.start + time / secondsPerYear);
  const add = (track, time, midi, beats, velocity, role = 'melody', age = ageAt(time)) => {
    notes.push({ track, time, age, midi, duration: beats * beat, velocity, role });
  };
  function harmony(time, chord, closing) {
    add('harmony', time, chord[0] - 12, closing ? 3.7 : 2.4, 0.32, 'bass');
    chord.slice(1).forEach((midi, index) => add('harmony', time + (0.4 + index * 0.53) * beat,
      midi, closing ? 2.75 : 1.55, 0.19 - index * 0.016, 'harmony'));
  }
  function finish() {
    add('harmony', length, 48, 1.65, 0.24, 'cadence');
    add('harmony', length + 0.04 * beat, 60, 1.5, 0.16, 'cadence');
    notes.sort((a, b) => a.time - b.time);
    return { ...range, bars, notes, secondsPerYear, duration: length + 2.8,
      melodicNotes: notes.filter(note => note.role === 'melody').length };
  }
  return { add, harmony, finish, ageAt, secondsPerYear };
}

function shortPassage(track, event, phrase, beat) {
  const chord = CHORDS[0];
  const score = freshScore({ start: event.age, end: event.age }, 2, beat);
  const pitches = choosePhrase(track, phrase.shape, phrase.height, chord);
  score.harmony(0, chord, false);
  for (const [offset, index, duration] of phraseRhythm(event.expression, true)) {
    score.add(track, offset * beat, pitches[index], duration,
      event.expression === 'accent' && index === 0 ? 0.76 : 0.56);
  }
  score.harmony(4 * beat, CHORDS.at(-1), true);
  return score.finish();
}

export function composePassage(history, profile, track, event, tempo = 72) {
  const events = track === 'personal' ? profile.events : (history.anchors || history.events);
  const curve = makeCurve(events);
  const from = Math.max(events[0].age, event.age - 1);
  const to = Math.min(events.at(-1).age, event.age + 1);
  const phrase = from <= event.age && to >= event.age
    ? phraseShape(curve, from, to, events.filter(point => point.age > from && point.age < to))
    : { shape: 'level', height: event.score };
  phrase.height = event.score;
  return shortPassage(track, event, phrase, beatsInSeconds(tempo));
}

// Age positions are shared in the duet. Individual phrases use the shape of a
// whole interval, with recorded points available even between rhythmic onsets.
export function composeScore(history, profile, mode, includeFuture, tempo = 72, focus = 'youth') {
  let range = playbackRange(history, profile, mode, includeFuture, focus);
  const beat = beatsInSeconds(tempo);
  const tracks = [];
  if (mode !== 'history' && profile.events.length) tracks.push({ name: 'personal', events: profile.events });
  if (mode !== 'personal') tracks.push({ name: 'history', events: history.anchors || history.events });
  const visible = profile.events.filter(event => event.age >= range.start && event.age <= range.end);
  const personalOnly = mode === 'personal'
    || (mode === 'duet' && range.end < (history.anchors || history.events)[0].age);
  if (personalOnly && profile.events.length === 1 && visible.length) {
    return composePassage(history, profile, 'personal', visible[0], tempo);
  }
  if (mode === 'personal' && visible.length) {
    // Keep a short recording audible by letting it occupy a complete phrase.
    const start = Math.max(range.start, profile.events[0].age);
    const end = Math.min(range.end, profile.events.at(-1).age);
    if (start === end) return composePassage(history, profile, 'personal', visible[0], tempo);
    range = { start, end };
  }

  const bars = personalOnly && visible.length <= 2 ? 4 : 8;
  const score = freshScore(range, bars, beat);
  const curves = tracks.map(track => ({ ...track, curve: makeCurve(track.events), previous: null }));
  let turnLedLastBar = false;
  for (let bar = 0; bar < bars; bar++) {
    const time = bar * 4 * beat;
    const closing = bar === bars - 1;
    const chord = closing ? CHORDS.at(-1) : CHORDS[bar];
    score.harmony(time, chord, closing);
    const barStart = score.ageAt(time);
    const barEnd = score.ageAt(time + 4 * beat);
    const active = [];
    for (const track of curves) {
      const from = Math.max(barStart, track.events[0].age);
      const to = Math.min(barEnd, track.events.at(-1).age);
      if (from > to || (from === barEnd && !closing)) continue;
      const events = track.events.filter(event => event.age >= from
        && (event.age < barEnd || (closing && event.age <= barEnd)) && event.age <= to);
      if (from === to && !events.length) continue;
      const phrase = phraseShape(track.curve, from, to, events);
      const expressed = events.filter(event => event.expression && event.expression !== 'flow');
      const closest = expressed.reduce((best, event) => !best || Math.abs(event.age - (from + to) / 2)
        < Math.abs(best.age - (from + to) / 2) ? event : best, null);
      const expression = (phrase.turn?.expression !== 'flow' && phrase.turn?.expression) || closest?.expression || 'flow';
      active.push({ track, from, to, phrase, expression });
    }
    if (!active.length) continue;
    const primary = active[Math.floor(bar / 2) % active.length];
    // Give an isolated entry or a sharp turn one full statement even in a duet.
    const compact = active.find(part => part.from === part.track.events[0].age && part.to === part.track.events.at(-1).age);
    const turn = turnLedLastBar ? null : active.find(part => part.phrase.turn);
    const lead = compact || turn || primary;
    turnLedLastBar = Boolean(lead !== primary && lead === turn);
    const leadNotes = [];
    for (const part of [lead, ...active.filter(part => part !== lead)]) {
      const { track, from, to, phrase, expression } = part;
      const pitches = choosePhrase(track.name, phrase.shape, phrase.height, chord, track.previous);
      const leads = part === lead;
      const rhythm = leads ? phraseRhythm(expression, closing)
        : expression === 'rest' ? [[3.65, 2, 0.33]] : expression === 'repeat' ? [[3.18, 0, 0.30], [3.56, 0, 0.34]] : [[3.25, 2, 0.63]];
      const start = Math.max(time, (from - range.start) * score.secondsPerYear);
      const stop = Math.min(time + 4 * beat, (to - range.start) * score.secondsPerYear);
      const pace = Math.min(1, Math.max(0.30, (stop - start) / (4 * beat)));
      for (const [offset, index, duration] of rhythm) {
        // If an interval is extremely narrow, let its motif ring as a brief grace phrase.
        const noteTime = start + offset * beat * pace;
        const noteAge = Math.max(from, Math.min(to, score.ageAt(noteTime)));
        const length = duration * pace;
        const under = leadNotes.find(note => note.time < noteTime + length * beat && note.end > noteTime);
        const pitch = leads ? pitches[index] : chooseResponse(track.name, pitches[index], chord, under?.pitch);
        const velocity = leads ? (expression === 'accent' && index === 0 ? 0.76 : 0.55) : 0.32;
        score.add(track.name, noteTime, pitch, length, velocity, 'melody', noteAge);
        if (leads) leadNotes.push({ time: noteTime, pitch, end: noteTime + length * beat });
        track.previous = pitch;
      }
    }
  }
  return score.finish();
}

function chooseResponse(track, target, chord, leadPitch) {
  const scale = track === 'personal' ? SCALE : HISTORY_SCALE;
  const chordTones = scale.filter(pitch => chordContains(chord, pitch));
  const spaced = leadPitch === undefined ? chordTones
    : chordTones.filter(pitch => ![0, 1, 2, 10, 11].includes(Math.abs(pitch - leadPitch) % 12));
  return (spaced.length ? spaced : chordTones).reduce((best, pitch) =>
    Math.abs(pitch - target) < Math.abs(best - target) ? pitch : best);
}

export function drawFutureScenario(rows, age, random = Math.random) {
  if (!Number.isFinite(age) || age >= 70) return [];
  let rank = random();
  return rows.filter(row => row.min <= 70 && row.max + 1 > age).map(row => {
    const target = rank * row.shares.reduce((sum, share) => sum + share, 0);
    let threshold = 0;
    const band = row.shares.findIndex(share => (threshold += share) > target);
    // A symmetric step reflected at the edges keeps ranks uniform in every group.
    const next = rank + (random() - 0.5) * 0.62;
    rank = next < 0 ? -next : next > 1 ? 2 - next : next;
    return { label: row.label, band: band < 0 ? 3 : band };
  });
}

export function composeFutureScenario(path, tempo = 72) {
  const beat = beatsInSeconds(tempo);
  const score = freshScore({ start: 0, end: path.length }, path.length, beat);
  const heights = [2, 16, 41, 67];
  let previous = null;
  for (const [index, { band }] of path.entries()) {
    const left = path[index - 1]?.band ?? band;
    const right = path[index + 1]?.band ?? band;
    const shape = band < left && band < right ? 'dip' : band > left && band > right ? 'peak'
      : left < right ? 'rise' : left > right ? 'fall' : 'level';
    const start = index * 4 * beat;
    const closing = index === path.length - 1;
    const chord = closing ? CHORDS.at(-1) : CHORDS[index % CHORDS.length];
    score.harmony(start, chord, closing);
    const pitches = choosePhrase('personal', shape, heights[band], chord, previous);
    for (const [offset, note, length] of phraseRhythm('flow', closing)) {
      score.add('personal', start + offset * beat, pitches[note], length, band === 0 ? 0.46 : 0.55);
    }
    previous = pitches.at(-1);
  }
  return score.finish();
}

export function composeDistribution(row) {
  const notes = [];
  const pitches = [48, 60, 64, 72];
  for (let bar = 0; bar < 4; bar++) row.shares.forEach((share, index) => {
    notes.push({ track: 'personal', role: 'distribution', midi: pitches[index],
      age: bar + index / 4, time: bar * 2.5 + index * 0.625,
      duration: 2.2, velocity: share / 100 * 0.9 });
  });
  return { start: 0, end: 4, secondsPerYear: 2.5, duration: 12.5, notes };
}
