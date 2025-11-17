<script lang="ts">
	import { onMount } from 'svelte';
	import { trpc } from '$lib/trpc/client';

	interface DailyReport {
		id: number;
		date: string;
		notes: string | null;
		napTime: number | null;
		mood: string | null;
		isDraft: boolean;
		child: {
			id: number;
			firstName: string;
			lastName: string;
		};
	}

	let reports: DailyReport[] = [];
	let loading = true;
	let startDate = new Date().toISOString().split('T')[0];
	let endDate = new Date().toISOString().split('T')[0];

	onMount(async () => {
		await loadReports();
	});

	async function loadReports(): Promise<void> {
		loading = true;
		try {
			const result = await trpc.reports.list.query({
				startDate,
				endDate,
			});
			reports = result as DailyReport[];
		} catch (e) {
			console.error('Failed to load reports:', e);
		} finally {
			loading = false;
		}
	}
</script>

<div class="p-8">
	<div class="flex justify-between items-center mb-6">
		<h1 class="text-3xl font-bold text-gray-900">Daily Reports</h1>
		<a href="/reports/new" class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
			New Report
		</a>
	</div>

	<div class="mb-4 flex gap-4">
		<div>
			<label class="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
			<input
				type="date"
				bind:value={startDate}
				on:change={loadReports}
				class="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
			/>
		</div>
		<div>
			<label class="block text-sm font-medium text-gray-700 mb-1">End Date</label>
			<input
				type="date"
				bind:value={endDate}
				on:change={loadReports}
				class="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
			/>
		</div>
	</div>

	{#if loading}
		<div class="text-center py-12">Loading...</div>
	{:else if reports.length === 0}
		<div class="text-center py-12 text-gray-500">No reports found</div>
	{:else}
		<div class="space-y-4">
			{#each reports as report}
				<div class="bg-white rounded-lg shadow p-6">
					<div class="flex justify-between items-start mb-4">
						<div>
							<h3 class="text-lg font-semibold text-gray-900">
								{report.child.firstName} {report.child.lastName}
							</h3>
							<p class="text-sm text-gray-500">
								{new Date(report.date).toLocaleDateString()}
							</p>
						</div>
						{#if report.isDraft}
							<span class="px-2 py-1 text-xs font-semibold rounded-full bg-yellow-100 text-yellow-800">
								Draft
							</span>
						{/if}
					</div>
					{#if report.notes}
						<p class="text-gray-700 mb-2">{report.notes}</p>
					{/if}
					<div class="flex gap-4 text-sm text-gray-600">
						{#if report.napTime}
							<span>Nap: {report.napTime} min</span>
						{/if}
						{#if report.mood}
							<span>Mood: {report.mood}</span>
						{/if}
					</div>
					<div class="mt-4">
						<a href="/reports/{report.id}" class="text-blue-600 hover:text-blue-900">
							View Details →
						</a>
					</div>
				</div>
			{/each}
		</div>
	{/if}
</div>

