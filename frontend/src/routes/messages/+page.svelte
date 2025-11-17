<script lang="ts">
	import { onMount } from 'svelte';
	import { trpc } from '$lib/trpc/client';

	interface Message {
		id: number;
		subject: string | null;
		content: string;
		messageType: string;
		isRead: boolean;
		createdAt: string;
		sender: {
			id: number;
			firstName: string | null;
			lastName: string | null;
		};
	}

	let messages: Message[] = [];
	let loading = true;

	onMount(async () => {
		await loadMessages();
	});

	async function loadMessages(): Promise<void> {
		loading = true;
		try {
			const result = await trpc.messages.list.query({});
			messages = result as Message[];
		} catch (e) {
			console.error('Failed to load messages:', e);
		} finally {
			loading = false;
		}
	}
</script>

<div class="p-8">
	<div class="flex justify-between items-center mb-6">
		<h1 class="text-3xl font-bold text-gray-900">Messages</h1>
		<a href="/messages/new" class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
			New Message
		</a>
	</div>

	{#if loading}
		<div class="text-center py-12">Loading...</div>
	{:else if messages.length === 0}
		<div class="text-center py-12 text-gray-500">No messages</div>
	{:else}
		<div class="space-y-4">
			{#each messages as message}
				<div class="bg-white rounded-lg shadow p-6 {message.isRead ? '' : 'border-l-4 border-blue-500'}">
					<div class="flex justify-between items-start mb-2">
						<div>
							<h3 class="text-lg font-semibold text-gray-900">
								{message.subject || 'No Subject'}
							</h3>
							<p class="text-sm text-gray-500">
								From: {message.sender.firstName} {message.sender.lastName}
							</p>
						</div>
						<div class="text-sm text-gray-500">
							{new Date(message.createdAt).toLocaleDateString()}
						</div>
					</div>
					<p class="text-gray-700">{message.content}</p>
					{#if message.messageType === 'URGENT'}
						<span class="mt-2 inline-block px-2 py-1 text-xs font-semibold rounded-full bg-red-100 text-red-800">
							Urgent
						</span>
					{/if}
				</div>
			{/each}
		</div>
	{/if}
</div>

