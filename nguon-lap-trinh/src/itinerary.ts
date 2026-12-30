import type { Activity, Trip } from './Workspace';

/** The array order is the user's chosen order; times do not reorder it. */
export function moveWithinDay(activities: Activity[], activityId: string, direction: -1 | 1): Activity[] {
  const current = activities.findIndex(activity => activity.id === activityId);
  if (current < 0) return activities;
  const sameDay = activities.map((activity, index) => ({ activity, index })).filter(({ activity }) => activity.date === activities[current].date);
  const rank = sameDay.findIndex(({ index }) => index === current);
  const other = sameDay[rank + direction];
  if (!other) return activities;
  const reordered = [...activities];
  [reordered[current], reordered[other.index]] = [reordered[other.index], reordered[current]];
  return reordered;
}

/** Move to the end of the destination day without disturbing the other days. */
export function moveToDay(activities: Activity[], activityId: string, date: string): Activity[] {
  const activity = activities.find(item => item.id === activityId);
  if (!activity || activity.date === date) return activities;
  const remaining = activities.filter(item => item.id !== activityId);
  const targetIndex = remaining.map(item => item.date).lastIndexOf(date);
  const insertion = targetIndex < 0 ? remaining.length : targetIndex + 1;
  remaining.splice(insertion, 0, { ...activity, date });
  return remaining;
}

/** Move a saved point into the end of the chosen day; preserve its identity and metadata. */
export function scheduleSavedPlace(trip: Trip, place: Activity): Trip|null {
  if (!trip.savedPlaces?.some(a=>a.id===place.id) || trip.activities.some(a=>a.id===place.id) || place.date<trip.start || place.date>trip.end) return null;
  return {...trip, savedPlaces:trip.savedPlaces.filter(a=>a.id!==place.id), activities:[...trip.activities,place]};
}
