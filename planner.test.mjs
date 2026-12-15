import test from 'node:test';
import assert from 'node:assert/strict';
import { EXAMPLE, TRAVEL_MINUTES, plan } from './public/planner.mjs';

const travel = { ...EXAMPLE, minutes: TRAVEL_MINUTES };
const missing = result => result.days.filter(day => day.status === 'uncovered').map(day => day.day);

test('the example fits two pots and covers all seven checks', () => {
  const result = plan(EXAMPLE);
  assert.equal(result.status, 'ready');
  assert.equal(result.pots.length, 2);
  assert.equal(result.totalMinutes, 35);
  assert.deepEqual(missing(result), []);
});

test('a weekend trip keeps 35 weekly minutes and misses three checks', () => {
  const result = plan(travel);
  assert.equal(result.status, 'care-gap');
  assert.equal(result.totalMinutes, 35);
  assert.deepEqual(missing(result), ['Friday', 'Saturday', 'Sunday']);
});

test('partial helper coverage leaves the uncovered days named', () => {
  const result = plan({ ...travel, backup: [false, false, false, false, true, false, true] });
  assert.equal(result.status, 'care-gap');
  assert.deepEqual(missing(result), ['Saturday']);
  assert.equal(result.days[4].status, 'helper');
});

test('confirming a helper for all travel days restores the plan', () => {
  const result = plan({ ...travel, backup: [false, false, false, false, true, true, true] });
  assert.equal(result.status, 'ready');
  assert.equal(result.days.filter(day => day.status === 'helper').length, 3);
});

test('a pot lineup remains inside the clear rectangle and preserves the gap', () => {
  for (const width of [10, 22, 28, 49, 54, 76, 500]) {
    for (const depth of [10, 22, 25, 38, 500]) {
      const { pots } = plan({ ...EXAMPLE, width, depth });
      for (const pot of pots) {
        assert.ok(pot.x >= 0 && pot.y >= 0 && pot.x + pot.diameter <= width && pot.y + pot.diameter <= depth);
      }
      if (pots.length > 1) assert.ok(pots[1].x - (pots[0].x + pots[0].diameter) >= 4);
    }
  }
});

test('when available time only covers one pot, returns a disclosed reduction', () => {
  const result = plan({ ...EXAMPLE, minutes: [2, 2, 2, 2, 2, 2, 2] });
  assert.equal(result.status, 'ready');
  assert.equal(result.pots.length, 1);
  assert.equal(result.reduced, true);
  assert.ok(result.days.every(day => day.required === 2));
});

test('gives specific reasons for insufficient sun, depth, room, or season', () => {
  const scenarios = [
    [{ sun: 2 }, /direct sun/],
    [{ soilDepth: 15 }, /soil depth/],
    [{ depth: 15 }, /footprint/],
    [{ season: 'other' }, /cool-season/]
  ];
  for (const [change, pattern] of scenarios) {
    const result = plan({ ...EXAMPLE, ...change });
    assert.equal(result.status, 'no-fit');
    assert.equal(result.pots.length, 0);
    assert.ok(result.screened.every(item => item.reasons.some(reason => pattern.test(reason))));
  }
});

test('rejects incomplete or malformed numeric and helper inputs', () => {
  const invalid = [{ width: 0 }, { sun: 4.2 }, { minutes: [3] }, { backup: [false] }, { minutes: [5,5,5,5,5,5,91] }];
  for (const overrides of invalid) assert.throws(() => plan({ ...EXAMPLE, ...overrides }), RangeError);
});
