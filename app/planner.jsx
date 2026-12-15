'use client';

import { Badge, Button, Card, Checkbox, Select, TextField } from '@radix-ui/themes';
import { useState } from 'react';
import { DAYS, EXAMPLE, TRAVEL_MINUTES, plan } from '../public/planner.mjs';

const dimensions = [
  { field: 'width', label: 'Usable width', unit: 'cm', min: 10, max: 500 },
  { field: 'depth', label: 'Usable depth', unit: 'cm', min: 10, max: 500 },
  { field: 'sun', label: 'Direct sunlight', unit: 'h/day', min: 0, max: 12 },
  { field: 'soilDepth', label: 'Available soil depth', unit: 'cm', min: 5, max: 100 }
];
const statuses = { self: 'Your check', helper: 'Helper', uncovered: 'Uncovered' };

function scenario(preset) {
  const minutes = preset === 'travel' ? TRAVEL_MINUTES : EXAMPLE.minutes;
  return { ...EXAMPLE, minutes, preset };
}

function calculate(input) {
  const number = value => value === '' ? NaN : Number(value);
  try {
    return plan({
      ...input,
      ...Object.fromEntries(dimensions.map(({ field }) => [field, number(input[field])])),
      minutes: input.minutes.map(number)
    });
  } catch (error) {
    if (!(error instanceof RangeError)) throw error;
    return null;
  }
}

function PotLayout({ pots, width, depth }) {
  const scale = 360 / Math.max(width, depth);
  return (
    <section className="result-section">
      <h4>Container layout</h4>
      <figure className="layout">
        <svg viewBox={`-2 -2 ${width * scale + 4} ${depth * scale + 4}`} role="img"
          aria-label={`Top-down layout in a ${width} by ${depth} centimetre planting area`}>
          <rect width={width * scale} height={depth * scale} rx="3" className="footprint" />
          {pots.map((pot, i) => {
            const radius = pot.diameter * scale / 2;
            const x = pot.x * scale + radius;
            const y = pot.y * scale + radius;
            return (
              <g key={pot.id}>
                <circle cx={x} cy={y} r={radius} className={`pot-${i}`} />
                <text x={x} y={y} textAnchor="middle" dominantBaseline="central" className="pot-number">{i + 1}</text>
              </g>
            );
          })}
        </svg>
        <figcaption>{width} × {depth} cm usable planting area</figcaption>
      </figure>
      <ol className="pot-list">
        {pots.map(pot => <li key={pot.id}><strong>{pot.name}</strong><span> Ø {pot.diameter} cm · {pot.soilDepth} cm soil depth</span></li>)}
      </ol>
    </section>
  );
}

function Decision({ result }) {
  let title = 'Check the highlighted fields';
  let note = 'Enter whole numbers within the allowed ranges to recalculate your plan.';

  if (result?.status === 'ready') {
    title = 'Ready for this week';
    note = result.reduced ? 'One pot fits the daily care time. The two-pot layout needs more check time.'
      : 'Every day has time for a check or a confirmed helper.';
  } else if (result?.status === 'care-gap') {
    const gaps = result.days.filter(day => day.status === 'uncovered').map(day => day.day);
    const days = new Intl.ListFormat('en', { type: 'conjunction' }).format(gaps);
    title = `Hold off · ${gaps.length} uncovered ${gaps.length === 1 ? 'day' : 'days'}`;
    note = `The candidate layout needs checks on ${days}. Confirm a helper on those days, add time, or defer planting.`;
  } else if (result?.status === 'no-fit') {
    title = 'No suitable plan in this trial';
    note = 'Review the crop checks below and adjust any measurements you can verify.';
  }

  return (
    <div id="decision" role="status" aria-live="polite" aria-atomic="true">
      <div className={`decision ${result?.status === 'ready' ? 'success' : 'warning'}`}>
        <strong>{title}</strong><p>{note}</p>
      </div>
    </div>
  );
}

function PlanDetails({ result, input }) {
  const chosen = new Set(result.pots.map(pot => pot.id));
  return (
    <>
      {result.pots.length > 0 && (
        <>
          <PotLayout pots={result.pots} width={input.width} depth={input.depth} />
          <section className="result-section">
            <h4>Seven-day care plan</h4>
            <ul className="week">
              {result.days.map(({ day, required, status, available }) => (
                <li key={day} className={status} title={`${day}: ${available} min available, ${required} min required`}>
                  <span>{day.slice(0, 3)}</span><strong>{statuses[status]}</strong><small>{required} min</small>
                </li>
              ))}
            </ul>
          </section>
        </>
      )}
      <details className="crop-checks">
        <summary>Why these crops?</summary>
        <ul>
          {result.screened.map(({ crop, reasons }) => (
            <li key={crop.id}><strong>{crop.name}</strong>{' '}
              {reasons.length ? reasons.join(' ') : chosen.has(crop.id)
                ? 'Included in the candidate layout.' : 'Eligible on its own. Outside the displayed layout.'}
            </li>
          ))}
        </ul>
      </details>
    </>
  );
}

export default function Planner() {
  const [input, setInput] = useState(() => scenario('normal'));
  const result = calculate(input);
  const edit = (field, value) => setInput(previous => ({ ...previous, [field]: value, preset: null }));
  const editDay = (field, index, value) => setInput(previous => ({
    ...previous, [field]: previous[field].map((item, i) => i === index ? value : item), preset: null
  }));

  return (
    <section id="planner" className="planner" aria-labelledby="planner-title">
      <header className="section-heading">
        <div><p className="eyebrow">Try a week</p><h2 id="planner-title">Your balcony and schedule</h2></div>
        <div className="presets" aria-label="Example scenarios">
          {[['normal', 'Normal week'], ['travel', 'Away Fri–Sun']].map(([key, label]) => (
            <Button key={key} type="button" radius="full" variant={input.preset === key ? 'solid' : 'outline'}
              aria-pressed={input.preset === key} onClick={() => setInput(scenario(key))}>{label}</Button>
          ))}
        </div>
      </header>
      <div className="columns">
        <Card asChild className="panel" variant="surface">
          <form aria-label="Balcony and care inputs" onSubmit={event => event.preventDefault()}>
            <h3>What can you work with?</h3>
            <p className="muted">Measure the floor area you can spare after leaving the door and walkway clear.</p>
            <div className="fields">
              {dimensions.map(({ field, label, unit, min, max }) => (
                <div key={field}>
                  <label htmlFor={field}>{label} <small>{unit}</small></label>
                  <TextField.Root type="number" id={field} min={min} max={max} step="1" required
                    aria-describedby={field === 'sun' ? 'sun-note' : undefined}
                    value={input[field]} onChange={event => edit(field, event.target.value)} />
                </div>
              ))}
            </div>
            <p className="hint" id="sun-note">Use a conservative whole-hour estimate for the whole planting area.</p>
            <div className="season">
              <label htmlFor="season">Hyderabad planting season</label>
              <Select.Root value={input.season} onValueChange={value => edit('season', value)}>
                <Select.Trigger id="season" />
                <Select.Content position="popper">
                  <Select.Item value="cool">Cool-season trial</Select.Item>
                  <Select.Item value="other">Outside the cool-season trial</Select.Item>
                </Select.Content>
              </Select.Root>
            </div>
            <fieldset className="availability">
              <legend>Care availability</legend>
              <p className="hint">Confirm a helper only if they can do all checks for that day.</p>
              <div className="day-header" aria-hidden="true"><span>Day</span><span>Minutes</span><span>Helper</span></div>
              {DAYS.map((day, i) => (
                <div className="day-row" key={day}>
                  <label htmlFor={`minutes-${i}`}>{day}</label>
                  <TextField.Root type="number" id={`minutes-${i}`} aria-label={`${day} care minutes`}
                    min={0} max={90} step="1" size="1" required value={input.minutes[i]}
                    onChange={event => editDay('minutes', i, event.target.value)} />
                  <Checkbox size="2" aria-label={`Confirmed helper for ${day}`} checked={input.backup[i]}
                    onCheckedChange={value => editDay('backup', i, value === true)} />
                </div>
              ))}
            </fieldset>
          </form>
        </Card>
        <Card asChild className="panel results" variant="surface">
          <section aria-labelledby="results-title">
            <div className="result-label">
              <h3 id="results-title">Planting decision</h3>
              {result && <Badge id="budget" color="grass" size="2" radius="full">{result.totalMinutes} min available / week</Badge>}
            </div>
            <Decision result={result} />
            {result && <PlanDetails result={result} input={input} />}
          </section>
        </Card>
      </div>
    </section>
  );
}
