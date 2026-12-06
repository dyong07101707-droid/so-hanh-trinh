import { test } from 'node:test';
import assert from 'node:assert/strict';
import { moveToDay, moveWithinDay } from '../src/itinerary.ts';

const activities = [
  { id: 'a', date: '2027-01-01', title: 'A' },
  { id: 'b', date: '2027-01-02', title: 'B' },
  { id: 'c', date: '2027-01-01', title: 'C' },
  { id: 'd', date: '2027-01-02', title: 'D' },
];
test('moves only within the same day, preserving other-day order and original data', () => {
  const moved = moveWithinDay(activities, 'c', -1);
  assert.deepEqual(moved.map(x => x.id), ['c', 'b', 'a', 'd']);
  assert.deepEqual(activities.map(x => x.id), ['a', 'b', 'c', 'd']);
  assert.strictEqual(moveWithinDay(activities, 'a', -1), activities);
  assert.strictEqual(moveWithinDay(activities, 'c', 1), activities);
});
test('moves an activity to the end of the selected day', () => {
  const moved = moveToDay(activities, 'a', '2027-01-02');
  assert.deepEqual(moved.filter(x => x.date === '2027-01-02').map(x => x.id), ['b', 'd', 'a']);
  assert.deepEqual(moved.filter(x => x.date === '2027-01-01').map(x => x.id), ['c']);
  assert.equal(activities[0].date, '2027-01-01');
  assert.strictEqual(moveToDay(activities, 'missing', '2027-01-02'), activities);
});
test('moves to an empty day without losing an activity', () => {
  const moved = moveToDay(activities, 'c', '2027-01-03');
  assert.deepEqual(moved.map(x => x.id), ['a', 'b', 'd', 'c']);
  assert.equal(moved.at(-1).date, '2027-01-03');
});
