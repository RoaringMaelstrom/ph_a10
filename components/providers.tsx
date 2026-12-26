"use client"

import * as React from "react"
import {
  isServer,
  QueryClient,
  QueryClientProvider,
} from "@tanstack/react-query"

import { ThemeProvider } from "@/components/theme-provider"
import { Toaster } from "@/components/ui/sonner"
import { ApiError, setTokenGetter } from "@/lib/api"
import { getAuthToken } from "@/lib/auth-client"

// Browser API calls made with `auth: true` get a BetterAuth JWT. On the
// server, pass the token explicitly (see lib/session.ts getApiToken).
if (typeof window !== "undefined") {
  setTokenGetter(getAuthToken)
}

function makeQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 60 * 1000,
        refetchOnWindowFocus: false,
        // Retry network/5xx failures once; never retry 4xx (auth, validation, not found).
        retry: (failureCount, error) => {
          if (
            error instanceof ApiError &&
            error.status >= 400 &&
            error.status < 500
          ) {
            return false
          }
          return failureCount < 1
        },
      },
    },
  })
}

let browserQueryClient: QueryClient | undefined

function getQueryClient() {
  // Server: always a fresh client per request. Browser: reuse one client,
  // so a suspense re-render doesn't throw away the cache.
  if (isServer) return makeQueryClient()
  browserQueryClient ??= makeQueryClient()
  return browserQueryClient
}

export function Providers({ children }: { children: React.ReactNode }) {
  const queryClient = getQueryClient()

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider defaultTheme="light">
        {children}
        <Toaster position="top-right" closeButton />
      </ThemeProvider>
    </QueryClientProvider>
  )
}
