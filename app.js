import { SU_SHI, EXAMPLE_PROFILE, EXPRESSION_NAMES } from './data.js?v=en';
import { WELLBEING } from './stats-data.js?v=en';
import { clone, scoreLabel, normalizeProfile, serializeProfile, parseProfile, makeCurve, composeScore, composePassage, composeDistribution, viewRange, STORAGE_KEY } from './model.js?v=solo-range';
import { LifePlayer } from './audio.js?v=en';

const $ = id => document.getElementById(id);
const chart = $('life-chart');
const editor = $('editor-dialog');
const about = $('about-dialog');
const lastHistoricalAge = SU_SHI.events.at(-1).age;
const state = {
  profile: loadProfile(), mode: 'duet', includeFuture: false, tempo: 72, focus: 'youth',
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

const player = new LifePlayer(age => {
  state.age = age;
  renderCursor();
}, status => {
  $('play-icon').textContent = status === 'playing' ? 'Ⅱ' : '▶';
  if (status === 'loading') $('playback-status').textContent = 'Loading piano samples…';
  $('play-button').setAttribute('aria-label', status === 'playing' ? 'Pause playback' : 'Play the score');
  if (status === 'paused' && state.cursorVisible) $('playback-status').textContent = 'Paused at ' + formatAge(state.age) + ' · Resume here';
  if (status === 'ended') $('playback-status').textContent = 'This passage ends here, for now';
});
const referencePlayer = new LifePlayer(() => {}, status => {
  $('listen-distribution').textContent = status === 'playing' ? 'Pause this passage Ⅱ' : status === 'loading' ? 'Loading sounds…' : 'Listen to this group’s responses ▶';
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
  $('playback-title').textContent = state.mode === 'history'
    ? (state.focus === 'full' ? 'Hear Su Shi’s full life' : 'Hear this part of Su Shi’s life')
    : state.mode === 'personal' ? 'Listen to your own story' : 'Hear the two lives together';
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
        <circle r="${selected ? 4.3 : track === 'history' && !event.anchor ? 2 : 3}" fill="${selected ? color : '#10171d'}" stroke="${color}" stroke-width="1.4"/>
      </g>`;
    }).join('');
  }

  const xTicks = [];
  const tickStep = maxAge - minAge > 40 ? (width < 420 ? 20 : 10) : (width < 500 ? 5 : 2);
  for (let age = Math.ceil(minAge / tickStep) * tickStep; age <= maxAge; age += tickStep) {
    xTicks.push(`<line x1="${x(age)}" y1="${y(0)}" x2="${x(age)}" y2="${y(0) + 5}" stroke="#5c686c" opacity=".5"/><text x="${x(age)}" y="${height - 12}" text-anchor="middle" fill="#8c999b" font-size="10">${age}</text>`);
  }
  const yTicks = [{ score: 90, label: 'Good' }, { score: 50, label: 'Steady' }, { score: 10, label: 'Hard' }].map(tick => `<line x1="${margin.left}" x2="${width - margin.right}" y1="${y(tick.score)}" y2="${y(tick.score)}" stroke="#889997" stroke-opacity="${tick.score === 50 ? '.19' : '.08'}"/><text x="${margin.left - 12}" y="${y(tick.score) + 3}" text-anchor="end" fill="#8c999b" font-size="10">${tick.label}</text>`).join('');
  const nowX = x(state.profile.currentAge);
  const futureWidth = width - margin.right - nowX;
  const historyPath = curvePath(historyCurve);
  const personalPath = curvePath(personalCurve);
  const selected = selectedEvent();
  const selectedColor = state.selection.track === 'history' ? '#dcb879' : '#9dc7b9';
  const selectedValue = selected && (state.selection.track === 'history' ? historyCurve.sample(selected.age) : selected.score);
  const selectedLabel = selected && selected.age >= minAge && selected.age <= maxAge ? `<text x="${Math.max(margin.left + 30, Math.min(width - margin.right - 100, x(selected.age) + 12))}" y="${Math.max(20, y(selectedValue) - 18)}" fill="${selectedColor}" font-size="11">${escapeText(state.selection.track === 'history' ? selected.place : selected.title.slice(0, 12))}</text>` : '';
  chart.setAttribute('viewBox', `0 0 ${width} ${height}`);
  chart.setAttribute('role', 'group');
  chart.innerHTML = `<title id="chart-title">Two lives on one age-aligned score</title><desc id="chart-description">Gold shows Su Shi’s timeline and teal shows yours. Select a point to open its story. Drag your points up or down, or use the editor.</desc>
    <defs><filter id="line-glow" x="-25%" y="-40%" width="150%" height="180%"><feGaussianBlur stdDeviation="3.2"/></filter><linearGradient id="history-fill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#dcb879" stop-opacity=".035"/><stop offset="100%" stop-color="#dcb879" stop-opacity="0"/></linearGradient></defs>
    <rect x="${nowX}" y="${margin.top}" width="${Math.max(0, futureWidth)}" height="${plotHeight}" fill="#c3d5ce" opacity=".012"/>
    ${yTicks}
    <line x1="${margin.left}" x2="${width - margin.right}" y1="${y(0)}" y2="${y(0)}" stroke="#889997" stroke-opacity=".22"/>
    ${xTicks.join('')}
    <text x="${width - margin.right}" y="${height - 12}" fill="#8c999b" font-size="10" text-anchor="end" transform="translate(0,-18)">Age</text>
    <line x1="${nowX}" x2="${nowX}" y1="${margin.top + 10}" y2="${y(0)}" stroke="#9dc7b9" stroke-opacity=".2" stroke-dasharray="2 5"/>
    <text x="${Math.min(nowX + 8, width - margin.right - 50)}" y="${margin.top}" fill="#9dc7b9" opacity=".75" font-size="10">Now · ${state.profile.currentAge}</text>
    ${futureWidth > 155 ? `<text x="${nowX + futureWidth * .57}" y="${margin.top + 27}" text-anchor="middle" fill="#77858a" font-size="11" letter-spacing="1.5">Years ahead</text>` : ''}
    <path d="${historyPath}" fill="none" stroke="#dcb879" stroke-width="5" opacity=".22" filter="url(#line-glow)" pointer-events="none"/>
    <path d="${historyPath}" fill="none" stroke="#dcb879" stroke-width="1.6" opacity=".85" pointer-events="none"/>
    <path d="${personalPath}" fill="none" stroke="#9dc7b9" stroke-width="5" opacity=".22" filter="url(#line-glow)" pointer-events="none"/>
    <path d="${personalPath}" fill="none" stroke="#9dc7b9" stroke-width="1.8" pointer-events="none"/>
    <g id="playback-cursor" pointer-events="none" hidden><line id="cursor-line" y1="${margin.top + 12}" y2="${y(0)}" stroke="#e4e8dc" stroke-width=".8" opacity=".38"/><circle id="cursor-history" r="4.5" fill="#f1d5a0"/><circle id="cursor-personal" r="4.5" fill="#c2e6d5"/></g>
    ${nodes(SU_SHI.events, 'history', '#dcb879')}
    ${nodes(state.profile.events, 'personal', '#9dc7b9')}
    ${selectedLabel}`;
  renderCursor();
  renderOverview();
}

function renderOverview() {
  const max = Math.max(70, Math.ceil(state.profile.currentAge / 10) * 10);
  const domain = viewRange(state.profile, state.focus);
  const width = $('overview-chart').clientWidth;
  const lineWidth = Math.max(1, width - 20);
  $('overview-chart').setAttribute('viewBox', `0 0 ${width} 75`);
  const path = events => {
    const curve = makeCurve(events);
    return Array.from({ length: 201 }, (_, i) => {
      const age = curve.points[0].age + (curve.points.at(-1).age - curve.points[0].age) * i / 200;
      return `${i ? 'L' : 'M'}${(10 + age / max * lineWidth).toFixed(2)},${(48 - curve.sample(age) / 100 * 34).toFixed(2)}`;
    }).join(' ');
  };
  $('overview-chart').innerHTML = `<title>Current view within the full timeline</title><rect x="${10 + domain.start / max * lineWidth}" y="5" width="${(domain.end - domain.start) / max * lineWidth}" height="49" rx="4" fill="#9dc7b9" fill-opacity=".07" stroke="#9dc7b9" stroke-opacity=".35"/><path d="${path(SU_SHI.anchors)}" stroke="#dcb879"/><path d="${path(state.profile.events)}" stroke="#9dc7b9"/><text x="10" y="69">0</text><text x="${width - 10}" y="69" text-anchor="end">${max}</text>`;
  $('focus-description').textContent = `Ages ${domain.start}–${domain.end} · ${state.focus === 'full' ? 'Full view' : 'A closer look at the years you’ve lived'}`;
  document.querySelectorAll('[data-window]').forEach(button => {
    const active = button.dataset.window === state.focus;
    button.classList.toggle('is-active', active);
    button.setAttribute('aria-pressed', active);
    button.disabled = button.dataset.window === 'adult' && state.profile.currentAge <= 20;
    if (button.dataset.window === 'youth') button.textContent = state.profile.currentAge <= 10 ? 'Birth to now' : 'Age 10 to now';
  });
}

function renderCursor() {
  $('seek').value = state.age;
  $('seek-label').textContent = formatAge(state.age);
  if (player.state === 'playing') {
    $('playback-status').textContent = 'Playing · ' + formatAge(state.age) + ' · ' + (state.mode === 'duet' ? 'Duet' : state.mode === 'history' ? 'Su Shi solo' : 'Your solo');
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
  $('story-year').textContent = historical ? event.year + ' · ' + event.place : EXPRESSION_NAMES[event.expression] + (state.profile.kind === 'example' ? ' · Fictional example' : ' · Your entry');
  $('story-heading').textContent = event.title;
  $('story-description').textContent = historical ? event.facts[0] : event.description || 'You placed this point on the curve. You can add words to it whenever you’re ready.';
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
  $('personal-name').textContent = state.profile.name;
  $('personal-description').textContent = (state.profile.kind === 'example' ? 'Example life' : 'Your life') + ' · ' + formatAge(state.profile.currentAge);
  document.querySelectorAll('[data-mode]').forEach(button => {
    const active = button.dataset.mode === state.mode;
    button.classList.toggle('is-active', active);
    button.setAttribute('aria-pressed', active);
  });
  refreshScore();
  renderChart();
  renderStory();
  renderReference();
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
    $('playback-status').textContent = formatAge(selected.age) + ' · Select Listen to this passage';
  } else $('playback-status').textContent = 'Stopped at ' + formatAge(state.age) + ' · You can listen from here';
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
  $('playback-status').textContent = 'Resume at ' + formatAge(state.age);
});
document.querySelectorAll('[data-mode]').forEach(button => button.addEventListener('click', () => {
  const next = button.dataset.mode;
  if (state.mode === next && (next !== 'history' || state.focus === 'full')) return;
  player.pause();
  state.mode = next;
  if (next === 'history') state.focus = 'full';
  refreshScore(true);
  render();
  $('playback-status').textContent = 'Press play to start at ' + formatAge(state.age);
}));
$('include-future').addEventListener('change', event => {
  player.pause();
  state.includeFuture = event.target.checked;
  if (state.includeFuture) state.focus = 'full';
  refreshScore();
  renderChart();
  $('playback-status').textContent = state.includeFuture
    ? `Su Shi’s part continues to about age ${lastHistoricalAge}. Yours ends with your last entry.`
    : 'The duet ends at your current age';
});
$('tempo').addEventListener('change', event => {
  player.pause();
  state.tempo = Number(event.target.value);
  refreshScore();
  $('playback-status').textContent = 'Sound settings updated · Resume at the current age';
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
  $('playback-status').textContent = 'Press play to start at ' + formatAge(score.start);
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
$('future-reference').addEventListener('toggle', () => { if (!$('future-reference').open) referencePlayer.pause(); });
$('listen-distribution').addEventListener('click', async () => {
  if (referencePlayer.state === 'playing') { referencePlayer.pause(); return; }
  player.pause();
  const row = WELLBEING.rows[Number($('reference-age').value)];
  try { await referencePlayer.play(composeDistribution(row), 0); }
  catch (error) { showToast(error.message || 'Audio could not play. Please try again.'); }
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
    ? { name: 'Me', currentAge: state.profile.currentAge, kind: 'personal', events: [] }
    : clone(state.profile);
  draft.kind = 'personal';
  $('profile-name').value = draft.name;
  $('profile-age').value = draft.currentAge;
  $('profile-error').textContent = '';
  $('event-error').textContent = '';
  showEvent(eventId);
  renderDraftEvents();
  editor.showModal();
}

function renderDraftEvents() {
  $('event-list').replaceChildren();
  if (!draft.events.length) {
    const empty = document.createElement('p');
    empty.className = 'empty-events';
    empty.textContent = 'Start with an age you remember.';
    $('event-list').append(empty);
    return;
  }
  [...draft.events].sort((a, b) => a.age - b.age).forEach(event => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = formatAge(event.age) + ' · ' + event.title;
    button.setAttribute('aria-pressed', event.id === editingId);
    button.addEventListener('click', () => {
      if (eventDirty && !commitEvent()) return;
      showEvent(event.id);
      renderDraftEvents();
    });
    $('event-list').append(button);
  });
}

function showEvent(id) {
  editingId = id;
  const event = draft.events.find(item => item.id === id);
  $('event-age').value = event?.age ?? '';
  $('event-title').value = event?.title ?? '';
  $('event-score').value = event?.score ?? 50;
  $('event-description').value = event?.description ?? '';
  $('event-expression').value = event?.expression ?? 'flow';
  $('score-value').textContent = scoreLabel(Number($('event-score').value));
  $('delete-event').hidden = !event;
  $('event-form-title').textContent = event ? 'Edit this entry' : 'Write a new entry';
  $('save-event').textContent = event ? 'Update this entry' : 'Add this entry';
  $('event-error').textContent = '';
  eventDirty = false;
}

function commitEvent() {
  $('event-error').textContent = '';
  const currentAge = Number($('profile-age').value);
  const ageText = $('event-age').value.trim();
  const age = Number(ageText);
  if (!ageText || !Number.isFinite(age) || age < 0 || age > currentAge) {
    $('event-error').textContent = 'Enter an age between birth and your current age.';
    return false;
  }
  if (draft.events.some(event => event.age === age && event.id !== editingId)) {
    $('event-error').textContent = 'You already have an entry for this age. Edit it or use a half-year to distinguish the entries.';
    return false;
  }
  const id = editingId || (crypto.randomUUID ? crypto.randomUUID() : 'event-' + Date.now());
  const event = {
    id, age, score: Number($('event-score').value),
    title: $('event-title').value.trim() || 'Untitled entry',
    description: $('event-description').value.trim(),
    expression: $('event-expression').value,
  };
  const index = draft.events.findIndex(item => item.id === id);
  if (index < 0) draft.events.push(event);
  else draft.events[index] = event;
  editingId = id;
  eventDirty = false;
  renderDraftEvents();
  showEvent(id);
  return true;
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
$('event-form').addEventListener('input', () => { eventDirty = true; });
$('event-score').addEventListener('input', event => { $('score-value').textContent = scoreLabel(Number(event.target.value)); });
$('event-form').addEventListener('submit', event => {
  event.preventDefault();
  if (commitEvent()) showToast('Entry added to your draft. Select Save and listen when you’re ready.');
});
$('delete-event').addEventListener('click', () => {
  draft.events = draft.events.filter(event => event.id !== editingId);
  showEvent(null);
  renderDraftEvents();
});
$('save-profile').addEventListener('click', () => {
  $('profile-error').textContent = '';
  if (eventDirty && !commitEvent()) return;
  try {
    const next = normalizeProfile({ ...draft, name: $('profile-name').value, currentAge: Number($('profile-age').value) });
    state.profile = next;
    state.selection = { track: 'personal', id: next.events[0].id };
    state.cursorVisible = false;
    refreshScore(true);
    render();
    const saved = storeProfile();
    editor.close();
    if (saved) showToast('Your timeline is saved. You can listen to it now.');
  } catch (error) { $('profile-error').textContent = error.message; }
});

$('about-button').addEventListener('click', () => { player.pause(); about.showModal(); });
$('close-about').addEventListener('click', () => about.close());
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
$('mobile-export').addEventListener('click', exportProfile);
$('import-button').addEventListener('click', () => $('import-file').click());
$('import-file').addEventListener('change', async event => {
  const file = event.target.files[0];
  if (!file) return;
  try {
    if (file.size > 250000) throw new Error('This file is too large. Choose a score downloaded from this exhibit.');
    const next = parseProfile(await file.text());
    player.pause();
    state.profile = next;
    state.selection = { track: 'personal', id: next.events[0].id };
    state.cursorVisible = false;
    refreshScore(true);
    render();
    const saved = storeProfile();
    if (saved) showToast('Score imported. You can continue editing it.');
  } catch (error) { showToast(error.message || 'This file could not be read.'); }
  event.target.value = '';
});

document.addEventListener('visibilitychange', () => {
  if (document.hidden) referencePlayer.pause();
  if (document.hidden && player.state === 'playing') {
    player.pause();
    $('playback-status').textContent = 'Paused · Resume here when you return';
  }
});
new ResizeObserver(() => renderChart()).observe($('chart-wrap'));
refreshScore(true);
render();
