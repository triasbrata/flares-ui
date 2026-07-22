// App-wide client state, composed from slices and persisted to localStorage.
//
// SSR note: this Worker renders on the server where `localStorage` is absent, so
// the persist storage is a no-op there and rehydration is deferred to the client
// (`skipHydration: true`) — call `hydrateStore()` once on mount. That avoids a
// hydration mismatch (server HTML always renders the defaults).
import { create, type StateCreator } from 'zustand'
import { createJSONStorage, persist, type StateStorage } from 'zustand/middleware'

// ---- Backend slice: the registry of switchable Flares deployments.
// A backend is a purely client-side record — there is no server API for it (you
// can't call any API until you've picked one). A Flares deployment is identified
// by its origin plus its project keys: `anonKey` is what supabase-js sends as
// the `apikey` header; `serviceRoleKey` (optional) unlocks admin endpoints
// (`/auth/v1/admin/*`). The active backend drives which deployment every page
// talks to.
export interface Backend {
  id: string
  name: string
  url: string // Flares deployment origin, e.g. https://my-project.workers.dev
  anonKey: string
  serviceRoleKey?: string
}

// Seed the registry from the build-time env so a preconfigured deployment works
// out of the box (deterministic id, no crypto/Date at module load → SSR-safe).
// When the env has no API base, start empty so the onboarding gate ("add a
// deployment first") shows. Persisted localStorage state overrides this on
// rehydrate, so a user who removed every backend stays empty and re-hits the gate.
const ENV_API_BASE = (import.meta.env.VITE_API_BASE as string) || ''
const ENV_ANON_KEY = (import.meta.env.VITE_ANON_KEY as string) || ''
const SEED_BACKENDS: Backend[] = ENV_API_BASE
  ? [{ id: 'default', name: 'Default', url: ENV_API_BASE, anonKey: ENV_ANON_KEY }]
  : []
const SEED_ACTIVE_BACKEND_ID = SEED_BACKENDS.length ? SEED_BACKENDS[0].id : null

// crypto.randomUUID exists only in secure contexts (HTTPS/localhost). A plain-HTTP
// origin (e.g. a LAN-IP dev deploy) leaves it undefined, so fall back to a
// non-cryptographic random id — a backend id only needs to be unique per client.
function genBackendId(): string {
  const c = typeof crypto !== 'undefined' ? crypto : undefined
  if (c?.randomUUID) return c.randomUUID()
  const rand = () => Math.floor(Math.random() * 0xffffffff).toString(16)
  return `be-${rand()}${rand()}`
}

export interface BackendSlice {
  backends: Backend[]
  activeBackendId: string | null
  addBackend: (input: Omit<Backend, 'id'>) => Backend
  updateBackend: (id: string, patch: Partial<Omit<Backend, 'id'>>) => void
  removeBackend: (id: string) => void
  setActiveBackend: (id: string) => void
}

const createBackendSlice: StateCreator<AppState, [], [], BackendSlice> = (
  set,
) => ({
  backends: SEED_BACKENDS,
  activeBackendId: SEED_ACTIVE_BACKEND_ID,
  addBackend: (input) => {
    // Reached only on a user action (never at module load), so it's safe on the
    // client and never runs during SSR/module evaluation.
    const created: Backend = { id: genBackendId(), ...input }
    set((s) => ({ backends: [...s.backends, created] }))
    return created
  },
  updateBackend: (id, patch) =>
    set((s) => ({
      backends: s.backends.map((b) => (b.id === id ? { ...b, ...patch } : b)),
    })),
  removeBackend: (id) =>
    set((s) => {
      const backends = s.backends.filter((b) => b.id !== id)
      // If the active backend was removed, fall back to the first remaining one
      // (or null → onboarding gate when none are left).
      const activeBackendId =
        s.activeBackendId === id
          ? (backends[0]?.id ?? null)
          : s.activeBackendId
      return { backends, activeBackendId }
    }),
  setActiveBackend: (id) => set({ activeBackendId: id }),
})

export type AppState = BackendSlice

// No-op storage for SSR (and any environment without localStorage) so persist
// never touches `window` at module load.
const noopStorage: StateStorage = {
  getItem: () => null,
  setItem: () => {},
  removeItem: () => {},
}

export const useAppStore = create<AppState>()(
  persist(
    (...a) => ({
      ...createBackendSlice(...a),
    }),
    {
      name: 'flares:store',
      storage: createJSONStorage(() =>
        typeof window === 'undefined' ? noopStorage : window.localStorage,
      ),
      // Defer reading localStorage to the client so SSR renders defaults and the
      // first client render matches (no hydration mismatch).
      skipHydration: true,
    },
  ),
)

// Rehydrate the store from localStorage once, on the client. Idempotent — safe to
// call from a single top-level mount effect.
export function hydrateStore(): void {
  if (typeof window === 'undefined') return
  void useAppStore.persist.rehydrate()
}

// ---- Non-React accessors for the framework-free layer (API clients), which
// read the active backend outside of React render (per-request, not reactively).
export function activeBackend(): Backend | null {
  const s = useAppStore.getState()
  return s.backends.find((b) => b.id === s.activeBackendId) ?? null
}
