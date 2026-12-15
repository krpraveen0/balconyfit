export const DAYS = Object.freeze(['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']);
export const CATALOGUE_VERSION = 'hyderabad-cool-season-v1';
export const CROPS = Object.freeze([
  Object.freeze({ id: 'radish', name: 'Radish', sun: 5, diameter: 28, soilDepth: 25, check: 1 }),
  Object.freeze({ id: 'coriander', name: 'Coriander', sun: 4, diameter: 22, soilDepth: 20, check: 1 }),
  Object.freeze({ id: 'lettuce', name: 'Leaf lettuce', sun: 4, diameter: 24, soilDepth: 20, check: 1 })
]);

export const EXAMPLE = Object.freeze({
  width: 76, depth: 38, sun: 5, soilDepth: 25, season: 'cool',
  minutes: Object.freeze([5, 5, 5, 5, 5, 5, 5]), backup: Object.freeze([false, false, false, false, false, false, false])
});
export const TRAVEL_MINUTES = Object.freeze([9, 9, 9, 8, 0, 0, 0]);
const POT_GAP_CM = 4;
const CHECK_SETUP_MINUTES = 1;

function bounded(value, min, max) {
  return Number.isInteger(value) && value >= min && value <= max;
}

function validate({ width, depth, sun, soilDepth, season, minutes, backup }) {
  const valid = bounded(width, 10, 500) && bounded(depth, 10, 500)
    && bounded(soilDepth, 5, 100) && bounded(sun, 0, 12)
    && ['cool', 'other'].includes(season) && minutes?.length === DAYS.length
    && DAYS.every((_, i) => bounded(minutes[i], 0, 90))
    && backup?.length === DAYS.length && DAYS.every((_, i) => typeof backup[i] === 'boolean');
  if (!valid) throw new RangeError('Enter valid dimensions, sunlight and availability for all seven days.');
}

function placement(crops, { width, depth }) {
  let x = 0;
  const pots = [];
  for (const crop of crops) {
    if (crop.diameter > depth || x + crop.diameter > width) return null;
    pots.push({ ...crop, x, y: 0 });
    x += crop.diameter + POT_GAP_CM;
  }
  return pots;
}

function schedule(crops, { minutes, backup }) {
  const required = crops.reduce((total, crop) => total + crop.check, CHECK_SETUP_MINUTES);
  return DAYS.map((day, i) => ({
    day, required, available: minutes[i],
    status: minutes[i] >= required ? 'self' : backup[i] ? 'helper' : 'uncovered'
  }));
}

export function plan(input) {
  validate(input);
  const screened = CROPS.map(crop => {
    const reasons = [];
    if (input.season !== 'cool') reasons.push('Outside the supported Hyderabad cool-season trial.');
    if (input.sun < crop.sun) reasons.push(`Needs at least ${crop.sun} h of direct sun in this trial.`);
    if (input.soilDepth < crop.soilDepth) reasons.push(`Needs ${crop.soilDepth} cm of usable soil depth.`);
    if (!placement([crop], input)) reasons.push(`Needs a ${crop.diameter} cm diameter pot footprint.`);
    return { crop, reasons };
  });
  const eligible = screened.filter(item => !item.reasons.length).map(item => item.crop);
  // Prefer two distinct crops, then the catalogue order. Never remove a pot silently.
  const candidates = eligible.flatMap((crop, index) => eligible.slice(index + 1).map(other => [crop, other]))
    .concat(eligible.map(crop => [crop]));
  const layouts = candidates.flatMap(crops => {
    const pots = placement(crops, input);
    return pots ? [{ pots, days: schedule(crops, input) }] : [];
  });
  const best = layouts.find(layout => layout.days.every(day => day.status !== 'uncovered'));
  const selected = best ?? layouts[0];
  return {
    status: best ? 'ready' : selected ? 'care-gap' : 'no-fit',
    pots: selected?.pots ?? [],
    days: selected?.days ?? [],
    screened,
    reduced: Boolean(best && best.pots.length < layouts[0].pots.length),
    totalMinutes: input.minutes.reduce((sum, minutes) => sum + minutes, 0)
  };
}
