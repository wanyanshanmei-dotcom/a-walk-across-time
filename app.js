import { SU_SHI, EXAMPLE_PROFILE, EXPRESSION_NAMES } from './data.js?v=en';
import { WELLBEING } from './stats-data.js?v=en';
import { clone, scoreLabel, normalizeProfile, serializeProfile, parseProfile, makeCurve, composeScore, composePassage, composeDistribution, drawFutureScenario, composeFutureScenario, viewRange, STORAGE_KEY } from './model.js?v=future-melody';
import { LifePlayer } from './audio.js?v=en';

const $ = id => document.getElementById(id);
const chart = $('life-chart');
const editor = $('editor-dialog');
const lastHistoricalAge = SU_SHI.events.at(-1).age;
const initialProfile = loadProfile();
const state = {
  profile: initialProfile,
  mode: initialProfile.events.length ? 'duet' : 'history',
  includeFuture: false, tempo: 72,
  focus: initialProfile.events.length ? 'youth' : 'full',
  selection: { track: 'history', id: 'su-1061' }, age: 10, cursorVisible: false,
};
const initialDomain = viewRange(state.profile, state.focus);
if (!SU_SHI.events.some(event => event.id === state.selection.id && event.age >= initialDomain.start && event.age <= initialDomain.end)) {
  const nearby = SU_SHI.events.filter(event => event.age >= initialDomain.start && event.age <= initialDomain.end).at(-1);
  state.selection = nearby ? { track: 'history', id: nearby.id } : { track: 'personal', id: state.profile.events[0].id };
}
let score;
let geometry;
let drag;
let draft;
let editingId = null;
let eventDirty = false;
let toastTimer;
let playingRequest = false;
let scenario = [];
let scenarioAge = null;
let referencePart = 'distribution';
let referenceStatus = 'paused';

const player = new LifePlayer(age => {
  state.age = age;
  renderCursor();
}, status => {
  $('play-icon').textContent = status === 'playing' ? 'Ⅱ' : '▶';
  if (status === 'loading') $('playback-status').textContent = 'Loading piano samples…';
  $('play-button').setAttribute('aria-label', status === 'playing' ? 'Pause playback' : 'Play score');
  if (status === 'paused' && state.cursorVisible) $('playback-status').textContent = 'Paused';
  if (status === 'ended') $('playback-status').textContent = 'Finished';
});
const referencePlayer = new LifePlayer(position => {
  if (referencePart !== 'scenario') return;
  const points = $('scenario-chart').querySelectorAll('circle');
  const active = Math.min(points.length - 1, Math.floor(position));
  points.forEach((point, index) => point.classList.toggle('is-playing', index === active));
}, status => {
  referenceStatus = status;
  const active = status === 'playing' || status === 'loading';
  $('listen-distribution').textContent = referencePart === 'distribution' && active
    ? status === 'loading' ? 'Loading sounds…' : 'Pause playback' : 'Listen to this group’s responses';
  $('replay-scenario').textContent = referencePart === 'scenario' && active ? 'Pause melody' : 'Replay this melody';
  if (referencePart === 'scenario') {
    $('scenario-status').textContent = status === 'loading' ? 'Loading piano samples…' : status === 'playing' ? 'Playing imagined melody'
      : status === 'ended' ? 'Melody finished' : '';
    if (!active) $('scenario-chart').querySelector('.is-playing')?.classList.remove('is-playing');
  }
});

function loadProfile() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) return parseProfile(saved);
  } catch {
    // Keep the original saved value available for recovery if it cannot be read.
  }
  return clone(EXAMPLE_PROFILE);
}

function showToast(message) {
  clearTimeout(toastTimer);
  $('toast').textContent = message;
  $('toast').hidden = false;
  toastTimer = setTimeout(() => { $('toast').hidden = true; }, 4200);
}

function storeProfile() {
  try {
    localStorage.setItem(STORAGE_KEY, serializeProfile(state.profile));
    return true;
  } catch {
    showToast('This browser could not save your changes. Use Download score to keep a copy.');
    return false;
  }
}

function escapeText(value) {
  return String(value).replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);
}

function formatAge(age) {
  return 'Age ' + Number(age.toFixed(1));
}

function selectedEvent() {
  const events = state.selection.track === 'history' ? SU_SHI.events : state.profile.events;
  return events.find(event => event.id === state.selection.id);
}

function refreshScore(resetAge = false) {
  score = composeScore(SU_SHI, state.profile, state.mode, state.includeFuture, state.tempo, state.focus);
  if (resetAge || state.age < score.start || state.age > score.end) state.age = score.start;
  $('seek').min = score.start;
  $('seek').max = score.end;
  const canExtendDuet = state.mode === 'duet' && state.profile.currentAge < lastHistoricalAge;
  $('duet-range').hidden = !canExtendDuet;
  $('include-future').disabled = !canExtendDuet;
  $('include-future').checked = state.includeFuture;
  const ageRange = score.start === score.end ? formatAge(score.start) + ' · A phrase for one entry'
    : `Ages ${Number(score.start.toFixed(2))}–${Number(score.end.toFixed(2))}`;
  $('score-description').textContent = `${ageRange} · ${score.bars} ${score.bars === 1 ? 'bar' : 'bars'} · About ${Math.round(score.duration)} seconds`;
  renderCursor();
}

function renderChart() {
  const width = $('chart-wrap').clientWidth;
  const height = $('chart-wrap').clientHeight;
  const margin = { left: width < 500 ? 38 : 53, right: width < 500 ? 15 : 32, top: 31, bottom: 38 };
  const domain = viewRange(state.profile, state.focus);
  const minAge = domain.start;
  const maxAge = domain.end;
  const plotWidth = width - margin.left - margin.right;
  const plotHeight = height - margin.top - margin.bottom;
  const x = age => margin.left + (age - minAge) / (maxAge - minAge) * plotWidth;
  const y = value => margin.top + (100 - value) / 100 * plotHeight;
  geometry = { x, y, width, height, margin, minAge, maxAge, plotHeight };
  const historyCurve = makeCurve(SU_SHI.anchors);
  const personalCurve = makeCurve(state.profile.events);
  geometry.historyCurve = historyCurve;
  geometry.personalCurve = personalCurve;

  function curvePath(curve) {
    if (!curve.points.length) return '';
    const points = [];
    const first = Math.max(minAge, curve.points[0].age);
    const last = Math.min(maxAge, curve.points.at(-1).age);
    if (last < first) return '';
    const steps = Math.max(1, Math.ceil((last - first) * 5));
    for (let i = 0; i <= steps; i++) {
      const age = first + (last - first) * i / steps;
      points.push((i ? 'L' : 'M') + x(age).toFixed(2) + ',' + y(curve.sample(age)).toFixed(2));
    }
    return points.join(' ');
  }

  function nodes(events, track, color) {
    return events.filter(event => event.age >= minAge && event.age <= maxAge).map(event => {
      const selected = state.selection.track === track && state.selection.id === event.id;
      const name = track === 'history' ? 'Su Shi' : state.profile.name;
      const value = track === 'history' ? historyCurve.sample(event.age) : event.score;
      return `<g class="chart-node" role="button" tabindex="0" data-track="${track}" data-id="${escapeText(event.id)}" aria-label="${escapeText(name + ', ' + formatAge(event.age) + ', ' + event.title)}" transform="translate(${x(event.age)},${y(value)})">
        <circle r="14" fill="transparent"/>
        ${selected ? `<circle r="9" fill="${color}" opacity=".13"/><circle r="14" stroke="${color}" stroke-width=".7" fill="none" opacity=".35"/>` : ''}
        <circle r="${selected ? 4.3 : track === 'history' && !event.anchor ? 2 : 3}" fill="${selected ? color : '#000'}" stroke="${color}" stroke-width="1.4"/>
      </g>`;
    }).join('');
  }

  const xTicks = [];
  const tickStep = maxAge - minAge > 40 ? (width < 420 ? 20 : 10) : (width < 500 ? 5 : 2);
  for (let age = Math.ceil(minAge / tickStep) * tickStep; age <= maxAge; age += tickStep) {
    xTicks.push(`<line x1="${x(age)}" y1="${y(0)}" x2="${x(age)}" y2="${y(0) + 5}" stroke="#5c686c" opacity=".5"/><text x="${x(age)}" y="${height - 12}" text-anchor="middle" fill="#8c999b" font-size="10">${age}</text>`);
  }
  const yTicks = [{ score: 90, label: 'Good' }, { score: 50, label: 'Steady' }, { score: 10, label: 'Hard' }].map(tick => `<line x1="${margin.left}" x2="${width - margin.right}" y1="${y(tick.score)}" y2="${y(tick.score)}" stroke="#889997" stroke-opacity="${tick.score === 50 ? '.19' : '.08'}"/><text x="${margin.left - 12}" y="${y(tick.score) + 3}" text-anchor="end" fill="#8c999b" font-size="10">${tick.label}</text>`).join('');
  const latestX = x(state.profile.currentAge);
  const futureWidth = width - margin.right - latestX;
  const historyPath = curvePath(historyCurve);
  const personalPath = curvePath(personalCurve);
  chart.setAttribute('viewBox', `0 0 ${width} ${height}`);
  chart.setAttribute('role', 'group');
  chart.innerHTML = `<title id="chart-title">Two lives on one age-aligned score</title><desc id="chart-description">Gold shows Su Shi’s timeline and teal shows yours. Select a point to open its story. Drag your points up or down, or use the editor.</desc>
    ${yTicks}
    <line x1="${margin.left}" x2="${width - margin.right}" y1="${y(0)}" y2="${y(0)}" stroke="#889997" stroke-opacity=".22"/>
    ${xTicks.join('')}
    <text x="${width - margin.right}" y="${height - 12}" fill="#8c999b" font-size="10" text-anchor="end" transform="translate(0,-18)">Age</text>
    ${state.profile.events.length && futureWidth > 100 ? `<line x1="${latestX}" x2="${latestX}" y1="${margin.top + 10}" y2="${y(0)}" stroke="#9dc7b9" stroke-opacity=".35" stroke-dasharray="2 5"/>
    <text x="${latestX + 8}" y="${margin.top}" fill="#9dc7b9" font-size="10">Latest entry · ${formatAge(state.profile.currentAge)}</text>` : ''}
    <path d="${historyPath}" fill="none" stroke="#dcb879" stroke-width="1.8" pointer-events="none"/>
    <path d="${personalPath}" fill="none" stroke="#9dc7b9" stroke-width="1.8" pointer-events="none"/>
    <g id="playback-cursor" pointer-events="none" hidden><line id="cursor-line" y1="${margin.top + 12}" y2="${y(0)}" stroke="#e4e8dc" stroke-width=".8" opacity=".38"/><circle id="cursor-history" r="4.5" fill="#f1d5a0"/><circle id="cursor-personal" r="4.5" fill="#c2e6d5"/></g>
    ${nodes(SU_SHI.events, 'history', '#dcb879')}
    ${nodes(state.profile.events, 'personal', '#9dc7b9')}`;
  renderCursor();
  renderWindowControls();
}

function renderWindowControls() {
  document.querySelectorAll('[data-window]').forEach(button => {
    const active = button.dataset.window === state.focus;
    button.classList.toggle('is-active', active);
    button.setAttribute('aria-pressed', active);
    button.disabled = (button.dataset.window !== 'full' && !state.profile.events.length)
      || (button.dataset.window === 'adult' && state.profile.currentAge <= 20);
    if (button.dataset.window === 'youth') button.textContent = state.profile.currentAge <= 10 ? 'Birth to latest' : '10 to latest';
  });
}

function renderCursor() {
  $('seek').value = state.age;
  $('seek-label').textContent = formatAge(state.age);
  if (player.state === 'playing') {
    const status = state.mode === 'duet' ? 'Playing duet' : state.mode === 'history' ? 'Playing Su Shi solo' : 'Playing your solo';
    if ($('playback-status').textContent !== status) $('playback-status').textContent = status;
  }
  const cursor = $('playback-cursor');
  if (!cursor || !geometry) return;
  cursor.toggleAttribute('hidden', !state.cursorVisible || state.age < geometry.minAge || state.age > geometry.maxAge);
  const px = geometry.x(state.age);
  $('cursor-line').setAttribute('x1', px);
  $('cursor-line').setAttribute('x2', px);
  for (const track of ['history', 'personal']) {
    const dot = $('cursor-' + track);
    const value = geometry[track + 'Curve'].sample(state.age);
    const audible = track === 'history' ? state.mode !== 'personal' : state.mode !== 'history';
    dot.toggleAttribute('hidden', value === null || !audible);
    if (value !== null) {
      dot.setAttribute('cx', px);
      dot.setAttribute('cy', geometry.y(value));
    }
  }
}

function renderStory() {
  const event = selectedEvent();
  if (!event) return;
  const historical = state.selection.track === 'history';
  $('story-track').textContent = historical ? 'Su Shi' : state.profile.name;
  $('story-track').style.color = historical ? 'var(--gold)' : 'var(--jade)';
  $('story-age').textContent = historical ? 'About age ' + event.age : formatAge(event.age);
  $('story-year').textContent = historical ? event.year + ' · ' + event.place
    : state.profile.kind === 'example' ? EXPRESSION_NAMES[event.expression] + ' · Fictional example'
    : `${event.score}/100 · ${scoreLabel(event.score)}`;
  $('story-heading').textContent = event.title;
  $('story-description').textContent = historical ? event.facts[0] : event.description;
  $('story-description').hidden = !historical && !event.description;
  $('story-detail').textContent = historical ? event.facts.slice(1).join(' ') : '';
  $('story-detail').hidden = !historical;
  $('history-directory').value = historical ? event.id : '';
  $('previous-story').disabled = historical && SU_SHI.events[0].id === event.id;
  $('next-story').disabled = historical && SU_SHI.events.at(-1).id === event.id;
  $('story-sources').replaceChildren();
  if (historical) {
    event.sources.forEach(source => {
      const link = document.createElement('a');
      link.href = source.url;
      link.textContent = source.label + ' ↗';
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      $('story-sources').append(link);
    });
  }
  const quote = $('story-quote');
  quote.querySelector('p').textContent = historical ? event.quote || event.reflection : 'What would you say to yourself at that age?';
  quote.querySelector('cite').textContent = historical && event.quote ? event.quoteCredit : 'A question for you now';
  $('edit-node').hidden = historical;
}

function render() {
  if (state.focus === 'adult' && state.profile.currentAge <= 20) state.focus = 'youth';
  const isExample = state.profile.kind === 'example';
  const hasEntries = state.profile.events.length > 0;
  $('personal-name').textContent = isExample ? 'Example life' : state.profile.name;
  $('personal-description').textContent = hasEntries ? (isExample ? 'Fictional · ' : 'Latest entry · ') + formatAge(state.profile.currentAge) : '';
  document.querySelectorAll('[data-mode]').forEach(button => {
    const active = button.dataset.mode === state.mode;
    button.classList.toggle('is-active', active);
    button.setAttribute('aria-pressed', active);
    button.disabled = !hasEntries && button.dataset.mode !== 'history';
  });
  refreshScore();
  renderChart();
  renderStory();
  renderReference();
  renderScenario();
}

function selectNode(track, id, seek = true) {
  player.pause();
  state.selection = { track, id };
  const selected = selectedEvent();
  const domain = viewRange(state.profile, state.focus);
  if (selected.age < domain.start || selected.age > domain.end) state.focus = 'full';
  refreshScore();
  if (seek) {
    const event = selectedEvent();
    state.age = Math.max(score.start, Math.min(score.end, event.age));
    state.cursorVisible = true;
  }
  renderChart();
  renderStory();
  if (selected.age > score.end || selected.age < score.start) {
    state.cursorVisible = false;
    renderCursor();
    $('playback-status').textContent = formatAge(selected.age) + ' · Passage available';
  } else $('playback-status').textContent = 'Ready';
}

async function playFromHere() {
  if (playingRequest) return;
  if (player.state === 'playing') { player.pause(); return; }
  if (!score.melodicNotes) { showToast('This range has no entries to play. Try a different age range or write an entry.'); return; }
  referencePlayer.pause();
  if (state.age >= score.end && score.end > score.start) state.age = score.start;
  state.cursorVisible = true;
  playingRequest = true;
  try { await player.play(score, state.age); }
  catch (error) { showToast(error.message || 'Audio could not play. Press play again to retry.'); }
  finally { playingRequest = false; }
}

$('play-button').addEventListener('click', playFromHere);
$('restart-button').addEventListener('click', () => {
  player.pause();
  state.age = score.start;
  playFromHere();
});
$('seek').addEventListener('input', event => {
  player.pause();
  state.age = Number(event.target.value);
  state.cursorVisible = true;
  renderCursor();
  $('playback-status').textContent = 'Ready';
});
document.querySelectorAll('[data-mode]').forEach(button => button.addEventListener('click', () => {
  const next = button.dataset.mode;
  if (state.mode === next && (next !== 'history' || state.focus === 'full')) return;
  player.pause();
  state.mode = next;
  if (next === 'history') state.focus = 'full';
  refreshScore(true);
  render();
  $('playback-status').textContent = '';
}));
$('include-future').addEventListener('change', event => {
  player.pause();
  state.includeFuture = event.target.checked;
  if (state.includeFuture) state.focus = 'full';
  refreshScore();
  renderChart();
  $('playback-status').textContent = state.includeFuture
    ? `Su Shi’s part continues to about age ${lastHistoricalAge}. Yours ends with your last entry.`
    : 'The duet ends at your latest entry.';
});
$('tempo').addEventListener('change', event => {
  player.pause();
  state.tempo = Number(event.target.value);
  refreshScore();
  $('playback-status').textContent = 'Settings updated';
});
for (const track of ['history', 'personal', 'harmony']) {
  $(track + '-volume').addEventListener('input', event => player.setVolume(track, Number(event.target.value)));
}
$('listen-node').addEventListener('click', async () => {
  if (playingRequest) return;
  const event = selectedEvent();
  if (!event) return;
  player.pause();
  referencePlayer.pause();
  const track = state.selection.track;
  state.mode = track;
  const domain = viewRange(state.profile, state.focus);
  if (event.age < domain.start || event.age > domain.end) state.focus = 'full';
  refreshScore();
  state.age = event.age;
  state.cursorVisible = true;
  render();
  playingRequest = true;
  try { await player.play(composePassage(SU_SHI, state.profile, track, event, state.tempo), event.age); }
  catch (error) { showToast(error.message || 'Audio could not play. Press play again to retry.'); }
  finally { playingRequest = false; }
});

document.querySelectorAll('[data-window]').forEach(button => button.addEventListener('click', () => {
  player.pause();
  state.focus = button.dataset.window;
  if (state.focus !== 'full') state.includeFuture = false;
  else if (state.mode === 'duet') state.includeFuture = true;
  const domain = viewRange(state.profile, state.focus);
  const current = selectedEvent();
  if (!current || current.age < domain.start || current.age > domain.end) {
    const visible = SU_SHI.events.filter(event => event.age >= domain.start && event.age <= domain.end);
    if (visible.length) state.selection = { track: 'history', id: visible.at(-1).id };
  }
  refreshScore(true);
  renderChart();
  renderStory();
  $('playback-status').textContent = '';
}));

const directory = $('history-directory');
SU_SHI.events.forEach(event => {
  const option = document.createElement('option');
  option.value = event.id;
  option.textContent = `About age ${event.age} · ${event.year} · ${event.title}`;
  directory.append(option);
});
directory.addEventListener('change', () => {
  if (directory.value) selectNode('history', directory.value);
});
for (const direction of [-1, 1]) $(direction === -1 ? 'previous-story' : 'next-story').addEventListener('click', () => {
  const current = selectedEvent();
  let index = SU_SHI.events.findIndex(event => event.id === current.id);
  if (index < 0) {
    const next = direction > 0 ? SU_SHI.events.find(event => event.age > current.age) : [...SU_SHI.events].reverse().find(event => event.age < current.age);
    if (next) selectNode('history', next.id);
    return;
  }
  index = Math.max(0, Math.min(SU_SHI.events.length - 1, index + direction));
  selectNode('history', SU_SHI.events[index].id);
});

const distributionLabels = ['Low · 0–4', 'Medium · 5–6', 'High · 7–8', 'Very high · 9–10'];
WELLBEING.rows.forEach((row, index) => {
  const option = document.createElement('option');
  option.value = index;
  option.textContent = 'Ages ' + row.label;
  $('reference-age').append(option);
});
const firstFutureGroup = WELLBEING.rows.findIndex(row => row.min >= state.profile.currentAge + 5);
$('reference-age').value = firstFutureGroup < 0 ? WELLBEING.rows.length - 1 : firstFutureGroup;
function renderReference() {
  const row = WELLBEING.rows[Number($('reference-age').value)] || WELLBEING.rows[0];
  $('reference-mean').textContent = row.mean.toFixed(2);
  $('distribution-bar').replaceChildren();
  $('distribution-legend').replaceChildren();
  row.shares.forEach((share, index) => {
    const segment = document.createElement('span');
    segment.className = 'distribution-' + index;
    segment.style.flexGrow = share;
    segment.setAttribute('aria-label', `${distributionLabels[index]}, ${share.toFixed(2)}%`);
    $('distribution-bar').append(segment);
    const item = document.createElement('div');
    item.className = 'distribution-item distribution-' + index;
    const label = document.createElement('span');
    label.textContent = distributionLabels[index];
    const value = document.createElement('strong');
    value.textContent = share.toFixed(2) + '%' + (row.accuracy[index] === 'cv4' ? ' †' : '');
    item.append(label, value);
    $('distribution-legend').append(item);
  });
  $('reference-quality').textContent = row.accuracy.includes('cv4') ? '† The source marks this group’s low-satisfaction share as unstable (coefficient of variation above 20%). Rounding may keep the shares from totaling exactly 100%.' : 'These survey estimates are subject to sampling error. Rounding may keep the four shares from totaling exactly 100%.';
  $('reference-row').textContent = `Source table ${WELLBEING.sheet}, row ${row.sourceRow}. Coefficient-of-variation categories in order: ${row.accuracy.join(', ')}.`;
}
$('reference-age').addEventListener('change', () => { referencePlayer.pause(); renderReference(); });
$('future-reference').addEventListener('toggle', () => { if (!$('future-reference').open && referencePart === 'distribution') referencePlayer.pause(); });
$('listen-distribution').addEventListener('click', async () => {
  if (referencePart === 'distribution' && ['playing', 'loading'].includes(referenceStatus)) { referencePlayer.pause(); return; }
  player.pause();
  referencePlayer.pause();
  referencePart = 'distribution';
  const row = WELLBEING.rows[Number($('reference-age').value)];
  try { await referencePlayer.play(composeDistribution(row), 0); }
  catch (error) { showToast(error.message || 'Audio could not play. Please try again.'); }
});

function renderScenario() {
  const age = state.profile.events.length ? state.profile.currentAge : null;
  if (scenarioAge !== age) {
    if (referencePart === 'scenario') referencePlayer.pause();
    scenario = [];
    scenarioAge = age;
  }
  const enabled = age !== null && age < 70;
  $('draw-scenario').disabled = !enabled;
  $('scenario-intro').textContent = enabled ? `Your recorded line ends at age ${age}. Draw a separate, imagined path based on UK age-group data.`
    : age === null ? 'Write an entry to give your imagined path a starting age.' : 'This imagined path covers the age groups through 70–74.';
  const svg = $('scenario-chart');
  svg.toggleAttribute('hidden', !scenario.length);
  $('replay-scenario').hidden = !scenario.length;
  if (!scenario.length) return;

  const width = Math.max(svg.clientWidth, 280);
  const x = index => scenario.length === 1 ? width / 2 : 49 + index * (width - 75) / (scenario.length - 1);
  const y = band => 112 - band * 30;
  const bands = ['0–4', '5–6', '7–8', '9–10'];
  svg.setAttribute('viewBox', `0 0 ${width} 145`);
  svg.setAttribute('aria-label', scenario.map(({ label, band }) => `Ages ${label}: ${bands[band]} points`).join('. '));
  const spacing = (width - 75) / Math.max(1, scenario.length - 1);
  const labelEvery = Math.ceil(48 / spacing);
  const active = referencePart === 'scenario' && referenceStatus === 'playing'
    ? Math.min(scenario.length - 1, Math.floor(referencePlayer.currentAge ?? 0)) : -1;
  svg.innerHTML = bands.map((label, band) => `<line x1="35" x2="${width - 8}" y1="${y(band)}" y2="${y(band)}"/><text x="29" y="${y(band) + 4}" text-anchor="end">${label}</text>`).join('')
    + `<polyline points="${scenario.map(({ band }, index) => `${x(index)},${y(band)}`).join(' ')}"/>`
    + scenario.map(({ label, band }, index) => {
      const last = index === scenario.length - 1;
      const showLabel = last || index % labelEvery === 0 && (scenario.length - 1 - index) * spacing >= 48;
      return `<circle cx="${x(index)}" cy="${y(band)}" r="4" class="${index === active ? 'is-playing' : ''}"><title>Ages ${label}: ${bands[band]}</title></circle>`
        + (showLabel ? `<text x="${x(index)}" y="137" text-anchor="middle">${label}</text>` : '');
    }).join('');
}

async function playScenario() {
  if (!scenario.length) return;
  player.pause();
  referencePlayer.pause();
  referencePart = 'scenario';
  for (const track of ['personal', 'harmony']) referencePlayer.setVolume(track, player.volumes[track]);
  try { await referencePlayer.play(composeFutureScenario(scenario, state.tempo), 0); }
  catch (error) { showToast(error.message || 'Audio could not play. Please try again.'); }
}

$('draw-scenario').addEventListener('click', () => {
  scenario = drawFutureScenario(WELLBEING.rows, scenarioAge);
  renderScenario();
  playScenario();
});
$('replay-scenario').addEventListener('click', () => {
  if (referencePart === 'scenario' && ['playing', 'loading'].includes(referenceStatus)) referencePlayer.pause();
  else playScenario();
});
$('future-melody').addEventListener('toggle', () => {
  if ($('future-melody').open) renderScenario();
  else if (referencePart === 'scenario') referencePlayer.pause();
});

chart.addEventListener('click', event => {
  if (drag?.moved) return;
  const node = event.target.closest('[data-track]');
  if (node) selectNode(node.dataset.track, node.dataset.id);
});
chart.addEventListener('keydown', event => {
  const node = event.target.closest('[data-track]');
  if (node && (event.key === 'Enter' || event.key === ' ')) {
    event.preventDefault();
    selectNode(node.dataset.track, node.dataset.id);
  }
});
chart.addEventListener('pointerover', event => {
  const node = event.target.closest('[data-track]');
  if (!node || drag) return;
  const events = node.dataset.track === 'history' ? SU_SHI.events : state.profile.events;
  const point = events.find(item => item.id === node.dataset.id);
  const tip = $('chart-tooltip');
  tip.textContent = formatAge(point.age) + ' · ' + point.title;
  tip.hidden = false;
  const left = Math.min(geometry.width - tip.offsetWidth - 8, Math.max(8, geometry.x(point.age) - tip.offsetWidth / 2));
  tip.style.left = left + 'px';
  const value = node.dataset.track === 'history' ? geometry.historyCurve.sample(point.age) : point.score;
  tip.style.top = Math.max(0, geometry.y(value) - tip.offsetHeight - 14) + 'px';
});
chart.addEventListener('pointerleave', () => { $('chart-tooltip').hidden = true; });
chart.addEventListener('pointerout', event => {
  if (!event.relatedTarget?.closest?.('[data-track]')) $('chart-tooltip').hidden = true;
});
chart.addEventListener('pointerdown', event => {
  const node = event.target.closest('[data-track="personal"]');
  if (!node || event.button !== 0) return;
  player.pause();
  drag = { id: node.dataset.id, startY: event.clientY, original: clone(state.profile), moved: false, pointer: event.pointerId };
  chart.setPointerCapture(event.pointerId);
});
chart.addEventListener('pointermove', event => {
  if (!drag || event.pointerId !== drag.pointer) return;
  if (Math.abs(event.clientY - drag.startY) < 5 && !drag.moved) return;
  drag.moved = true;
  $('chart-tooltip').hidden = true;
  const bounds = chart.getBoundingClientRect();
  const value = 100 - (event.clientY - bounds.top - geometry.margin.top) / geometry.plotHeight * 100;
  const point = state.profile.events.find(item => item.id === drag.id);
  point.score = Math.round(Math.max(0, Math.min(100, value)));
  state.selection = { track: 'personal', id: point.id };
  renderChart();
  renderStory();
});
chart.addEventListener('pointerup', event => {
  if (!drag || event.pointerId !== drag.pointer) return;
  const didMove = drag.moved;
  const id = drag.id;
  chart.releasePointerCapture(event.pointerId);
  if (didMove) {
    refreshScore();
    storeProfile();
    showToast('Entry moved. Play the score again to hear the change.');
  } else selectNode('personal', id);
  setTimeout(() => { drag = null; }, 0);
});
chart.addEventListener('pointercancel', () => {
  if (drag) {
    state.profile = drag.original;
    drag = null;
    render();
  }
});

function openEditor(eventId = null) {
  player.pause();
  referencePlayer.pause();
  draft = state.profile.kind === 'example' && !eventId
    ? { name: '', events: [] }
    : clone(state.profile);
  $('profile-name').value = draft.name;
  $('editor-status').textContent = '';
  $('saved-entries').open = false;
  showEvent(eventId);
  renderDraftEvents();
  editor.showModal();
  (eventId ? $('event-age') : $('profile-name')).focus();
}

function renderDraftEvents() {
  const list = $('event-list');
  list.replaceChildren();
  $('saved-entries').hidden = !draft.events.length;
  $('editor-listen').hidden = !draft.events.length;
  $('event-count').textContent = String(draft.events.length);
  draft.events.forEach(event => {
    const row = document.createElement('li');
    const button = document.createElement('button');
    button.type = 'button';
    const title = document.createElement('span');
    title.textContent = formatAge(event.age) + (event.title === 'Untitled entry' ? '' : ' · ' + event.title);
    const rating = document.createElement('span');
    rating.className = 'entry-rating';
    rating.textContent = `${event.score}/100`;
    button.append(title, rating);
    button.setAttribute('aria-pressed', event.id === editingId);
    button.addEventListener('click', () => {
      if (eventDirty && !commitEvent()) return;
      showEvent(event.id);
      renderDraftEvents();
      $('event-age').focus();
    });
    row.append(button);
    list.append(row);
  });
}

function showEvent(id) {
  editingId = id;
  const event = draft.events.find(item => item.id === id);
  $('event-age').value = event?.age ?? '';
  $('event-title').value = event?.title && event.title !== 'Untitled entry' ? event.title : '';
  $('event-score').value = event?.score ?? 50;
  $('event-description').value = event?.description ?? '';
  $('entry-notes').open = false;
  updateScoreLabel();
  $('new-event').hidden = !event;
  $('delete-event').hidden = !event;
  $('event-form-title').textContent = event ? 'Edit this entry' : 'Write a new entry';
  $('event-error').textContent = '';
  eventDirty = false;
}

function updateScoreLabel() {
  const field = $('event-score');
  const label = scoreLabel(Number(field.value));
  $('score-value').textContent = `${field.value} · ${label}`;
  field.setAttribute('aria-valuetext', `${field.value} out of 100. ${label}.`);
}

function applyProfile(next, entryId) {
  const previousHadEntries = state.profile.events.length > 0;
  state.profile = next;
  if (!next.events.length) {
    state.mode = 'history';
    state.focus = 'full';
    state.includeFuture = false;
    state.selection = { track: 'history', id: 'su-1061' };
  } else {
    const entry = next.events.find(event => event.id === entryId) ?? next.events[0];
    state.selection = { track: 'personal', id: entry.id };
    if (!previousHadEntries) {
      state.mode = 'duet';
      state.focus = 'youth';
    }
    const range = viewRange(next, state.focus);
    if (entry.age < range.start || entry.age > range.end) state.focus = 'full';
  }
  state.cursorVisible = false;
  refreshScore(true);
  render();
  $('playback-status').textContent = '';
  return storeProfile();
}

function saveStory(events, entryId, message) {
  try {
    const next = normalizeProfile({ name: $('profile-name').value, kind: 'personal', events });
    const saved = applyProfile(next, entryId);
    draft = next;
    $('editor-status').textContent = saved ? message : 'Browser storage is unavailable. Download your score to keep a copy.';
    return true;
  } catch (error) {
    $('event-error').textContent = error.message;
    return false;
  }
}

function commitEvent() {
  $('event-error').textContent = '';
  const ageText = $('event-age').value.trim();
  const age = Number(ageText);
  if (!ageText || !Number.isFinite(age) || age < 0 || age > 110) {
    $('event-error').textContent = 'Enter an age between 0 and 110.';
    $('event-age').focus();
    return false;
  }
  if (draft.events.some(event => event.age === age && event.id !== editingId)) {
    $('event-error').textContent = 'You already have an entry for this age. Edit it or use a half-year to distinguish the entries.';
    return false;
  }
  const id = editingId || (crypto.randomUUID ? crypto.randomUUID() : 'event-' + Date.now());
  const event = {
    id, age, score: Number($('event-score').value),
    title: $('event-title').value.trim(),
    description: $('event-description').value.trim(),
    expression: draft.events.find(entry => entry.id === id)?.expression ?? 'flow',
  };
  return saveStory([...draft.events.filter(entry => entry.id !== id), event], id, 'Entry saved.');
}

$('write-button').addEventListener('click', () => openEditor());
$('edit-node').addEventListener('click', () => openEditor(state.selection.id));
$('close-editor').addEventListener('click', () => editor.close());
$('new-event').addEventListener('click', () => {
  if (eventDirty && !commitEvent()) return;
  showEvent(null);
  renderDraftEvents();
  $('event-age').focus();
});
$('event-form').addEventListener('input', () => {
  eventDirty = true;
  $('editor-status').textContent = '';
});
$('event-score').addEventListener('input', updateScoreLabel);
$('event-form').addEventListener('submit', event => {
  event.preventDefault();
  if (!commitEvent()) return;
  showEvent(null);
  renderDraftEvents();
  $('event-age').focus();
});
$('delete-event').addEventListener('click', () => {
  if (!saveStory(draft.events.filter(event => event.id !== editingId), undefined, 'Entry deleted.')) return;
  showEvent(null);
  renderDraftEvents();
  $('event-age').focus();
});
$('listen-profile').addEventListener('click', () => {
  if (eventDirty && !commitEvent()) return;
  if ($('profile-name').value.trim() !== draft.name && !saveStory(draft.events, editingId, 'Name saved.')) return;
  editor.close();
  state.mode = 'duet';
  refreshScore(true);
  render();
  playFromHere();
});

function exportProfile() {
  const blob = new Blob([serializeProfile(state.profile)], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'life-score-' + state.profile.name.replace(/[\\/:*?"<>|]/g, '') + '.json';
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  showToast('Score downloaded. Use Import score to keep editing it later.');
}
$('export-button').addEventListener('click', exportProfile);
$('import-button').addEventListener('click', () => $('import-file').click());
$('import-file').addEventListener('change', async event => {
  const file = event.target.files[0];
  if (!file) return;
  try {
    if (file.size > 250000) throw new Error('This file is too large. Choose a score downloaded from this exhibit.');
    const next = parseProfile(await file.text());
    player.pause();
    const saved = applyProfile(next);
    if (saved) showToast('Score imported. You can continue editing it.');
  } catch (error) { showToast(error.message || 'This file could not be read.'); }
  event.target.value = '';
});

document.addEventListener('visibilitychange', () => {
  if (document.hidden) referencePlayer.pause();
  if (document.hidden && player.state === 'playing') {
    player.pause();
    $('playback-status').textContent = 'Paused';
  }
});
new ResizeObserver(() => renderChart()).observe($('chart-wrap'));
new ResizeObserver(() => { if ($('future-melody').open) renderScenario(); }).observe($('future-melody'));
refreshScore(true);
render();
