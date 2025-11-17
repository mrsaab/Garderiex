<script lang="ts">
	import { onMount } from 'svelte';
	import { page } from '$app/stores';
	import { trpc } from '$lib/trpc/client';
	import { goto } from '$app/navigation';

	let child: any = null;
	let loading = true;
	let error = '';

	const childId = parseInt($page.params.id);

	onMount(async () => {
		try {
			child = await trpc.children.get.query({ id: childId });
		} catch (e) {
			error = e instanceof Error ? e.message : 'Failed to load child';
		} finally {
			loading = false;
		}
	});

	async function handleDelete() {
		if (!confirm('Are you sure you want to delete this child?')) return;
		try {
			await trpc.children.delete.mutate({ id: childId });
			goto('/children');
		} catch (e) {
			error = e instanceof Error ? e.message : 'Failed to delete child';
		}
	}
</script>

<div class="p-8">
	{#if loading}
		<div class="text-center py-12">Loading...</div>
	{:else if error}
		<div class="p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">{error}</div>
	{:else if child}
		<div class="max-w-4xl">
			<div class="flex justify-between items-center mb-8">
				<h1 class="text-3xl font-bold text-gray-900">
					{child.firstName} {child.middleName || ''} {child.lastName}
				</h1>
				<div class="flex space-x-2">
					<a
						href="/children/{child.id}/edit"
						class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
					>
						Edit
					</a>
					<button
						on:click={handleDelete}
						class="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
					>
						Delete
					</button>
				</div>
			</div>

			<div class="grid grid-cols-1 md:grid-cols-2 gap-6">
				<div class="bg-white rounded-lg shadow p-6">
					<h2 class="text-xl font-semibold text-gray-900 mb-4">Basic Information</h2>
					<dl class="space-y-2">
						<div>
							<dt class="text-sm text-gray-500">Full Name</dt>
							<dd class="text-gray-900">
								{child.firstName} {child.middleName || ''} {child.lastName}
							</dd>
						</div>
						<div>
							<dt class="text-sm text-gray-500">Date of Birth</dt>
							<dd class="text-gray-900">
								{new Date(child.dateOfBirth).toLocaleDateString()}
							</dd>
						</div>
						<div>
							<dt class="text-sm text-gray-500">Gender</dt>
							<dd class="text-gray-900">{child.gender}</dd>
						</div>
						<div>
							<dt class="text-sm text-gray-500">Branch</dt>
							<dd class="text-gray-900">{child.branch?.name || 'N/A'}</dd>
						</div>
						<div>
							<dt class="text-sm text-gray-500">Class</dt>
							<dd class="text-gray-900">{child.class?.name || 'No class assigned'}</dd>
						</div>
					</dl>
				</div>

				<div class="bg-white rounded-lg shadow p-6">
					<h2 class="text-xl font-semibold text-gray-900 mb-4">Parent Information</h2>
					{#if child.parent}
						<dl class="space-y-2">
							<div>
								<dt class="text-sm text-gray-500">Name</dt>
								<dd class="text-gray-900">
									{child.parent.firstName} {child.parent.lastName}
								</dd>
							</div>
							<div>
								<dt class="text-sm text-gray-500">Email</dt>
								<dd class="text-gray-900">{child.parent.email || 'N/A'}</dd>
							</div>
							<div>
								<dt class="text-sm text-gray-500">Phone</dt>
								<dd class="text-gray-900">{child.parent.phone || 'N/A'}</dd>
							</div>
						</dl>
					{:else}
						<p class="text-gray-500">No parent information available</p>
					{/if}
				</div>
			</div>

			<div class="mt-6 bg-white rounded-lg shadow p-6">
				<h2 class="text-xl font-semibold text-gray-900 mb-4">Recent Attendance</h2>
				{#if child.attendance && child.attendance.length > 0}
					<div class="overflow-x-auto">
						<table class="min-w-full">
							<thead class="bg-gray-50">
								<tr>
									<th class="px-4 py-2 text-left text-sm font-medium text-gray-700">Date</th>
									<th class="px-4 py-2 text-left text-sm font-medium text-gray-700">Check In</th>
									<th class="px-4 py-2 text-left text-sm font-medium text-gray-700">Check Out</th>
								</tr>
							</thead>
							<tbody>
								{#each child.attendance as record}
									<tr class="border-t">
										<td class="px-4 py-2 text-sm text-gray-900">
											{new Date(record.date).toLocaleDateString()}
										</td>
										<td class="px-4 py-2 text-sm text-gray-900">
											{record.checkIn ? new Date(record.checkIn).toLocaleTimeString() : 'N/A'}
										</td>
										<td class="px-4 py-2 text-sm text-gray-900">
											{record.checkOut ? new Date(record.checkOut).toLocaleTimeString() : 'N/A'}
										</td>
									</tr>
								{/each}
							</tbody>
						</table>
					</div>
				{:else}
					<p class="text-gray-500">No attendance records</p>
				{/if}
			</div>
		</div>
	{/if}
</div>


