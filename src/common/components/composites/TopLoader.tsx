'use client'

import { useEffect, useState } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { useIsFetching } from '@tanstack/react-query'
import './topLoader.css'

type Router = ReturnType<typeof useRouter>

// ponytail: every screen navigates with router.push and Next has no "navigation started"
// event, so wrap push/replace on the shared app-router instance. Swap for a Link-based
// loader if navigation moves to <Link>.
const watchNavigation = (router: Router, onStart: () => void) => {
  const { push, replace } = router
  const wrap = (fn: Router['push']): Router['push'] => (href, options) => {
    if (new URL(href, window.location.href).pathname !== window.location.pathname) onStart()
    return fn(href, options)
  }
  router.push = wrap(push)
  router.replace = wrap(replace)
  return () => {
    router.push = push
    router.replace = replace
  }
}

/** Thin bar across the top while a page is opening or its first data is loading. */
const TopLoader = () => {
  const router = useRouter()
  const pathname = usePathname()
  // Only first loads; background refetches of data already on screen stay silent
  const loadingData = useIsFetching({ predicate: (q) => q.state.data === undefined }) > 0
  const [navigating, setNavigating] = useState(false)
  const [lastPathname, setLastPathname] = useState(pathname)

  // New page committed: navigation done
  if (pathname !== lastPathname) {
    setLastPathname(pathname)
    setNavigating(false)
  }

  useEffect(
    () =>
      watchNavigation(router, () => {
        setNavigating(true)
        setTimeout(() => setNavigating(false), 15000) // never stick if a navigation is dropped
      }),
    [router]
  )

  return <div aria-hidden className={`top-loader${navigating || loadingData ? ' is-active' : ''}`} />
}

export default TopLoader
