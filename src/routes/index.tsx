import { createFileRoute } from '@tanstack/react-router'

import { useActiveBackend } from '@/hooks/use-active-backend'

export const Route = createFileRoute('/')({
  component: Home,
})

function Home() {
  const backend = useActiveBackend()
  return (
    <main className="flex min-h-svh flex-col items-center justify-center gap-2">
      <h1 className="text-2xl font-semibold">Flares Dashboard</h1>
      {backend ? (
        <p className="text-muted-foreground">
          Active deployment: {backend.name} — {backend.url}
        </p>
      ) : (
        <p className="text-muted-foreground">
          No Flares deployment registered yet.
        </p>
      )}
    </main>
  )
}
