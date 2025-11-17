<script lang="ts">
	import { onMount } from 'svelte';
	import { trpc } from '$lib/trpc/client';

	interface Child {
		id: number;
		firstName: string;
		middleName: string | null;
		lastName: string;
		photoUrl: string | null;
		class: { name: string } | null;
	}

	let children: Child[] = [];
	let loading = true;
	let search = '';

	onMount(async () => {
		await loadChildren();
	});

	async function loadChildren(): Promise<void> {
		loading = true;
		try {
			const result = await trpc.children.list.query({
				page: 1,
				limit: 50,
				search: search || undefined,
			});
			children = result.children as Child[];
		} catch (e) {
			console.error('Failed to load children:', e);
		} finally {
			loading = false;
		}
	}
</script>

<div class="p-8">
	<div class="flex justify-between items-center mb-6">
		<h1 class="text-3xl font-bold text-gray-900">Children</h1>
		<a href="/children/new" class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
			Add Child
		</a>
	</div>

	<div class="mb-4">
		<input
			type="text"
			placeholder="Search children..."
			bind:value={search}
			on:input={loadChildren}
			class="w-full max-w-md px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
		/>
	</div>

	{#if loading}
		<div class="text-center py-12">Loading...</div>
	{:else if children.length === 0}
		<div class="text-center py-12 text-gray-500">No children found</div>
	{:else}
		<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
			{#each children as child}
				<div class="bg-white rounded-lg shadow p-6 hover:shadow-lg transition">
					<div class="flex items-center space-x-4">
						{#if child.photoUrl}
							<img src={child.photoUrl} alt={child.firstName} class="w-16 h-16 rounded-full object-cover" />
						{:else}
							<div class="w-16 h-16 rounded-full bg-gray-200 flex items-center justify-center">
								<span class="text-2xl">{child.firstName[0]}</span>
							</div>
						{/if}
						<div class="flex-1">
							<h3 class="text-lg font-semibold text-gray-900">
								{child.firstName} {child.middleName || ''} {child.lastName}
							</h3>
							<p class="text-sm text-gray-500">{child.class?.name || 'No class'}</p>
						</div>
					</div>
					<div class="mt-4 flex space-x-2">
						<a href="/children/{child.id}" class="flex-1 text-center px-4 py-2 bg-gray-100 rounded hover:bg-gray-200">
							View
						</a>
						<a href="/children/{child.id}/edit" class="flex-1 text-center px-4 py-2 bg-blue-100 text-blue-700 rounded hover:bg-blue-200">
							Edit
						</a>
					</div>
				</div>
			{/each}
		</div>
	{/if}
</div>

