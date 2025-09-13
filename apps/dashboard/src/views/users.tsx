import { useMutation, useQuery, useQueryClient } from '@tanstack/solid-query'
import { For, Match, Show, Switch } from 'solid-js'
import { trpc } from '@/libs/trpc'

export default function Home() {
  const queryClient = useQueryClient()

  const users = useQuery(() => ({
    queryKey: ['users.list'],
    queryFn: () => trpc.users.list.query(),
  }))

  const create = useMutation(() => ({
    mutationFn: (newName: string) => trpc.users.create.mutate({ name: newName }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users.list'] })
    },
  }))

  const handleCreateUser = () => {
    const newName = `User ${Math.floor(Math.random() * 1000)}`
    create.mutate(newName)
  }

  return (
    <div class="flex flex-col h-full gap-4 p-4">
      <div class="flex justify-between items-center">
        <h1 class="text-2xl font-bold">Users</h1>
        <button
          class="w-fit p-2 border rounded-md"
          onClick={handleCreateUser}
          disabled={create.isPending}
        >
          {create.isPending ? 'Creating...' : 'Create User'}
        </button>
      </div>

      <div class="mt-4">
        <Switch>
          <Match when={users.isLoading}>
            <p>Loading...</p>
          </Match>
          <Match when={users.isError}>
            <p>
              An error occurred:
              {users.error?.message}
            </p>
          </Match>
          <Match when={users.isSuccess}>
            <Show
              when={users.data && users.data.length > 0}
              fallback={<p>No users found. Click the button to create one!</p>}
            >
              <div class="flex flex-col gap-2">
                <For each={users.data}>
                  {user => (
                    <div class="p-4 border rounded">
                      <h2 class="text-xl font-semibold">{user.name}</h2>
                      <p class="text-sm text-gray-500">
                        ID:
                        {user.id}
                      </p>
                    </div>
                  )}
                </For>
              </div>
            </Show>
          </Match>
        </Switch>
      </div>
    </div>
  )
}
