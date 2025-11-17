<script lang="ts">
	import { onMount } from 'svelte';
	import { trpc } from '$lib/trpc/client';

	interface CalendarEvent {
		id: number;
		title: string;
		startDate: string;
		endDate: string | null;
		eventType: string;
	}

	let events: CalendarEvent[] = [];
	let loading = true;
	let currentMonth = new Date();
	let selectedDate = new Date();

	onMount(async () => {
		await loadEvents();
	});

	function getMonthStart(): Date {
		return new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 1);
	}

	function getMonthEnd(): Date {
		return new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 0);
	}

	async function loadEvents(): Promise<void> {
		loading = true;
		try {
			const start = getMonthStart();
			const end = getMonthEnd();
			const result = await trpc.calendar.list.query({
				startDate: start.toISOString(),
				endDate: end.toISOString(),
			});
			events = result as CalendarEvent[];
		} catch (e) {
			console.error('Failed to load events:', e);
		} finally {
			loading = false;
		}
	}

	function changeMonth(delta: number): void {
		currentMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth() + delta, 1);
		loadEvents();
	}

	function getDaysInMonth(): number {
		return new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 0).getDate();
	}

	function getFirstDayOfMonth(): number {
		return new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 1).getDay();
	}

	function getEventsForDate(date: number): CalendarEvent[] {
		const checkDate = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), date);
		return events.filter((e: CalendarEvent) => {
			const eventDate = new Date(e.startDate);
			return eventDate.toDateString() === checkDate.toDateString();
		});
	}
</script>

<div class="p-8">
	<div class="flex justify-between items-center mb-6">
		<h1 class="text-3xl font-bold text-gray-900">Calendar</h1>
		<a href="/calendar/new" class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
			New Event
		</a>
	</div>

	<div class="bg-white rounded-lg shadow p-6">
		<div class="flex justify-between items-center mb-4">
			<button
				on:click={() => changeMonth(-1)}
				class="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg"
			>
				← Previous
			</button>
			<h2 class="text-xl font-semibold">
				{currentMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
			</h2>
			<button
				on:click={() => changeMonth(1)}
				class="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg"
			>
				Next →
			</button>
		</div>

		<div class="grid grid-cols-7 gap-2">
			{#each ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as day}
				<div class="text-center font-semibold text-gray-700 py-2">{day}</div>
			{/each}

			{#each Array(getFirstDayOfMonth()) as _}
				<div></div>
			{/each}

			{#each Array(getDaysInMonth()) as _, i}
				{@const date = i + 1}
				{@const dayEvents = getEventsForDate(date)}
				<div class="border border-gray-200 rounded-lg p-2 min-h-24 hover:bg-gray-50">
					<div class="text-sm font-medium text-gray-900 mb-1">{date}</div>
					<div class="space-y-1">
						{#each dayEvents.slice(0, 2) as event}
							<div class="text-xs px-2 py-1 bg-blue-100 text-blue-800 rounded truncate">
								{event.title}
							</div>
						{/each}
						{#if dayEvents.length > 2}
							<div class="text-xs text-gray-500">+{dayEvents.length - 2} more</div>
						{/if}
					</div>
				</div>
			{/each}
		</div>
	</div>
</div>

