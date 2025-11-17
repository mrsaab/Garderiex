<script lang="ts">
	import { onMount } from 'svelte';
	import { trpc } from '$lib/trpc/client';

	let loading = true;
	let error = '';
	let success = '';

	onMount(() => {
		loading = false;
	});
</script>

<div class="p-8">
	<h1 class="text-3xl font-bold text-gray-900 mb-8">Settings</h1>

	<div class="max-w-2xl space-y-6">
		<div class="bg-white rounded-lg shadow p-6">
			<h2 class="text-xl font-semibold text-gray-900 mb-4">Account Settings</h2>
			<p class="text-gray-600">Account settings and preferences will be available here.</p>
		</div>

		<div class="bg-white rounded-lg shadow p-6">
			<h2 class="text-xl font-semibold text-gray-900 mb-4">System Settings</h2>
			<p class="text-gray-600">System configuration and preferences will be available here.</p>
		</div>

		<div class="bg-white rounded-lg shadow p-6">
			<h2 class="text-xl font-semibold text-gray-900 mb-4">Notifications</h2>
			<p class="text-gray-600">Notification preferences will be available here.</p>
		</div>
	</div>
</div>


