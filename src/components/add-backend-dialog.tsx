import * as React from 'react'
import { toast } from 'sonner'

import { useAppStore, type Backend } from '@/lib/store'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

interface FormState {
  name: string
  url: string
  anonKey: string
  serviceRoleKey: string
}

const EMPTY: FormState = { name: '', url: '', anonKey: '', serviceRoleKey: '' }

// A backend URL must parse as an http(s) origin — it's used as the base URL
// supabase-js talks to, so it has to be a real absolute URL.
function isValidUrl(raw: string): boolean {
  try {
    const u = new URL(raw)
    return u.protocol === 'http:' || u.protocol === 'https:'
  } catch {
    return false
  }
}

// AddBackendDialog is the shared "register a Flares deployment" modal — used by
// the backend switcher and the onboarding gate. Backends are stored client-side
// only (there's no server API — you can't call any API until you've picked one),
// so this writes straight to the app store. The anon key is required (supabase-js
// sends it as the `apikey` header); the service role key is optional and unlocks
// the admin endpoints (`/auth/v1/admin/*`).
export function AddBackendDialog({
  open,
  onOpenChange,
  onCreated,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  // Called with the freshly created backend so the host can activate/switch to it.
  onCreated?: (backend: Backend) => void
}) {
  const addBackend = useAppStore((s) => s.addBackend)
  const [form, setForm] = React.useState<FormState>(EMPTY)

  // Reset to a blank form each time the dialog opens.
  React.useEffect(() => {
    if (open) setForm(EMPTY)
  }, [open])

  const patch = (fields: Partial<FormState>) =>
    setForm((prev) => ({ ...prev, ...fields }))

  function submit(e: React.FormEvent) {
    e.preventDefault()
    // Normalize: drop a trailing slash so the origin matches the API base.
    const url = form.url.trim().replace(/\/$/, '')
    const name = form.name.trim()
    const anonKey = form.anonKey.trim()
    const serviceRoleKey = form.serviceRoleKey.trim()
    if (!name || !anonKey || !isValidUrl(url)) return
    const created = addBackend({
      name,
      url,
      anonKey,
      ...(serviceRoleKey ? { serviceRoleKey } : {}),
    })
    onCreated?.(created)
    onOpenChange(false)
    toast.success(`Added deployment ${created.name}`)
  }

  const valid =
    form.name.trim().length > 0 &&
    form.anonKey.trim().length > 0 &&
    isValidUrl(form.url.trim())

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onOpenChange(false)}>
      <DialogContent>
        <form onSubmit={submit}>
          <DialogHeader>
            <DialogTitle>Add deployment</DialogTitle>
            <DialogDescription>
              Register a Flares deployment. Keys are stored in this browser only
              and sent straight to the deployment.
            </DialogDescription>
          </DialogHeader>
          <div className="my-4 space-y-4">
            <div className="space-y-2">
              <Label htmlFor="create-backend-name">Name</Label>
              <Input
                id="create-backend-name"
                value={form.name}
                onChange={(e) => patch({ name: e.target.value })}
                placeholder="e.g. Production"
                autoFocus
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="create-backend-url">URL</Label>
              <Input
                id="create-backend-url"
                value={form.url}
                onChange={(e) => patch({ url: e.target.value })}
                placeholder="https://my-project.workers.dev"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="create-backend-anon-key">Anon key</Label>
              <Input
                id="create-backend-anon-key"
                value={form.anonKey}
                onChange={(e) => patch({ anonKey: e.target.value })}
                placeholder="ANON_KEY"
                autoComplete="off"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="create-backend-service-key">
                Service role key{' '}
                <span className="text-muted-foreground font-normal">
                  (optional — needed for admin endpoints)
                </span>
              </Label>
              <Input
                id="create-backend-service-key"
                type="password"
                value={form.serviceRoleKey}
                onChange={(e) => patch({ serviceRoleKey: e.target.value })}
                placeholder="SERVICE_ROLE_KEY"
                autoComplete="off"
              />
            </div>
          </div>
          <DialogFooter>
            <DialogClose asChild>
              <Button type="button" variant="outline">
                Cancel
              </Button>
            </DialogClose>
            <Button type="submit" disabled={!valid}>
              Add
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
