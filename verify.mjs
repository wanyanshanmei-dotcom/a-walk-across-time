import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

const site = existsSync(new URL('./dist/index.html', import.meta.url)) ? './dist/' : './';
const [{ SU_SHI, EXAMPLE_PROFILE }, { WELLBEING }, {
  composeScore, composePassage, viewRange, normalizeProfile, serializeProfile, parseProfile,
}] = await Promise.all(['data.js', 'stats-data.js', 'model.js'].map(file => import(site + file)));

assert.equal(SU_SHI.events.length, 35);
assert.equal(SU_SHI.anchors.length, 19);
assert.equal(new Set(SU_SHI.events.map(event => event.id)).size, 35);
assert(SU_SHI.events.every(event => event.age === event.year - 1037 && event.sources.length));
assert.deepEqual(parseProfile(serializeProfile(EXAMPLE_PROFILE)), EXAMPLE_PROFILE);
const notedEvent = { ...EXAMPLE_PROFILE.events[1], age: 22.5 };
const recorded = normalizeProfile({ name: 'Maya', currentAge: 30, events: [notedEvent] });
assert.equal(recorded.currentAge, 22.5);
assert.deepEqual(recorded.events[0], notedEvent);
assert.equal(composeScore(SU_SHI, recorded, 'duet', false).end, 22.5);
const empty = normalizeProfile({ name: 'Maya', events: [] });
assert.deepEqual(parseProfile(serializeProfile(empty)), empty);
assert.equal(composeScore(SU_SHI, empty, 'history', false, 72, 'full').end, 64);
assert.equal(composeScore(SU_SHI, empty, 'personal', false).melodicNotes, 0);

const profiles = [EXAMPLE_PROFILE, ...[1, 10, 19, 20, 24, 30, 80, 110].map(age => ({
  name: 'Boundary case', currentAge: age, kind: 'personal',
  events: [{ id: 'single', age, score: 25, expression: 'flow', title: 'One point', description: '' }],
}))];
for (const profile of profiles) for (const focus of ['youth', 'adult', 'full']) {
  const domain = viewRange(profile, focus);
  assert(domain.end > domain.start);
  for (const mode of ['personal', 'history', 'duet']) for (const future of [true, false]) {
    const score = composeScore(SU_SHI, profile, mode, future, 72, focus);
    assert([2, 4, 8].includes(score.bars));
    assert(Math.abs(score.duration - (score.bars * 4 * 60 / 72 + 2.8)) < 0.001);
    assert(score.end >= score.start);
    assert(score.notes.every(note => Number.isFinite(note.midi) && note.time >= 0 && note.duration > 0
      && note.time + note.duration <= score.duration));
    const personal = score.notes.filter(note => note.track === 'personal');
    assert(personal.every(note => note.age >= profile.events[0].age - 0.0001 && note.age <= profile.events.at(-1).age + 0.0001));
    assert(personal.every(note => note.age <= profile.currentAge));
    if (!future && mode === 'duet') assert.equal(score.end, profile.currentAge);
    if (mode === 'history') {
      const last = SU_SHI.events.at(-1).age;
      assert.equal(personal.length, 0);
      assert.equal(score.end, focus === 'full' ? last : Math.min(last, profile.currentAge));
      if (focus === 'full') {
        assert.equal(score.start, SU_SHI.events[0].age);
        assert(score.notes.some(note => note.track === 'history' && note.age >= 58));
      }
    }
    if (mode === 'personal') assert(!score.notes.some(note => note.track === 'history'));
    assert(score.notes.some(note => note.role === 'cadence' && note.midi === 60));
  }
}
const fullDuet = composeScore(SU_SHI, EXAMPLE_PROFILE, 'duet', true, 72, 'full');
assert.equal(fullDuet.end, 64);
assert(fullDuet.notes.some(note => note.track === 'history' && note.age > EXAMPLE_PROFILE.currentAge));
assert(fullDuet.notes.filter(note => note.track === 'personal').every(note => note.age <= EXAMPLE_PROFILE.currentAge));
const low = structuredClone(EXAMPLE_PROFILE);
low.events.forEach(event => { event.score = 10; });
const high = structuredClone(EXAMPLE_PROFILE);
high.events.forEach(event => { event.score = 90; });
const pitches = profile => composeScore(SU_SHI, profile, 'personal', false, 72).notes.filter(note => note.track === 'personal').map(note => note.midi);
assert(pitches(high).reduce((a, b) => a + b, 0) > pitches(low).reduce((a, b) => a + b, 0));

const makeProfile = rows => ({ currentAge: 30, events: rows.map(([age, score, expression]) => ({ age, score, expression })) });
const ascending = makeProfile([[10, 10], [30, 90]]);
const falling = makeProfile([[10, 90], [30, 10]]);
const flat = makeProfile([[10, 50], [20.34, 50], [20.35, 50], [20.36, 50], [30, 50]]);
const spike = makeProfile([[10, 50], [20.34, 50], [20.35, 100], [20.36, 50], [30, 50]]);
assert(pitches(ascending).slice(1, 3).every((note, i) => note > pitches(ascending)[i]));
assert(pitches(falling).slice(1, 3).every((note, i) => note < pitches(falling)[i]));
assert.notDeepEqual(pitches(flat), pitches(spike));
const narrow = makeProfile([[14.08, 100], [14.10, 0]]);
const late = makeProfile([[29, 10], [30, 90]]);
for (const input of [narrow, late]) for (const mode of ['personal', 'duet']) {
  const personal = composeScore(SU_SHI, input, mode, false).notes.filter(note => note.track === 'personal');
  assert(personal.length >= 3);
  assert(personal.every(note => note.age >= input.events[0].age && note.age <= input.events.at(-1).age));
}
const event = { ...EXAMPLE_PROFILE.events[1], expression: 'flow' };
const listening = expression => composePassage(SU_SHI, EXAMPLE_PROFILE, 'personal', { ...event, expression });
const melody = score => score.notes.filter(note => note.track === 'personal');
assert.equal(listening('flow').start, event.age);
assert.equal(listening('flow').end, event.age);
assert.equal(listening('flow').bars, 2);
assert(melody(listening('rest'))[1].time > melody(listening('flow'))[1].time);
assert(melody(listening('accent'))[0].velocity > melody(listening('flow'))[0].velocity);
assert.equal(melody(listening('repeat')).length, 4);
const afterPresent = composePassage(SU_SHI, EXAMPLE_PROFILE, 'history', SU_SHI.events.at(-1));
assert(afterPresent.notes.some(note => note.track === 'history'));
assert(!afterPresent.notes.some(note => note.track === 'personal'));

assert.equal(WELLBEING.rows.length, 16);
assert.deepEqual(WELLBEING.rows.find(row => row.label === '40–44').shares, [5.82, 17.43, 56.8, 19.95]);
assert.equal(WELLBEING.rows[0].accuracy[0], 'cv4');
for (const row of WELLBEING.rows) {
  assert(Math.abs(row.shares.reduce((a, b) => a + b, 0) - 100) <= 0.03);
}
const standalone = await readFile(new URL('./preview.html', import.meta.url), 'utf8');
const script = standalone.match(/<script>\s*([\s\S]*)<\/script>/)[1];
new vm.Script(script);
assert.equal((standalone.match(/data:audio\/mpeg;base64,/g) || []).length, 4);
assert(!standalone.includes("url: './assets/piano/"));
console.log('Passed: legacy import, 35 historical records, 162 age/mode/future cases, upward/downward contours, very narrow turns and phrases, single-event expression, form/cadence, source percentages, and offline bundle syntax/assets.');
