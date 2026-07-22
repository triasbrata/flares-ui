import { useAppStore, type Backend } from '@/lib/store'

// Reactive selectors over the shared app store for the switchable-backend feature.
// Every consumer (the sidebar switcher, the onboarding gate, the manager page)
// reads and re-renders from ONE source of truth, persisted to localStorage.

// The full backend registry (add/edit/remove list).
export function useBackends(): Backend[] {
  return useAppStore((s) => s.backends)
}

// The currently-active backend, or null when none is registered (→ the onboarding
// gate shows). Derived by matching activeBackendId against the list; recomputed
// whenever either changes.
export function useActiveBackend(): Backend | null {
  const backends = useAppStore((s) => s.backends)
  const activeBackendId = useAppStore((s) => s.activeBackendId)
  return backends.find((b) => b.id === activeBackendId) ?? null
}
