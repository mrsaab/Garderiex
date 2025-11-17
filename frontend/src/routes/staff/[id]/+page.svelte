<script lang="ts">
	import { onMount } from 'svelte';
	import { page } from '$app/stores';
	import { trpc } from '$lib/trpc/client';
	import { goto } from '$app/navigation';

	let staff: any = null;
	let loading = true;
	let error = '';

	const staffId = parseInt($page.params.id);

	onMount(async () => {
		try {
			// Note: This assumes a staff.get endpoint exists
			// If not, you may need to fetch from the list and filter
			const result = await trpc.staff.list.query({ page: 1, limit: 100 });
			staff = result.staff.find((s: any) => s.id === staffId);
			if (!staff) {
				error = 'Staff member not found';
			}
		} catch (e) {
			error = e instanceof Error ? e.message : 'Failed to load staff member';
		} finally {
			loading = false;
		}
	});
</script>

<div class="p-8">
	{#if loading}
		<div class="text-center py-12">Loading...</div>
	{:else if error}
		<div class="p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">{error}</div>
	{:else if staff}
		<div class="max-w-4xl">
			<div class="flex justify-between items-center mb-8">
				<h1 class="text-3xl font-bold text-gray-900">
					{staff.user?.firstName || ''} {staff.user?.lastName || ''}
				</h1>
				<div class="flex space-x-2">
					<a
						href="/staff/{staff.id}/edit"
						class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
					>
						Edit
					</a>
				</div>
			</div>

			<div class="grid grid-cols-1 md:grid-cols-2 gap-6">
				<div class="bg-white rounded-lg shadow p-6">
					<h2 class="text-xl font-semibold text-gray-900 mb-4">Basic Information</h2>
					<dl class="space-y-2">
						<div>
							<dt class="text-sm text-gray-500">Full Name</dt>
							<dd class="text-gray-900">
								{staff.user?.firstName || ''} {staff.user?.lastName || ''}
							</dd>
						</div>
						<div>
							<dt class="text-sm text-gray-500">Email</dt>
							<dd class="text-gray-900">{staff.user?.email || 'N/A'}</dd>
						</div>
						<div>
							<dt class="text-sm text-gray-500">Phone</dt>
							<dd class="text-gray-900">{staff.user?.phone || 'N/A'}</dd>
						</div>
						<div>
							<dt class="text-sm text-gray-500">Role</dt>
							<dd class="text-gray-900">{staff.user?.role || 'N/A'}</dd>
						</div>
					</dl>
				</div>

				<div class="bg-white rounded-lg shadow p-6">
					<h2 class="text-xl font-semibold text-gray-900 mb-4">Classes</h2>
					{#if staff.classes && staff.classes.length > 0}
						<ul class="space-y-2">
							{#each staff.classes as classItem}
								<li class="text-gray-900">{classItem.name}</li>
							{/each}
						</ul>
					{:else}
						<p class="text-gray-500">No classes assigned</p>
					{/if}
				</div>
			</div>
		</div>
	{/if}
</div>


