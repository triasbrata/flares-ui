import * as React from 'react'
import { createFileRoute } from '@tanstack/react-router'

import { AddBackendDialog } from '@/components/add-backend-dialog'
import { Button } from '@/components/ui/button'
import { useActiveBackend } from '@/hooks/use-active-backend'
import { useAppStore } from '@/lib/store'

export const Route = createFileRoute('/')({
  component: Home,
})

function Home() {
  const backend = useActiveBackend()
  const setActiveBackend = useAppStore((s) => s.setActiveBackend)
  const [addOpen, setAddOpen] = React.useState(false)

  return (
    <main className="flex min-h-svh flex-col items-center justify-center gap-4">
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
      <Button onClick={() => setAddOpen(true)}>Add deployment</Button>
      <AddBackendDialog
        open={addOpen}
        onOpenChange={setAddOpen}
        // Switch to the freshly registered deployment right away.
        onCreated={(b) => setActiveBackend(b.id)}
      />
    </main>
  )
}
