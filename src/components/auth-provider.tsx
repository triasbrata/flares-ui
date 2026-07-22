import * as React from 'react'

import { verifyServiceKey, type VerifyResult } from '@/lib/admin-auth'
import { hydrateStore, useAppStore } from '@/lib/store'
import { useActiveBackend } from '@/hooks/use-active-backend'

// Admin session state for the ACTIVE backend. "Signed in" means the backend
// record's stored service role key has been verified against the deployment
// this browser session. Switching backends re-runs verification for the new
// backend's stored key (or drops to signed-out when it has none).
type AuthStatus = 'loading' | 'signed-out' | 'signed-in'

interface AuthState {
  status: AuthStatus
  // Verify a key against the active backend; on success it is persisted onto
  // the backend record and the session becomes signed-in.
  signIn: (key: string) => Promise<VerifyResult>
  // Drop the stored key from the active backend record and sign out.
  signOut: () => void
}

const AuthContext = React.createContext<AuthState | null>(null)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const backend = useActiveBackend()
  const updateBackend = useAppStore((s) => s.updateBackend)
  const [status, setStatus] = React.useState<AuthStatus>('loading')
  // Wait for localStorage rehydration before judging: SSR + first client render
  // see the seed state, not the persisted registry (see lib/store.ts).
  const [hydrated, setHydrated] = React.useState(false)

  React.useEffect(() => {
    hydrateStore()
    setHydrated(true)
  }, [])

  // Re-verify whenever the active backend (or its stored key) changes.
  const backendId = backend?.id ?? null
  const backendUrl = backend?.url ?? null
  const storedKey = backend?.serviceRoleKey ?? null
  React.useEffect(() => {
    if (!hydrated) return
    if (!backendUrl || !storedKey) {
      setStatus('signed-out')
      return
    }
    let active = true
    setStatus('loading')
    void verifyServiceKey(backendUrl, storedKey).then((result) => {
      if (!active) return
      setStatus(result.ok ? 'signed-in' : 'signed-out')
    })
    return () => {
      active = false
    }
  }, [hydrated, backendId, backendUrl, storedKey])

  const signIn = React.useCallback(
    async (key: string): Promise<VerifyResult> => {
      if (!backendId || !backendUrl) return { ok: false, reason: 'unreachable' }
      const result = await verifyServiceKey(backendUrl, key)
      if (result.ok) {
        // Persist the verified key onto the backend record; the effect above
        // re-runs on the key change and lands on signed-in.
        updateBackend(backendId, { serviceRoleKey: key })
      }
      return result
    },
    [backendId, backendUrl, updateBackend],
  )

  const signOut = React.useCallback(() => {
    if (backendId) updateBackend(backendId, { serviceRoleKey: undefined })
    setStatus('signed-out')
  }, [backendId, updateBackend])

  const value = React.useMemo<AuthState>(
    () => ({ status: hydrated ? status : 'loading', signIn, signOut }),
    [hydrated, status, signIn, signOut],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthState {
  const ctx = React.useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within <AuthProvider>')
  return ctx
}
