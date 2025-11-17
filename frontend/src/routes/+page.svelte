<script lang="ts">
	import { onMount } from 'svelte';
	import { trpc } from '$lib/trpc/client';

	interface Stats {
		children: number;
		staff: number;
		attendance: number;
		reports: number;
	}

	let stats: Stats = {
		children: 0,
		staff: 0,
		attendance: 0,
		reports: 0,
	};

	onMount(async (): Promise<void> => {
		try {
			const [children, staff] = await Promise.all([
				trpc.children.list.query({ page: 1, limit: 1 }),
				trpc.staff.list.query({ page: 1, limit: 1 }),
			]);

			stats = {
				children: children.pagination.total,
				staff: staff.pagination.total,
				attendance: 0,
				reports: 0,
			};
		} catch (e) {
			console.error('Failed to load stats:', e);
		}
	});
</script>

<div class="p-8">
	<h1 class="text-3xl font-bold text-gray-900 mb-8">Dashboard</h1>

	<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
		<div class="bg-white rounded-lg shadow p-6">
			<div class="text-sm text-gray-500 mb-1">Total Children</div>
			<div class="text-3xl font-bold text-gray-900">{stats.children}</div>
		</div>
		<div class="bg-white rounded-lg shadow p-6">
			<div class="text-sm text-gray-500 mb-1">Staff Members</div>
			<div class="text-3xl font-bold text-gray-900">{stats.staff}</div>
		</div>
		<div class="bg-white rounded-lg shadow p-6">
			<div class="text-sm text-gray-500 mb-1">Today's Attendance</div>
			<div class="text-3xl font-bold text-gray-900">{stats.attendance}</div>
		</div>
		<div class="bg-white rounded-lg shadow p-6">
			<div class="text-sm text-gray-500 mb-1">Daily Reports</div>
			<div class="text-3xl font-bold text-gray-900">{stats.reports}</div>
		</div>
	</div>

	<div class="bg-white rounded-lg shadow p-6">
		<h2 class="text-xl font-semibold text-gray-900 mb-4">Quick Actions</h2>
		<div class="grid grid-cols-2 md:grid-cols-4 gap-4">
			<a href="/children/new" class="px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-center">
				Add Child
			</a>
			<a href="/staff/new" class="px-4 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 text-center">
				Add Staff
			</a>
			<a href="/attendance" class="px-4 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 text-center">
				Take Attendance
			</a>
			<a href="/reports/new" class="px-4 py-3 bg-orange-600 text-white rounded-lg hover:bg-orange-700 text-center">
				New Report
			</a>
		</div>
	</div>
</div>

