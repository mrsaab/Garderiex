<script lang="ts">
	import { trpc } from '$lib/trpc/client';
	import { goto } from '$app/navigation';

	let usernameOrEmail = '';
	let password = '';
	let error = '';
	let loading = false;

	import { browser } from '$app/environment';

	async function handleLogin() {
		error = '';
		loading = true;

		try {
			console.log('Attempting login with:', { usernameOrEmail, password: '***' });
			const result = await trpc.auth.login.mutate({ usernameOrEmail, password });
			console.log('Login successful:', result);
			
			if (browser) {
				localStorage.setItem('accessToken', result.accessToken);
				localStorage.setItem('refreshToken', result.refreshToken);
				console.log('Tokens saved to localStorage');
			}
			
			console.log('Redirecting to /');
			// Force a page reload to refresh the layout's auth check
			window.location.href = '/';
		} catch (e) {
			console.error('Login error:', e);
			error = e instanceof Error ? e.message : 'Login failed';
			if (e && typeof e === 'object' && 'data' in e) {
				console.error('Error data:', e.data);
			}
		} finally {
			loading = false;
		}
	}
</script>

<div class="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
	<div class="max-w-md w-full space-y-8">
		<div>
			<h2 class="mt-6 text-center text-3xl font-extrabold text-gray-900">
				Sign in to Garderie
			</h2>
		</div>
		<form 
			class="mt-8 space-y-6" 
			on:submit|preventDefault={(e) => {
				console.log('Form submitted');
				handleLogin();
			}}
		>
			{#if error}
				<div class="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
					{error}
				</div>
			{/if}
			<div class="rounded-md shadow-sm -space-y-px">
				<div>
					<label for="usernameOrEmail" class="sr-only">Username or Email</label>
					<input
						id="usernameOrEmail"
						name="usernameOrEmail"
						type="text"
						required
						bind:value={usernameOrEmail}
						class="appearance-none rounded-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-t-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 focus:z-10 sm:text-sm"
						placeholder="Username or Email"
					/>
				</div>
				<div>
					<label for="password" class="sr-only">Password</label>
					<input
						id="password"
						name="password"
						type="password"
						required
						bind:value={password}
						class="appearance-none rounded-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-b-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 focus:z-10 sm:text-sm"
						placeholder="Password"
					/>
				</div>
			</div>

			<div>
				<button
					type="submit"
					disabled={loading}
					class="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
				>
					{loading ? 'Signing in...' : 'Sign in'}
				</button>
			</div>
		</form>
	</div>
</div>

