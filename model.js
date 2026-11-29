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
  const currentAge = raw.currentAge;
  if (!Number.isInteger(currentAge) || currentAge < 1 || currentAge > 110) {
    throw new Error('Enter a whole number between 1 and 110 for your current age.');
  }
  if (!raw.events.length || raw.events.length > 120) {
    throw new Error('Add between 1 and 120 entries. You can start with a single experience.');
  }
  const ages = new Set();
  const events = raw.events.map((event, index) => {
    if (!event || typeof event !== 'object') throw new Error('One of the entries is incomplete.');
    if (!Number.isFinite(event.age) || event.age < 0 || event.age > currentAge) {
      throw new Error('Each entry’s age must be between birth and your current age.');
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
  return { name: name || 'Me', currentAge, kind: raw.kind === 'example' ? 'example' : 'personal', events };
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
    const width = right.age - left.age;
    const t = (age - left.age) / width;
    const score = (2 * t ** 3 - 3 * t ** 2 + 1) * left.score
      + (t ** 3 - 2 * t ** 2 + t) * width * tangents[index - 1]
      + (-2 * t ** 3 + 3 * t ** 2) * right.score
      + (t ** 3 - t ** 2) * width * tangents[index];
    return Math.max(0, Math.min(100, score));
  }
  return { points, sample };
}

export function viewRange(profile, focus = 'youth') {
  if (focus === 'full') return { start: 0, end: Math.max(70, Math.ceil(profile.currentAge / 10) * 10) };
  const start = focus === 'adult' && profile.currentAge > 20 ? 20 : profile.currentAge > 10 ? 10 : 0;
  return { start, end: profile.currentAge };
}

export function playbackRange(history, profile, mode, includeFuture, focus = 'youth') {
  const view = viewRange(profile, focus);
  const first = mode === 'personal' ? profile.events[0].age : Math.min(history.events[0].age, profile.events[0].age);
  const start = focus === 'full' ? first : view.start;
  const end = includeFuture && mode !== 'personal' ? Math.max(profile.currentAge, history.events.at(-1).age) : profile.currentAge;
  return { start: Math.min(start, end), end };
}

// A shared 16-bar form makes the two curves a small composition. It is an artistic
// translation: height sets a register, harmony and voice-leading choose the note.
export function composeScore(history, profile, mode, includeFuture, tempo = 72, focus = 'youth') {
  const range = playbackRange(history, profile, mode, includeFuture, focus);
  const beat = 60 / Math.max(40, Math.min(120, tempo));
  const point = profile.events[0];
  const noHistoryHere = profile.currentAge < history.events[0].age;
  if (profile.events.length === 1 && mode !== 'history' && (mode === 'personal' || noHistoryHere)
      && point.age >= range.start && point.age <= range.end) {
    const melody = SCALE[Math.round(point.score / 100 * 6)];
    const notes = [
      { track: 'personal', role: 'melody', age: point.age, time: 0, midi: melody, duration: beat * 2.8, velocity: 0.65 },
      { track: 'harmony', role: 'cadence', age: point.age, time: 0, midi: 60, duration: beat * 3, velocity: 0.2 },
      { track: 'harmony', role: 'bass', age: point.age, time: 0, midi: 48, duration: beat * 3, velocity: 0.25 },
    ];
    return { start: point.age, end: point.age, bars: 1, notes, secondsPerYear: 1, duration: beat * 4 + 2.8, melodicNotes: 1 };
  }
  const bars = 16;
  const musicalLength = bars * 4 * beat;
  const span = Math.max(0.01, range.end - range.start);
  const secondsPerYear = musicalLength / span;
  const notes = [];
  const chords = [
    [48, 52, 55], [45, 48, 52], [41, 45, 48], [43, 47, 50],
    [48, 52, 55], [45, 48, 52], [50, 53, 57], [43, 47, 50],
    [41, 45, 48], [48, 52, 55], [45, 48, 52], [40, 43, 47],
    [41, 45, 48], [50, 53, 57], [43, 47, 50], [48, 52, 55],
  ];
  const ageAt = time => Math.min(range.end, range.start + time / secondsPerYear);
  const add = (track, time, midi, length, velocity, role = 'melody') => {
    notes.push({ track, time, age: ageAt(time), midi, duration: length * beat, velocity, role });
  };
  const tracks = [];
  if (mode !== 'history') tracks.push({ name: 'personal', events: profile.events });
  if (mode !== 'personal') tracks.push({ name: 'history', events: history.anchors || history.events });
  const curves = tracks.map(track => ({ ...track, curve: makeCurve(track.events), previous: null }));

  for (let bar = 0; bar < bars; bar++) {
    const time = bar * 4 * beat;
    const chord = chords[bar];
    const closing = bar === 15;
    // Quiet broken chords provide a harmonic floor rather than doubling the lines.
    add('harmony', time, chord[0] - 12, closing ? 4.5 : 2.5, 0.36, 'bass');
    [0, 1, 2].forEach((index, step) => add('harmony', time + (0.4 + step * 0.6) * beat,
      chord[index] + 12, closing ? 3.8 : 1.8, closing ? 0.26 : 0.19, 'harmony'));
    if (!closing) add('harmony', time + 2.6 * beat, chord[1] + 12, 1.25, 0.16, 'harmony');

    curves.forEach(track => {
      const other = curves.find(candidate => candidate.name !== track.name);
      const otherPresent = other && other.curve.sample(ageAt(time + beat)) !== null;
      const leads = mode !== 'duet' || !otherPresent || (Math.floor(bar / 2) % 2 === 0 ? track.name === 'personal' : track.name === 'history');
      const from = ageAt(time);
      const to = ageAt(time + 4 * beat);
      const marked = track.events.find(event => event.age >= from && event.age < to && event.expression && event.expression !== 'flow');
      const expression = marked?.expression || 'flow';
      const motif = bar % 8 < 4 ? [0, 1, 2, 1] : [0, 2, 1, -1];
      const rhythm = leads ? [0, 1, 1.75, 2.75] : [2];
      const lengths = leads ? [0.85, 0.6, 0.85, bar % 4 === 3 ? 0.7 : 1] : [1.4];
      if (closing) { rhythm.splice(0, rhythm.length, 0.1); lengths.splice(0, lengths.length, 3.7); }
      if (expression === 'repeat' && leads && !closing) {
        rhythm.splice(0, rhythm.length, 0, 0.75, 2, 2.75);
      }
      rhythm.forEach((offset, index) => {
        if (expression === 'rest' && leads && index === 1) return;
        const noteTime = time + offset * beat;
        const age = ageAt(noteTime);
        const value = track.curve.sample(age);
        if (value === null) return; // Unwritten years never acquire a personal melody.
        const center = Math.round(value / 100 * 5) + (track.name === 'history' ? 1 : 0);
        const shape = expression === 'repeat' ? [0, 1, 0, 1] : motif;
        const target = SCALE[Math.max(0, Math.min(SCALE.length - 1, center + (leads ? shape[index] || 0 : 0)))];
        const chordTones = [];
        for (let midi = 60; midi <= 81; midi++) if (chord.some(pitch => pitch % 12 === midi % 12)) chordTones.push(midi);
        const candidates = closing ? [60, 72] : index === 0 || !leads ? chordTones : SCALE;
        const midi = [...candidates].sort((a, b) => {
          const cost = pitch => Math.abs(pitch - target) + (track.previous === null ? 0 : Math.max(0, Math.abs(pitch - track.previous) - 5) * 1.3);
          return cost(a) - cost(b);
        })[0];
        track.previous = midi;
        // End the melody at its actual recorded boundary; accompaniment may finish the phrase.
        const recordedRemaining = Math.max(0.12, (track.events.at(-1).age - age) * secondsPerYear);
        const length = Math.min(lengths[index] || 0.7, recordedRemaining / beat);
        add(track.name, noteTime, midi, length, leads ? (expression === 'accent' && index === 0 ? 0.77 : 0.6 - index * 0.035) : 0.27);
      });
      // A single-point life is a valid entry, even when no grid beat lands exactly on it.
      if (bar === 0 && track.events.length === 1) {
        const point = track.events[0];
        if (point.age >= range.start && point.age <= range.end) {
          add(track.name, (point.age - range.start) * secondsPerYear, SCALE[Math.round(point.score / 100 * 6)], 1.5, 0.6);
        }
      }
    });
  }
  // A final tonic lands at the present, irrespective of the shape of the curve.
  add('harmony', musicalLength, 48, 1.8, 0.25, 'cadence');
  add('harmony', musicalLength, 60, 1.8, 0.18, 'cadence');
  notes.sort((a, b) => a.time - b.time);
  return { ...range, bars, notes, secondsPerYear, duration: musicalLength + 2.8, melodicNotes: notes.filter(note => note.role === 'melody').length };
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
