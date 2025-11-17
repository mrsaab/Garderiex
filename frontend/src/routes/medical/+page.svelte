<script lang="ts">
	import { onMount } from 'svelte';
	import { trpc } from '$lib/trpc/client';

	interface MedicalRecord {
		id: number;
		recordType: string;
		date: string;
		description: string;
		doctor: string | null;
		child: {
			id: number;
			firstName: string;
			lastName: string;
		};
	}

	let records: MedicalRecord[] = [];
	let loading = true;

	onMount(async () => {
		await loadRecords();
	});

	async function loadRecords(): Promise<void> {
		loading = true;
		try {
			const result = await trpc.medical.list.query({});
			records = result as MedicalRecord[];
		} catch (e) {
			console.error('Failed to load medical records:', e);
		} finally {
			loading = false;
		}
	}
</script>

<div class="p-8">
	<div class="flex justify-between items-center mb-6">
		<h1 class="text-3xl font-bold text-gray-900">Medical Records</h1>
		<a href="/medical/new" class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
			New Record
		</a>
	</div>

	{#if loading}
		<div class="text-center py-12">Loading...</div>
	{:else if records.length === 0}
		<div class="text-center py-12 text-gray-500">No medical records found</div>
	{:else}
		<div class="bg-white rounded-lg shadow overflow-hidden">
			<table class="min-w-full divide-y divide-gray-200">
				<thead class="bg-gray-50">
					<tr>
						<th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Child</th>
						<th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Type</th>
						<th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
						<th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Description</th>
						<th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Doctor</th>
						<th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
					</tr>
				</thead>
				<tbody class="bg-white divide-y divide-gray-200">
					{#each records as record}
						<tr class="hover:bg-gray-50">
							<td class="px-6 py-4 whitespace-nowrap">
								<div class="text-sm font-medium text-gray-900">
									{record.child.firstName} {record.child.lastName}
								</div>
							</td>
							<td class="px-6 py-4 whitespace-nowrap">
								<span class="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-blue-100 text-blue-800">
									{record.recordType}
								</span>
							</td>
							<td class="px-6 py-4 whitespace-nowrap">
								<div class="text-sm text-gray-500">
									{new Date(record.date).toLocaleDateString()}
								</div>
							</td>
							<td class="px-6 py-4">
								<div class="text-sm text-gray-900 max-w-xs truncate">{record.description}</div>
							</td>
							<td class="px-6 py-4 whitespace-nowrap">
								<div class="text-sm text-gray-500">{record.doctor || '-'}</div>
							</td>
							<td class="px-6 py-4 whitespace-nowrap text-sm font-medium">
								<a href="/medical/{record.id}" class="text-blue-600 hover:text-blue-900">View</a>
							</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	{/if}
</div>

