import type { Goal, GoalThread } from "$lib/stores/thegoals";

export const SLEEP_START_HOUR = 19;
export const SLEEP_END_HOUR = 33;

export function isSleepTime(thread: GoalThread, goal: Goal): boolean {
	return thread.measurementType === "time" && (goal.sleepTime ?? thread.sleepTime) === true;
}

export function toOvernightHour(value: number): number {
	return value < 19 ? value + 24 : value;
}

export function isValidSleepTime(value: number): boolean {
	return (value >= 19 && value < 25) || (value >= 1 && value <= 9);
}
