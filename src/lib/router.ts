export type CanonicalPath =
  | '/home'
  | '/about'
  | '/services'
  | '/pricing'
  | '/login'
  | '/register'
  | '/verify-email'
  | '/forgot-password'
  | '/reset-password'
  | '/setup'
  | '/app'
  | '/404'

const ALIAS_MAP: Record<string, CanonicalPath> = {
  '/': '/home',
  '/home': '/home',
  '/about': '/about',
  '/services': '/services',
  '/pricing': '/pricing',
  '/login': '/login',
  '/signin': '/login',
  '/sign-in': '/login',
  '/register': '/register',
  '/signup': '/register',
  '/sign-up': '/register',
  '/verify-email': '/verify-email',
  '/verify': '/verify-email',
  '/forgot-password': '/forgot-password',
  '/forgot': '/forgot-password',
  '/reset-password': '/reset-password',
  '/reset': '/reset-password',
  '/setup': '/setup',
  '/onboarding-setup': '/setup',
  '/app': '/app',
  '/workspace': '/app',
  '/dashboard': '/app',
}

export const ROUTE_TITLES: Record<CanonicalPath, string> = {
  '/home': 'Ofc360 — Conversational HRMS',
  '/about': 'About — Ofc360',
  '/services': 'Services — Ofc360',
  '/pricing': 'Pricing — Ofc360',
  '/login': 'Sign In — Ofc360',
  '/register': 'Create Account — Ofc360',
  '/verify-email': 'Verify Email — Ofc360',
  '/forgot-password': 'Forgot Password — Ofc360',
  '/reset-password': 'Reset Password — Ofc360',
  '/setup': 'Company & HR Setup — Ofc360',
  '/app': 'Ask Ofc360 — Conversational HRMS',
  '/404': 'Page Not Found — Ofc360',
}

export function isAuthPath(path: CanonicalPath): boolean {
  return (
    path === '/login' ||
    path === '/register' ||
    path === '/verify-email' ||
    path === '/forgot-password' ||
    path === '/reset-password'
  )
}

export function isProtectedPath(path: CanonicalPath): boolean {
  return path === '/app' || path === '/setup'
}

/**
 * Reads the current browser location (supports legacy hash URLs like #/login too)
 * and resolves it to a CanonicalPath.
 */
export function resolveCurrentPath(): { path: CanonicalPath; needsReplace: boolean } {
  if (typeof window === 'undefined') return { path: '/home', needsReplace: false }

  const rawHash = window.location.hash.replace(/^#\/?/, '').trim().toLowerCase()
  const rawPathname = window.location.pathname.toLowerCase().replace(/\/+$/, '') || '/'

  // Legacy hash URL migration (e.g., /#/login -> /login)
  if (rawHash) {
    const hashKey = `/${rawHash.replace(/^\/+/, '').replace(/\/+$/, '')}`
    const mapped = ALIAS_MAP[hashKey]
    return { path: mapped ?? '/404', needsReplace: true }
  }

  const mapped = ALIAS_MAP[rawPathname]
  if (!mapped) {
    return { path: '/404', needsReplace: false }
  }

  return {
    path: mapped,
    needsReplace: rawPathname !== mapped,
  }
}

export function navigateTo(path: CanonicalPath, options?: { replace?: boolean }): void {
  if (typeof window === 'undefined') return
  const target = path === '/404' ? window.location.pathname : path
  const current = window.location.pathname
  const hasHash = Boolean(window.location.hash)

  if (options?.replace) {
    if (current !== target || hasHash) {
      window.history.replaceState({}, '', target)
    }
  } else if (current !== target || hasHash) {
    window.history.pushState({}, '', target)
  }

  document.title = ROUTE_TITLES[path]
}
