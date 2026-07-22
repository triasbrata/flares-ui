import * as React from 'react'
import { Flame, Server } from 'lucide-react'

import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { AddBackendDialog } from '@/components/add-backend-dialog'
import { useAppStore, type Backend } from '@/lib/store'

// First-run gate: shown when no deployment is registered (fresh visitor, or the
// user removed every backend). Nothing else works until one exists — you can't
// call any API without a deployment. Adding the first one makes it active, which
// drops the app onto its login screen.
export function OnboardingScreen() {
  const setActiveBackend = useAppStore((s) => s.setActiveBackend)
  const [adding, setAdding] = React.useState(false)

  function onCreated(created: Backend) {
    // First deployment → make it active; the gate re-renders into login (or
    // straight into the app when a service key was provided and verifies).
    setActiveBackend(created.id)
  }

  return (
    <div className="bg-muted flex min-h-svh w-full flex-col items-center justify-center gap-6 p-6 md:p-10">
      <div className="flex w-full max-w-sm flex-col gap-6">
        <div className="flex items-center gap-2 self-center font-medium">
          <div className="bg-primary text-primary-foreground flex size-8 items-center justify-center rounded-md">
            <Flame className="size-4" />
          </div>
          Flares Dashboard
        </div>
        <Card>
          <CardHeader className="text-center">
            <CardTitle className="text-xl">
              Add a deployment to get started
            </CardTitle>
            <CardDescription>
              This dashboard needs a Flares deployment to connect to. Register
              one to continue — you can add more and switch between them later.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button className="w-full" onClick={() => setAdding(true)}>
              <Server />
              Add deployment
            </Button>
          </CardContent>
        </Card>
      </div>

      <AddBackendDialog
        open={adding}
        onOpenChange={setAdding}
        onCreated={onCreated}
      />
    </div>
  )
}
