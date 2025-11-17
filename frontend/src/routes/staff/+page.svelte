<script lang="ts">
	import { onMount } from 'svelte';
	import { trpc } from '$lib/trpc/client';

	interface StaffMember {
		id: number;
		position: string;
		user: {
			id: number;
			email: string;
			firstName: string | null;
			lastName: string | null;
			phone: string | null;
		};
	}

	let staff: StaffMember[] = [];
	let loading = true;
	let search = '';

	onMount(async () => {
		await loadStaff();
	});

	async function loadStaff(): Promise<void> {
		loading = true;
		try {
			const result = await trpc.staff.list.query({
				page: 1,
				limit: 50,
				search: search || undefined,
			});
			staff = result.staff as StaffMember[];
		} catch (e) {
			console.error('Failed to load staff:', e);
		} finally {
			loading = false;
		}
	}
</script>

<div class="p-8">
	<div class="flex justify-between items-center mb-6">
		<h1 class="text-3xl font-bold text-gray-900">Staff</h1>
		<a href="/staff/new" class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
			Add Staff
		</a>
	</div>

	<div class="mb-4">
		<input
			type="text"
			placeholder="Search staff..."
			bind:value={search}
			on:input={loadStaff}
			class="w-full max-w-md px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
		/>
	</div>

	{#if loading}
		<div class="text-center py-12">Loading...</div>
	{:else if staff.length === 0}
		<div class="text-center py-12 text-gray-500">No staff members found</div>
	{:else}
		<div class="bg-white rounded-lg shadow overflow-hidden">
			<table class="min-w-full divide-y divide-gray-200">
				<thead class="bg-gray-50">
					<tr>
						<th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
						<th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Position</th>
						<th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
						<th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Phone</th>
						<th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
					</tr>
				</thead>
				<tbody class="bg-white divide-y divide-gray-200">
					{#each staff as member}
						<tr class="hover:bg-gray-50">
							<td class="px-6 py-4 whitespace-nowrap">
								<div class="text-sm font-medium text-gray-900">
									{member.user.firstName} {member.user.lastName}
								</div>
							</td>
							<td class="px-6 py-4 whitespace-nowrap">
								<div class="text-sm text-gray-500">{member.position}</div>
							</td>
							<td class="px-6 py-4 whitespace-nowrap">
								<div class="text-sm text-gray-500">{member.user.email}</div>
							</td>
							<td class="px-6 py-4 whitespace-nowrap">
								<div class="text-sm text-gray-500">{member.user.phone || '-'}</div>
							</td>
							<td class="px-6 py-4 whitespace-nowrap text-sm font-medium">
								<a href="/staff/{member.id}" class="text-blue-600 hover:text-blue-900 mr-4">View</a>
								<a href="/staff/{member.id}/edit" class="text-indigo-600 hover:text-indigo-900">Edit</a>
							</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	{/if}
</div>

