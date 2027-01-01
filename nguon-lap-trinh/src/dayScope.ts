import type {Activity} from './Workspace';
import {sortItinerary} from './itinerary.ts';
import {hasCoordinates} from './placeMeta.ts';

export const ALL_DAYS='all';
export function resolveDayScope(selected:string,days:string[]):string {
 return selected===ALL_DAYS||days.includes(selected)?selected:(days[0]||ALL_DAYS);
}
export function activitiesInDayScope(activities:Activity[],day:string):Activity[]{
 return sortItinerary(activities.filter(a=>day===ALL_DAYS||a.date===day));
}
export function suggestedActivityDate(day:string,start:string,end:string,today:string):string{
 return day===ALL_DAYS?(today>=start&&today<=end?today:start):day;
}
export function gpsGroupsByDay(activities:Activity[],days:string[]):{date:string;activities:Activity[];pins:Activity[]}[]{
 return days.map(date=>{const entries=activitiesInDayScope(activities,date);return {date,activities:entries,pins:entries.filter(hasCoordinates)}});
}
