import type { Goal, GoalThread } from "$lib/stores/thegoals";

export const SLEEP_START_HOUR = 19;
export const SLEEP_END_HOUR = 33;

export const sleepTimeHint = "Enter decimal hours from 19 to 24 (midnight), then through 9 AM. For example, 22.5 is 10:30 PM.";

export function isSleepTime(thread: GoalThread, goal: Goal): boolean {
	return thread.measurementType === "time" && (goal.sleepTime ?? thread.sleepTime) === true;
}

export function toOvernightHour(value: number): number {
	return value < 19 ? value + 24 : value;
}

export function isValidSleepTime(value: number): boolean {
	return (value >= 19 && value < 25) || (value >= 1 && value <= 9);
}
