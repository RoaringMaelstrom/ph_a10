import * as React from "react"

/**
 * Below this width the dashboard sidebar opens as a sheet instead of taking
 * a column, so tablets keep the full width for tables. Matches the `lg`
 * classes in components/ui/sidebar.tsx.
 */
const MOBILE_BREAKPOINT = 1024
const QUERY = `(max-width: ${MOBILE_BREAKPOINT - 1}px)`

function subscribe(onChange: () => void) {
  const mql = window.matchMedia(QUERY)
  mql.addEventListener("change", onChange)
  return () => mql.removeEventListener("change", onChange)
}

export function useIsMobile() {
  return React.useSyncExternalStore(
    subscribe,
    () => window.matchMedia(QUERY).matches,
    // On the server, render the desktop markup: the sidebar's column is
    // hidden below `lg` by CSS, so nothing flashes on small screens.
    () => false
  )
}
