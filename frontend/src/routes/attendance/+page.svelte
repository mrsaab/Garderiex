<script lang="ts">
	import { onMount } from 'svelte';
	import { trpc } from '$lib/trpc/client';

	interface AttendanceRecord {
		id: number;
		childId: number;
		checkIn: string | null;
		checkOut: string | null;
		status: string;
		child: {
			id: number;
			firstName: string;
			lastName: string;
			class: { name: string } | null;
		};
	}

	let attendance: AttendanceRecord[] = [];
	let loading = true;
	let selectedDate = new Date().toISOString().split('T')[0];

	onMount(async () => {
		await loadAttendance();
	});

	async function loadAttendance(): Promise<void> {
		loading = true;
		try {
			const date = new Date(selectedDate);
			const result = await trpc.attendance.list.query({
				startDate: date.toISOString(),
				endDate: date.toISOString(),
			});
			attendance = result as AttendanceRecord[];
		} catch (e) {
			console.error('Failed to load attendance:', e);
		} finally {
			loading = false;
		}
	}

	async function checkIn(childId: number): Promise<void> {
		try {
			await trpc.attendance.checkIn.mutate({
				childId,
				date: selectedDate,
			});
			await loadAttendance();
		} catch (e) {
			console.error('Failed to check in:', e);
			alert('Failed to check in');
		}
	}

	async function checkOut(childId: number): Promise<void> {
		try {
			await trpc.attendance.checkOut.mutate({
				childId,
				date: selectedDate,
			});
			await loadAttendance();
		} catch (e) {
			console.error('Failed to check out:', e);
			alert('Failed to check out');
		}
	}
</script>

<div class="p-8">
	<div class="flex justify-between items-center mb-6">
		<h1 class="text-3xl font-bold text-gray-900">Attendance</h1>
		<div>
			<input
				type="date"
				bind:value={selectedDate}
				on:change={loadAttendance}
				class="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
			/>
		</div>
	</div>

	{#if loading}
		<div class="text-center py-12">Loading...</div>
	{:else}
		<div class="bg-white rounded-lg shadow overflow-hidden">
			<table class="min-w-full divide-y divide-gray-200">
				<thead class="bg-gray-50">
					<tr>
						<th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Child</th>
						<th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Class</th>
						<th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Check In</th>
						<th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Check Out</th>
						<th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
						<th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
					</tr>
				</thead>
				<tbody class="bg-white divide-y divide-gray-200">
					{#each attendance as record}
						<tr class="hover:bg-gray-50">
							<td class="px-6 py-4 whitespace-nowrap">
								<div class="text-sm font-medium text-gray-900">
									{record.child.firstName} {record.child.lastName}
								</div>
							</td>
							<td class="px-6 py-4 whitespace-nowrap">
								<div class="text-sm text-gray-500">{record.child.class?.name || '-'}</div>
							</td>
							<td class="px-6 py-4 whitespace-nowrap">
								<div class="text-sm text-gray-500">
									{record.checkIn ? new Date(record.checkIn).toLocaleTimeString() : '-'}
								</div>
							</td>
							<td class="px-6 py-4 whitespace-nowrap">
								<div class="text-sm text-gray-500">
									{record.checkOut ? new Date(record.checkOut).toLocaleTimeString() : '-'}
								</div>
							</td>
							<td class="px-6 py-4 whitespace-nowrap">
								<span class="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
									{record.status}
								</span>
							</td>
							<td class="px-6 py-4 whitespace-nowrap text-sm font-medium">
								{#if !record.checkIn}
									<button
										on:click={() => checkIn(record.childId)}
										class="text-green-600 hover:text-green-900 mr-4"
									>
										Check In
									</button>
								{:else if !record.checkOut}
									<button
										on:click={() => checkOut(record.childId)}
										class="text-red-600 hover:text-red-900"
									>
										Check Out
									</button>
								{/if}
							</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	{/if}
</div>

