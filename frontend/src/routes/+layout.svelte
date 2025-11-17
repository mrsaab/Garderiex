<script lang="ts">
	import '../app.css';
	import { onMount } from 'svelte';
	import { page } from '$app/stores';
	import { trpc } from '$lib/trpc/client';
	import { browser } from '$app/environment';
	import LoginRedirect from '$lib/components/LoginRedirect.svelte';
	
	type User = {
		id: number;
		email: string;
		firstName: string | null;
		lastName: string | null;
		role: string;
	};

	let user: User | null = null;
	let loading = true;

	async function checkAuth() {
		if (!browser) {
			loading = false;
			return;
		}
		
		const token = localStorage.getItem('accessToken');
		if (token) {
			try {
				user = await trpc.auth.me.query() as User | null;
			} catch (e) {
				console.error('Auth error:', e);
				localStorage.removeItem('accessToken');
				localStorage.removeItem('refreshToken');
				user = null;
			}
		} else {
			user = null;
		}
		loading = false;
	}

	onMount(async () => {
		await checkAuth();
	});

	// Watch for storage changes (when login happens)
	if (browser) {
		window.addEventListener('storage', checkAuth);
	}
</script>

<div class="min-h-screen bg-gray-50">
	{#if loading}
		<div class="flex items-center justify-center min-h-screen">
			<div class="text-lg">Loading...</div>
		</div>
	{:else if $page.url.pathname.startsWith('/login') || $page.url.pathname.startsWith('/register')}
		<slot />
	{:else if !user}
		<LoginRedirect />
	{:else}
		<div class="flex h-screen">
			<!-- Sidebar -->
			<aside class="w-64 bg-white border-r border-gray-200">
				<div class="p-4">
					<h1 class="text-2xl font-bold text-gray-900">Garderie</h1>
				</div>
				<nav class="px-4 space-y-2">
					<a href="/" class="block px-4 py-2 rounded-lg hover:bg-gray-100" class:bg-gray-100={$page.url.pathname === '/'}>Dashboard</a>
					<a href="/children" class="block px-4 py-2 rounded-lg hover:bg-gray-100" class:bg-gray-100={$page.url.pathname.startsWith('/children')}>Children</a>
					<a href="/staff" class="block px-4 py-2 rounded-lg hover:bg-gray-100" class:bg-gray-100={$page.url.pathname.startsWith('/staff')}>Staff</a>
					<a href="/branches" class="block px-4 py-2 rounded-lg hover:bg-gray-100" class:bg-gray-100={$page.url.pathname.startsWith('/branches')}>Branches</a>
					<a href="/classes" class="block px-4 py-2 rounded-lg hover:bg-gray-100" class:bg-gray-100={$page.url.pathname.startsWith('/classes')}>Classes</a>
					<a href="/attendance" class="block px-4 py-2 rounded-lg hover:bg-gray-100" class:bg-gray-100={$page.url.pathname.startsWith('/attendance')}>Attendance</a>
					<a href="/reports" class="block px-4 py-2 rounded-lg hover:bg-gray-100" class:bg-gray-100={$page.url.pathname.startsWith('/reports')}>Daily Reports</a>
					<a href="/calendar" class="block px-4 py-2 rounded-lg hover:bg-gray-100" class:bg-gray-100={$page.url.pathname.startsWith('/calendar')}>Calendar</a>
					<a href="/messages" class="block px-4 py-2 rounded-lg hover:bg-gray-100" class:bg-gray-100={$page.url.pathname.startsWith('/messages')}>Messages</a>
					<a href="/medical" class="block px-4 py-2 rounded-lg hover:bg-gray-100" class:bg-gray-100={$page.url.pathname.startsWith('/medical')}>Medical</a>
					<a href="/accounting" class="block px-4 py-2 rounded-lg hover:bg-gray-100" class:bg-gray-100={$page.url.pathname.startsWith('/accounting')}>Accounting</a>
					<a href="/settings" class="block px-4 py-2 rounded-lg hover:bg-gray-100" class:bg-gray-100={$page.url.pathname.startsWith('/settings')}>Settings</a>
				</nav>
			</aside>
			
			<!-- Main Content -->
			<main class="flex-1 overflow-auto">
				<slot />
			</main>
		</div>
	{/if}
</div>

