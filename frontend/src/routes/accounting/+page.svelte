<script lang="ts">
	import { onMount } from 'svelte';
	import { trpc } from '$lib/trpc/client';

	interface Payment {
		id: number;
		amount: number | string;
		dueDate: string;
		paidDate: string | null;
		status: string;
		paymentMethod: string | null;
	}

	let payments: Payment[] = [];
	let loading = true;
	let filterStatus: 'PENDING' | 'PAID' | 'OVERDUE' | 'CANCELLED' | '' = '';

	onMount(async () => {
		await loadPayments();
	});

	async function loadPayments(): Promise<void> {
		loading = true;
		try {
			const result = await trpc.accounting.list.query({
				status: filterStatus ? (filterStatus as 'PENDING' | 'PAID' | 'OVERDUE' | 'CANCELLED') : undefined,
			});
			payments = result as Payment[];
		} catch (e) {
			console.error('Failed to load payments:', e);
		} finally {
			loading = false;
		}
	}

	function getStatusColor(status: string): string {
		switch (status) {
			case 'PAID':
				return 'bg-green-100 text-green-800';
			case 'OVERDUE':
				return 'bg-red-100 text-red-800';
			case 'PENDING':
				return 'bg-yellow-100 text-yellow-800';
			default:
				return 'bg-gray-100 text-gray-800';
		}
	}
</script>

<div class="p-8">
	<div class="flex justify-between items-center mb-6">
		<h1 class="text-3xl font-bold text-gray-900">Accounting</h1>
		<a href="/accounting/new" class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
			New Payment
		</a>
	</div>

	<div class="mb-4">
		<select
			bind:value={filterStatus}
			on:change={loadPayments}
			class="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
		>
			<option value="">All Statuses</option>
			<option value="PENDING">Pending</option>
			<option value="PAID">Paid</option>
			<option value="OVERDUE">Overdue</option>
			<option value="CANCELLED">Cancelled</option>
		</select>
	</div>

	{#if loading}
		<div class="text-center py-12">Loading...</div>
	{:else if payments.length === 0}
		<div class="text-center py-12 text-gray-500">No payments found</div>
	{:else}
		<div class="bg-white rounded-lg shadow overflow-hidden">
			<table class="min-w-full divide-y divide-gray-200">
				<thead class="bg-gray-50">
					<tr>
						<th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Amount</th>
						<th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Due Date</th>
						<th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Paid Date</th>
						<th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
						<th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Payment Method</th>
						<th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
					</tr>
				</thead>
				<tbody class="bg-white divide-y divide-gray-200">
					{#each payments as payment}
						<tr class="hover:bg-gray-50">
							<td class="px-6 py-4 whitespace-nowrap">
								<div class="text-sm font-medium text-gray-900">
									${typeof payment.amount === 'string' ? Number(payment.amount).toFixed(2) : payment.amount.toFixed(2)}
								</div>
							</td>
							<td class="px-6 py-4 whitespace-nowrap">
								<div class="text-sm text-gray-500">
									{new Date(payment.dueDate).toLocaleDateString()}
								</div>
							</td>
							<td class="px-6 py-4 whitespace-nowrap">
								<div class="text-sm text-gray-500">
									{payment.paidDate ? new Date(payment.paidDate).toLocaleDateString() : '-'}
								</div>
							</td>
							<td class="px-6 py-4 whitespace-nowrap">
								<span class="px-2 inline-flex text-xs leading-5 font-semibold rounded-full {getStatusColor(payment.status)}">
									{payment.status}
								</span>
							</td>
							<td class="px-6 py-4 whitespace-nowrap">
								<div class="text-sm text-gray-500">{payment.paymentMethod || '-'}</div>
							</td>
							<td class="px-6 py-4 whitespace-nowrap text-sm font-medium">
								<a href="/accounting/{payment.id}" class="text-blue-600 hover:text-blue-900">View</a>
							</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	{/if}
</div>

