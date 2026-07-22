import * as React from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { LogOut, Plus } from 'lucide-react'

import { AddBackendDialog } from '@/components/add-backend-dialog'
import { useAuth } from '@/components/auth-provider'
import { Button } from '@/components/ui/button'
import { useActiveBackend } from '@/hooks/use-active-backend'
import { useAppStore } from '@/lib/store'

export const Route = createFileRoute('/')({
  component: Home,
})

// Reached only through the root gate, so a signed-in admin and an active
// backend are guaranteed here.
function Home() {
  const backend = useActiveBackend()
  const setActiveBackend = useAppStore((s) => s.setActiveBackend)
  const { signOut } = useAuth()
  const [addOpen, setAddOpen] = React.useState(false)

  return (
    <main className="flex min-h-svh flex-col items-center justify-center gap-4">
      <h1 className="text-2xl font-semibold">Flares Dashboard</h1>
      <p className="text-muted-foreground">
        Active deployment: {backend?.name} — {backend?.url}
      </p>
      <div className="flex gap-2">
        <Button variant="outline" onClick={() => setAddOpen(true)}>
          <Plus />
          Add deployment
        </Button>
        <Button variant="outline" onClick={signOut}>
          <LogOut />
          Sign out
        </Button>
      </div>
      <AddBackendDialog
        open={addOpen}
        onOpenChange={setAddOpen}
        // Switch to the freshly registered deployment right away.
        onCreated={(b) => setActiveBackend(b.id)}
      />
    </main>
  )
}
