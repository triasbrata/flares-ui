import {
  Outlet,
  createRootRoute,
  HeadContent,
  Scripts,
} from '@tanstack/react-router'
import type { ReactNode } from 'react'

import appCss from '@/styles/globals.css?url'
import { AuthProvider, useAuth } from '@/components/auth-provider'
import { LoginScreen } from '@/components/login-screen'
import { OnboardingScreen } from '@/components/onboarding-screen'
import { useActiveBackend } from '@/hooks/use-active-backend'
import { Toaster } from '@/components/ui/sonner'

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { title: 'Flares — Dashboard' },
    ],
    links: [{ rel: 'stylesheet', href: appCss }],
  }),
  component: RootComponent,
})

function RootComponent() {
  return (
    <RootDocument>
      <AuthProvider>
        <Gate />
      </AuthProvider>
    </RootDocument>
  )
}

// Ordered gate in front of every route:
//   1. store not yet rehydrated / key being verified → blank splash (SSR-safe)
//   2. no deployment registered → onboarding
//   3. deployment but no verified service key → admin login
//   4. signed in → the app
function Gate() {
  const backend = useActiveBackend()
  const { status } = useAuth()

  if (status === 'loading') {
    return <div className="bg-muted min-h-svh" aria-busy="true" />
  }
  if (!backend) {
    return <OnboardingScreen />
  }
  if (status === 'signed-out') {
    return <LoginScreen />
  }
  return <Outlet />
}

function RootDocument({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className="dark">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Toaster />
        <Scripts />
      </body>
    </html>
  )
}
