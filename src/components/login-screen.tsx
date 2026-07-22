import * as React from 'react'
import { Flame, KeyRound } from 'lucide-react'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useAuth } from '@/components/auth-provider'
import { useActiveBackend } from '@/hooks/use-active-backend'

// Admin login for the active deployment: prove you hold its SERVICE_ROLE_KEY.
// There is no user account to sign in as — admin IS the service key holder
// (self-hosted Supabase model). The key is verified against the deployment and
// stored on the backend record in this browser only.
export function LoginScreen() {
  const backend = useActiveBackend()
  const { signIn } = useAuth()
  const [key, setKey] = React.useState('')
  const [busy, setBusy] = React.useState(false)

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    const trimmed = key.trim()
    if (!trimmed || busy) return
    setBusy(true)
    const result = await signIn(trimmed)
    setBusy(false)
    if (!result.ok) {
      toast.error(
        result.reason === 'unreachable'
          ? 'Deployment unreachable — check the URL and that it is running.'
          : 'Key rejected by the deployment.',
      )
    }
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
            <CardTitle className="text-xl">Sign in as admin</CardTitle>
            <CardDescription>
              Enter the service role key for{' '}
              <span className="text-foreground font-medium">
                {backend?.name ?? 'this deployment'}
              </span>{' '}
              to manage it.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={submit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="login-service-key">Service role key</Label>
                <Input
                  id="login-service-key"
                  type="password"
                  value={key}
                  onChange={(e) => setKey(e.target.value)}
                  placeholder="SERVICE_ROLE_KEY"
                  autoComplete="off"
                  autoFocus
                />
              </div>
              <Button
                type="submit"
                className="w-full"
                disabled={!key.trim() || busy}
              >
                <KeyRound />
                {busy ? 'Verifying…' : 'Sign in'}
              </Button>
            </form>
          </CardContent>
        </Card>
        <p className="text-muted-foreground text-center text-xs text-balance">
          The key stays in this browser and is only sent to{' '}
          {backend?.url ?? 'the deployment'}.
        </p>
      </div>
    </div>
  )
}
