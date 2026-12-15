import { DAYS, EXAMPLE, TRAVEL_MINUTES, plan } from './planner.mjs';

const element = id => document.getElementById(id);
const form = element('inputs');
const fields = ['width', 'depth', 'sun', 'soilDepth'];
const presets = [element('normal'), element('travel')];

element('day-fields').innerHTML = DAYS.map((day, i) => `
  <div class="day-row">
    <label for="minutes-${i}">${day}</label>
    <input type="number" id="minutes-${i}" aria-label="${day} care minutes" min="0" max="90" step="1" required>
    <input type="checkbox" id="backup-${i}" aria-label="Confirmed helper for ${day}">
  </div>`).join('');

function applyPreset(minutes, active) {
  fields.forEach(field => { element(field).value = EXAMPLE[field]; });
  element('season').value = EXAMPLE.season;
  DAYS.forEach((_, i) => {
    element(`minutes-${i}`).value = minutes[i];
    element(`backup-${i}`).checked = false;
  });
  presets.forEach(preset => preset.setAttribute('aria-pressed', String(preset === active)));
  render();
}

function potLayout(pots, { width, depth }) {
  // The map preserves geometry. The adjacent legend exposes dimensions and identity.
  const scale = 360 / Math.max(width, depth);
  const circles = pots.map((pot, i) => {
    const radius = pot.diameter * scale / 2;
    const x = pot.x * scale + radius;
    const y = pot.y * scale + radius;
    return `<circle cx="${x}" cy="${y}" r="${radius}" class="pot-${i}" />
      <text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="central" class="pot-number">${i + 1}</text>`;
  }).join('');
  return `<section class="result-section">
    <h4>Container layout</h4>
    <figure class="layout">
      <svg viewBox="-2 -2 ${width * scale + 4} ${depth * scale + 4}" role="img"
        aria-label="Top-down layout in a ${width} by ${depth} centimetre planting area">
        <rect width="${width * scale}" height="${depth * scale}" rx="3" class="footprint" />
        ${circles}
      </svg>
      <figcaption>${width} × ${depth} cm usable planting area</figcaption>
    </figure>
    <ol class="pot-list">${pots.map(pot => `<li><strong>${pot.name}</strong><span> Ø ${pot.diameter} cm · ${pot.soilDepth} cm soil depth</span></li>`).join('')}</ol>
  </section>`;
}

function careWeek(days) {
  const statuses = { self: 'Your check', helper: 'Helper', uncovered: 'Uncovered' };
  return `<section class="result-section">
    <h4>Seven-day care plan</h4>
    <ul class="week">${days.map(({ day, required, status, available }) => `
      <li class="${status}" title="${day}: ${available} min available, ${required} min required">
        <span>${day.slice(0, 3)}</span><strong>${statuses[status]}</strong><small>${required} min</small>
      </li>`).join('')}</ul>
  </section>`;
}

function render() {
  const decision = element('decision');
  const details = element('details');
  element('budget').textContent = '';
  if (!form.checkValidity()) {
    decision.innerHTML = '<div class="decision warning"><strong>Check the highlighted fields</strong><p>Enter whole numbers within the allowed ranges to recalculate your plan.</p></div>';
    details.replaceChildren();
    return;
  }
  const input = {
    ...Object.fromEntries(fields.map(field => [field, element(field).valueAsNumber])),
    season: element('season').value,
    minutes: DAYS.map((_, i) => element(`minutes-${i}`).valueAsNumber),
    backup: DAYS.map((_, i) => element(`backup-${i}`).checked)
  };
  const result = plan(input);
  element('budget').textContent = `${result.totalMinutes} min available / week`;
  const gaps = result.days.filter(day => day.status === 'uncovered');
  if (result.status === 'ready') {
    const note = result.reduced ? 'One pot fits the daily care time. The two-pot layout needs more check time.' : 'Every day has time for a check or a confirmed helper.';
    decision.innerHTML = `<div class="decision success"><strong>Ready for this week</strong><p>${note}</p></div>`;
  } else if (result.status === 'care-gap') {
    const days = new Intl.ListFormat('en', { type: 'conjunction' }).format(gaps.map(day => day.day));
    decision.innerHTML = `<div class="decision warning"><strong>Hold off · ${gaps.length} uncovered ${gaps.length === 1 ? 'day' : 'days'}</strong>
      <p>The candidate layout needs checks on ${days}. Confirm a helper on those days, add time, or defer planting.</p></div>`;
  } else {
    decision.innerHTML = '<div class="decision warning"><strong>No suitable plan in this trial</strong><p>Review the crop checks below and adjust any measurements you can verify.</p></div>';
  }
  const chosen = new Set(result.pots.map(pot => pot.id));
  const reasons = result.screened.map(({ crop, reasons }) => `<li><strong>${crop.name}</strong> ${reasons.length
    ? reasons.join(' ') : chosen.has(crop.id) ? 'Included in the candidate layout.' : 'Eligible on its own. Outside the displayed layout.'}</li>`).join('');
  details.innerHTML = `${result.pots.length ? potLayout(result.pots, input) + careWeek(result.days) : ''}
    <details class="crop-checks"><summary>Why these crops?</summary><ul>${reasons}</ul></details>`;
}

form.addEventListener('submit', event => event.preventDefault());
form.addEventListener('input', () => {
  presets.forEach(preset => preset.setAttribute('aria-pressed', 'false'));
  render();
});
element('normal').addEventListener('click', () => applyPreset(EXAMPLE.minutes, element('normal')));
element('travel').addEventListener('click', () => applyPreset(TRAVEL_MINUTES, element('travel')));
applyPreset(EXAMPLE.minutes, element('normal'));
