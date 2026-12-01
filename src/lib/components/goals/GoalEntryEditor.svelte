<script lang="ts">
	import type { Goal, GoalEntry, GoalThread } from "$lib/stores/thegoals";
	import { incrementExcuseCount } from "$lib/stores/thegoals";
	import { isSleepTime, isValidSleepTime, sleepTimeHint } from "./sleepTime";

	//Each GoalEntry has a GoalId
	interface Props {
		thread: GoalThread;
		goal: Goal;
		entry: GoalEntry;
		onDone: (
			entry: GoalEntry,
			value: number,
			description: string,
			consequenceCompleted: boolean,
			entryConsequenceDescr: string,
			progressMarker: boolean,
		) => void;
		onNotDone: (
			entry: GoalEntry,
			description: string,
			consequenceCompleted: boolean,
			entryConsequenceDescr: string, //entryConsequenceDescr is the excuse
			progressMarker: boolean,
		) => void;
		onUpdate: (
			entry: GoalEntry,
			value: number,
			description: string,
			consequenceCompleted: boolean,
			entryConsequenceDescr: string,
			progressMarker: boolean,
		) => void;
		onCancel: () => void;
		onRemoveExcuse: (excuseId: string, threadId: string) => void;
	}

	let {
		thread,
		goal,
		entry,
		onDone,
		onNotDone,
		onUpdate,
		onCancel,
		onRemoveExcuse,
	}: Props = $props();

	let entryValue = $state<number>(Number(entry.value ?? 0));
	let entryDescription = $state<string>(entry.description ?? "");
	let entryConsequenceDescr = $state<string>(
		entry.consequenceDescription ?? "",
	);
	let isConsequenceActive = $state<boolean>(
		entry.isConsequenceActive ?? false,
	);
	let isMarkerOn = $state<boolean>(entry.progressMarker ?? false);

	const isNoneGoal = $derived(thread.measurementType === "none");
	const isCountGoal = $derived(thread.measurementType === "count");
	const isTimeGoal = $derived(thread.measurementType === "time");
	const isSleepGoal = $derived(isSleepTime(thread, goal));
	const invalidSleepValue = $derived(isSleepGoal && !isValidSleepTime(entryValue));

	let excuseCounts = $state<Record<string, number>>({});

	const question = $derived.by(() => {
		if (isCountGoal) {
			return `How many ${goal.title || "items"} did you do today?`;
		}

		if (isSleepGoal) {
			return "What time did you go to sleep?";
		}

		if (isTimeGoal) {
			return `How long did you do ${goal.title || "this goal"} today?`;
		}

		return `Did you fulfill your goal ${goal.title || "for today"}?`;
	});

</script>

<div class="fixed inset-0 z-50 flex items-center justify-center bg-black/70">
	<div
		class="w-full max-w-2xl rounded-xl border border-white/20 bg-zinc-950 p-5 text-white shadow-xl"
	>
		<div class="mb-4 flex items-start justify-between gap-4">
			<div>
				<h2 class="text-2xl font-semibold">Goal Entry</h2>

				<p class="mt-1 text-white/60">
					{question}
				</p>
			</div>

			<button
				type="button"
				class="rounded bg-white/10 px-3 py-1 text-white/60 hover:bg-white/20 hover:text-white"
				onclick={onCancel}
			>
				X
			</button>
		</div>

		<div class="space-y-4">
			<div class="flex flex-col">
				<label class="mb-1 text-sm text-white/50">
					Notes/Goal Mods
				</label>

				<textarea
					rows="3"
					class="resize-none rounded border border-white/20 bg-white/5 px-3 py-2 text-white placeholder-white/30"
					placeholder="Will you be modifying goals or have any notes for today ?"
					bind:value={entryDescription}
				></textarea>
			</div>

			<div class="flex flex-col">
				<label class="mb-1 text-sm text-white/50"> Value </label>

				<input
					type="number"
					class={`rounded border border-white/20 px-3 py-2 text-white ${
						isNoneGoal
							? "cursor-not-allowed bg-white/5 opacity-30"
							: "bg-white/5"
					}`}
					placeholder={isTimeGoal
						? "Time amount..."
						: isCountGoal
							? "Count amount..."
							: "Disabled for yes/no goal"}
					step={isSleepGoal ? "any" : undefined}
					bind:value={entryValue}
					disabled={isNoneGoal}
				/>
				{#if isSleepGoal}
					<p class={invalidSleepValue ? "mt-1 text-sm text-red-300" : "mt-1 text-sm text-white/60"}>
						{sleepTimeHint}
					</p>
				{/if}
			</div>
			{#if isConsequenceActive && goal.hasExcuseOption && thread.excuses.length > 0}
				<div class="flex flex-col gap-2">
					{#each thread.excuses as excuse (excuse.excuseId)}
						<div class="flex gap-2">
							<button
								onclick={() =>
									incrementExcuseCount(
										thread.threadId,
										excuse.excuseId,
									)}
							>
								▲
							</button>

							<p class="mr-2">
								{excuse.excuseCount}
							</p>
							<span class="mr-auto">{excuse.excuse}</span>
							<button
								class="border w-4 h-6 text-xl mr-3 text-red-800 hover:text-red-600"
								onclick={() =>
									onRemoveExcuse(
										excuse.excuseId,
										thread.threadId,
									)}
							>
								X
							</button>
						</div>
					{/each}
				</div>
			{/if}
			{#if isConsequenceActive && goal.hasExcuseOption}
				<div class="flex flex-col">
					<label class="mb-1 text-sm text-white/50"> Excuse ? </label>

					<textarea
						rows="2"
						class="resize-none rounded border border-white/20 bg-white/5 px-3 py-2 text-white/70 placeholder-white/30 h-25"
						bind:value={entryConsequenceDescr}
						placeholder="Type down the excuse of why you falled short in your goal, read it out loud, and than write about it. Once completed, uncheck the excuse checkbox."
					></textarea>
				</div>
			{/if}
			<div class="flex flex-row">
				{#if isConsequenceActive && goal.hasExcuseOption}
					<label
						class="flex items-center gap-2 rounded border border-white/10 bg-white/5 px-3 py-2 text-white/70 mx-auto"
					>
						<input
							type="checkbox"
							bind:checked={isConsequenceActive}
						/>

						Excuse ?
					</label>
				{/if}
				<label
					class="flex items-center gap-2 rounded border border-white/10 bg-white/5 px-3 py-2 text-white/70 mx-auto"
				>
					<input type="checkbox" bind:checked={isMarkerOn} />

					Set Marker?
				</label>
			</div>
		</div>

		<div class="mt-5 flex justify-center gap-3">
			<button
				type="button"
				class="rounded bg-blue-500/20 px-4 py-2 text-blue-200 hover:bg-blue-500 hover:text-white disabled:opacity-40"
				disabled={invalidSleepValue}
				onclick={() =>
					onUpdate(
						entry,
						entryValue,
						entryDescription,
						isConsequenceActive,
						entryConsequenceDescr,
						isMarkerOn,
					)}
			>
				Update
			</button>

			<button
				type="button"
				class="rounded bg-white/10 px-4 py-2 text-white/60 hover:bg-white/20 hover:text-white"
				onclick={onCancel}
			>
				Cancel
			</button>

			{#if isNoneGoal}
				<button
					type="button"
					class="rounded bg-red-500/20 px-4 py-2 text-red-300 hover:bg-red-500 hover:text-white"
					onclick={() =>
						onNotDone(
							entry,
							entryDescription,
							true,
							entryConsequenceDescr,
							isMarkerOn,
						)}
				>
					No
				</button>

				<button
					type="button"
					class="rounded bg-emerald-500/30 px-4 py-2 text-emerald-100 hover:bg-emerald-500 hover:text-white disabled:opacity-40"
					onclick={() =>
						onDone(
							entry,
							0,
							entryDescription,
							isConsequenceActive,
							entryConsequenceDescr,
							isMarkerOn,
						)}
				>
					Yes
				</button>
			{:else}
				<button
					type="button"
					class="rounded bg-red-500/20 px-4 py-2 text-red-300 hover:bg-red-500 hover:text-white"
					onclick={() =>
						onNotDone(
							entry,
							entryDescription,
							true,
							entryConsequenceDescr,
							isMarkerOn,
						)}
				>
					Not Done
				</button>

				<button
					type="button"
					class="rounded bg-emerald-500/30 px-4 py-2 text-emerald-100 hover:bg-emerald-500 hover:text-white disabled:opacity-40"
					disabled={invalidSleepValue}
					onclick={() =>
						onDone(
							entry,
							Number(entryValue),
							entryDescription,
							isConsequenceActive,
							entryConsequenceDescr,
							isMarkerOn,
						)}
				>
					Done
				</button>
			{/if}
		</div>
	</div>
</div>
