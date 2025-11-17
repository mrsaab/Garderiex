<script lang="ts">
	import { onMount } from 'svelte';
	import { trpc } from '$lib/trpc/client';

	let branches: any[] = [];
	let loading = true;

	onMount(async () => {
		try {
			branches = await trpc.branches.list.query();
		} catch (e) {
			console.error('Failed to load branches:', e);
		} finally {
			loading = false;
		}
	});
</script>

<div class="p-8">
	<div class="flex justify-between items-center mb-6">
		<h1 class="text-3xl font-bold text-gray-900">Branches</h1>
		<a href="/branches/new" class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
			Add Branch
		</a>
	</div>

	{#if loading}
		<div class="text-center py-12">Loading...</div>
	{:else if branches.length === 0}
		<div class="text-center py-12 text-gray-500">No branches found</div>
	{:else}
		<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
			{#each branches as branch}
				<div class="bg-white rounded-lg shadow p-6">
					<h3 class="text-xl font-semibold text-gray-900 mb-2">{branch.name}</h3>
					{#if branch.address}
						<p class="text-sm text-gray-600 mb-1">{branch.address}</p>
					{/if}
					{#if branch.phone}
						<p class="text-sm text-gray-600 mb-1">Phone: {branch.phone}</p>
					{/if}
					{#if branch.email}
						<p class="text-sm text-gray-600 mb-4">Email: {branch.email}</p>
					{/if}
					<div class="flex space-x-2 text-sm text-gray-500">
						<span>{branch._count.children} children</span>
						<span>•</span>
						<span>{branch._count.classes} classes</span>
						<span>•</span>
						<span>{branch._count.users} users</span>
					</div>
					<div class="mt-4">
						<a
							href="/branches/{branch.id}"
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


