import type { Activity, Trip } from './Workspace';

/** Swap neighboring activities in the same day. UI permits swaps for equal times. */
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

/** Move a saved point to its chronological position, preserving identity and metadata. */
export function scheduleSavedPlace(trip: Trip, place: Activity): Trip|null {
  if (!trip.savedPlaces?.some(a=>a.id===place.id) || trip.activities.some(a=>a.id===place.id) || place.date<trip.start || place.date>trip.end) return null;
  return {...trip, savedPlaces:trip.savedPlaces.filter(a=>a.id!==place.id), activities:sortItinerary([...trip.activities,place])};
}

/** Stable day/time order. Unscheduled hours follow timed activities; equal times retain user order. */
export function sortItinerary(activities:Activity[]):Activity[]{
  const timeKey=(a:Activity)=>/^([01]\d|2[0-3]):[0-5]\d$/.test(a.time||'')?a.time:'24:00';
  const sorted=activities.map((activity,index)=>({activity,index})).sort((x,y)=>x.activity.date.localeCompare(y.activity.date)||timeKey(x.activity).localeCompare(timeKey(y.activity))||x.index-y.index).map(x=>x.activity);
  return sorted.every((activity,i)=>activity===activities[i])?activities:sorted;
}
export function chronologicalTrip(trip:Trip):Trip{
 const activities=sortItinerary(trip.activities);return activities===trip.activities?trip:{...trip,activities};
}
