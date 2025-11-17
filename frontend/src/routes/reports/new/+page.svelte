<script lang="ts">
	import { onMount } from 'svelte';
	import { trpc } from '$lib/trpc/client';
	import { goto } from '$app/navigation';

	let childId = 0;
	let date = new Date().toISOString().split('T')[0];
	let meals = '';
	let activities = '';
	let napTime: number | undefined = undefined;
	let mood = '';
	let notes = '';
	let loading = false;
	let error = '';
	let children: Array<{ id: number; firstName: string; lastName: string }> = [];

	async function loadChildren() {
		try {
			const result = await trpc.children.list.query({ page: 1, limit: 100 });
			children = result.children.map((c: any) => ({
				id: c.id,
				firstName: c.firstName,
				lastName: c.lastName,
			}));
			if (children.length > 0) {
				childId = children[0].id;
			}
		} catch (e) {
			console.error('Failed to load children:', e);
		}
	}

	async function handleSubmit() {
		if (!childId || !date) {
			error = 'Please select a child and date';
			return;
		}

		loading = true;
		error = '';

		try {
			await trpc.reports.create.mutate({
				childId,
				date,
				meals: meals || undefined,
				activities: activities || undefined,
				napTime,
				mood: mood || undefined,
				notes: notes || undefined,
			});
			goto('/reports');
		} catch (e) {
			error = e instanceof Error ? e.message : 'Failed to create report';
		} finally {
			loading = false;
		}
	}

	onMount(() => {
		loadChildren();
	});
</script>

<div class="p-8">
	<div class="max-w-2xl">
		<h1 class="text-3xl font-bold text-gray-900 mb-8">Create Daily Report</h1>

		{#if error}
			<div class="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
				{error}
			</div>
		{/if}

		<form on:submit|preventDefault={handleSubmit} class="bg-white rounded-lg shadow p-6 space-y-6">
			<div class="grid grid-cols-2 gap-4">
				<div>
					<label for="childId" class="block text-sm font-medium text-gray-700 mb-1">
						Child *
					</label>
					<select
						id="childId"
						bind:value={childId}
						required
						class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
					>
						{#each children as child}
							<option value={child.id}>
								{child.firstName} {child.lastName}
							</option>
						{/each}
					</select>
				</div>
				<div>
					<label for="date" class="block text-sm font-medium text-gray-700 mb-1">
						Date *
					</label>
					<input
						id="date"
						type="date"
						bind:value={date}
						required
						class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
					/>
				</div>
			</div>

			<div>
				<label for="meals" class="block text-sm font-medium text-gray-700 mb-1">
					Meals
				</label>
				<textarea
					id="meals"
					bind:value={meals}
					rows="3"
					class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
				></textarea>
			</div>

			<div>
				<label for="activities" class="block text-sm font-medium text-gray-700 mb-1">
					Activities
				</label>
				<textarea
					id="activities"
					bind:value={activities}
					rows="3"
					class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
				></textarea>
			</div>

			<div class="grid grid-cols-2 gap-4">
				<div>
					<label for="napTime" class="block text-sm font-medium text-gray-700 mb-1">
						Nap Time (minutes)
					</label>
					<input
						id="napTime"
						type="number"
						bind:value={napTime}
						class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
					/>
				</div>
				<div>
					<label for="mood" class="block text-sm font-medium text-gray-700 mb-1">
						Mood
					</label>
					<input
						id="mood"
						type="text"
						bind:value={mood}
						placeholder="Happy, Tired, etc."
						class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
					/>
				</div>
			</div>

			<div>
				<label for="notes" class="block text-sm font-medium text-gray-700 mb-1">
					Notes
				</label>
				<textarea
					id="notes"
					bind:value={notes}
					rows="4"
					class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
				></textarea>
			</div>

			<div class="flex space-x-4">
				<button
					type="submit"
					disabled={loading}
					class="px-6 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 disabled:opacity-50"
				>
					{loading ? 'Creating...' : 'Create Report'}
				</button>
				<a
					href="/reports"
					class="px-6 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300"
				>
					Cancel
				</a>
			</div>
		</form>
	</div>
</div>


