<script lang="ts">
	import { trpc } from '$lib/trpc/client';
	import { goto } from '$app/navigation';

	let firstName = '';
	let middleName = '';
	let lastName = '';
	let dateOfBirth = '';
	let gender: 'MALE' | 'FEMALE' | 'OTHER' = 'MALE';
	let branchId = 0;
	let classId: number | undefined = undefined;
	let loading = false;
	let error = '';
	let branches: Array<{ id: number; name: string }> = [];
	let classes: Array<{ id: number; name: string }> = [];

	async function loadBranches() {
		try {
			const result = await trpc.branches.list.query();
			branches = result;
			if (branches.length > 0) {
				branchId = branches[0].id;
				await loadClasses();
			}
		} catch (e) {
			console.error('Failed to load branches:', e);
		}
	}

	async function loadClasses() {
		if (!branchId) return;
		try {
			const result = await trpc.classes.list.query({ branchId });
			classes = result;
		} catch (e) {
			console.error('Failed to load classes:', e);
		}
	}

	async function handleSubmit() {
		if (!firstName || !lastName || !dateOfBirth || !branchId) {
			error = 'Please fill in all required fields';
			return;
		}

		loading = true;
		error = '';

		try {
			await trpc.children.create.mutate({
				firstName,
				middleName: middleName || undefined,
				lastName,
				dateOfBirth,
				gender,
				branchId,
				classId,
			});
			goto('/children');
		} catch (e) {
			error = e instanceof Error ? e.message : 'Failed to create child';
		} finally {
			loading = false;
		}
	}

	loadBranches();
</script>

<div class="p-8">
	<div class="max-w-2xl">
		<h1 class="text-3xl font-bold text-gray-900 mb-8">Add New Child</h1>

		{#if error}
			<div class="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
				{error}
			</div>
		{/if}

		<form on:submit|preventDefault={handleSubmit} class="bg-white rounded-lg shadow p-6 space-y-6">
			<div class="grid grid-cols-2 gap-4">
				<div>
					<label for="firstName" class="block text-sm font-medium text-gray-700 mb-1">
						First Name *
					</label>
					<input
						id="firstName"
						type="text"
						bind:value={firstName}
						required
						class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
					/>
				</div>
				<div>
					<label for="middleName" class="block text-sm font-medium text-gray-700 mb-1">
						Middle Name
					</label>
					<input
						id="middleName"
						type="text"
						bind:value={middleName}
						class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
					/>
				</div>
			</div>

			<div>
				<label for="lastName" class="block text-sm font-medium text-gray-700 mb-1">
					Last Name *
				</label>
				<input
					id="lastName"
					type="text"
					bind:value={lastName}
					required
					class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
				/>
			</div>

			<div class="grid grid-cols-2 gap-4">
				<div>
					<label for="dateOfBirth" class="block text-sm font-medium text-gray-700 mb-1">
						Date of Birth *
					</label>
					<input
						id="dateOfBirth"
						type="date"
						bind:value={dateOfBirth}
						required
						class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
					/>
				</div>
				<div>
					<label for="gender" class="block text-sm font-medium text-gray-700 mb-1">
						Gender *
					</label>
					<select
						id="gender"
						bind:value={gender}
						class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
					>
						<option value="MALE">Male</option>
						<option value="FEMALE">Female</option>
						<option value="OTHER">Other</option>
					</select>
				</div>
			</div>

			<div>
				<label for="branchId" class="block text-sm font-medium text-gray-700 mb-1">
					Branch *
				</label>
				<select
					id="branchId"
					bind:value={branchId}
					on:change={loadClasses}
					required
					class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
				>
					{#each branches as branch}
						<option value={branch.id}>{branch.name}</option>
					{/each}
				</select>
			</div>

			<div>
				<label for="classId" class="block text-sm font-medium text-gray-700 mb-1">
					Class
				</label>
				<select
					id="classId"
					bind:value={classId}
					class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
				>
					<option value={undefined}>No class</option>
					{#each classes as classItem}
						<option value={classItem.id}>{classItem.name}</option>
					{/each}
				</select>
			</div>

			<div class="flex space-x-4">
				<button
					type="submit"
					disabled={loading}
					class="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
				>
					{loading ? 'Creating...' : 'Create Child'}
				</button>
				<a
					href="/children"
					class="px-6 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300"
				>
					Cancel
				</a>
			</div>
		</form>
	</div>
</div>


