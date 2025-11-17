<script lang="ts">
	import { onMount } from 'svelte';
	import { trpc } from '$lib/trpc/client';

	let classes: any[] = [];
	let branches: any[] = [];
	let selectedBranchId: number | undefined = undefined;
	let loading = true;

	async function loadData() {
		loading = true;
		try {
			const [classesResult, branchesResult] = await Promise.all([
				trpc.classes.list.query({ branchId: selectedBranchId }),
				trpc.branches.list.query(),
			]);
			classes = classesResult;
			branches = branchesResult;
		} catch (e) {
			console.error('Failed to load data:', e);
		} finally {
			loading = false;
		}
	}

	onMount(() => {
		loadData();
	});
</script>

<div class="p-8">
	<div class="flex justify-between items-center mb-6">
		<h1 class="text-3xl font-bold text-gray-900">Classes</h1>
		<a href="/classes/new" class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
			Add Class
		</a>
	</div>

	<div class="mb-4">
		<label for="branchFilter" class="block text-sm font-medium text-gray-700 mb-2">
			Filter by Branch
		</label>
		<select
			id="branchFilter"
			bind:value={selectedBranchId}
			on:change={loadData}
			class="w-full max-w-md px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
		>
			<option value={undefined}>All Branches</option>
			{#each branches as branch}
				<option value={branch.id}>{branch.name}</option>
			{/each}
		</select>
	</div>

	{#if loading}
		<div class="text-center py-12">Loading...</div>
	{:else if classes.length === 0}
		<div class="text-center py-12 text-gray-500">No classes found</div>
	{:else}
		<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
			{#each classes as classItem}
				<div class="bg-white rounded-lg shadow p-6">
					<h3 class="text-xl font-semibold text-gray-900 mb-2">{classItem.name}</h3>
					<p class="text-sm text-gray-600 mb-2">Branch: {classItem.branch.name}</p>
					{#if classItem.ageMin || classItem.ageMax}
						<p class="text-sm text-gray-600 mb-2">
							Age: {classItem.ageMin || '?'} - {classItem.ageMax || '?'} years
						</p>
					{/if}
					<p class="text-sm text-gray-600 mb-4">
						Capacity: {classItem._count.children} / {classItem.capacity}
					</p>
					<div class="flex space-x-2 text-sm text-gray-500">
						<span>{classItem._count.children} children</span>
						<span>•</span>
						<span>{classItem._count.staff} staff</span>
					</div>
					<div class="mt-4">
						<a
							href="/classes/{classItem.id}"
							class="text-blue-600 hover:text-blue-700 text-sm font-medium"
						>
							View Details →
						</a>
					</div>
				</div>
			{/each}
		</div>
	{/if}
</div>


