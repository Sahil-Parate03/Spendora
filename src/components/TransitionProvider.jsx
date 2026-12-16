
import { createContext, useContext, useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import PageTransition from './PageTransition'

const TransitionContext = createContext(null)

export function useTransitionNavigate() {
  return useContext(TransitionContext)
}

const dashboardPages = [
  '/dashboard',
  '/transactions',
  '/analytics',
  '/categories',
  '/settings'
]

function TransitionProvider({ children }) {
  const navigate = useNavigate()
  const location = useLocation()

  const [isTransitioning, setIsTransitioning] = useState(false)
  const [nextPath, setNextPath] = useState(null)

  function navigateWithTransition(path) {
    if (isTransitioning || path === location.pathname) return

    setNextPath(path)
    setIsTransitioning(true)
  }

  useEffect(() => {
    if (!isTransitioning || !nextPath) return

    const timer = setTimeout(() => {
      navigate(nextPath)
      setIsTransitioning(false)
      setNextPath(null)
    }, 2000)

    return () => clearTimeout(timer)
  }, [isTransitioning, nextPath, navigate])

  useEffect(() => {
    function handleLinkClick(event) {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) return

      const link = event.target.closest('a[href]')

      if (!link || link.target === '_blank') return

      const url = new URL(link.href, window.location.origin)

      if (url.origin !== window.location.origin) return

      const targetPath = url.pathname + url.search + url.hash

      if (url.pathname === location.pathname && !url.search) return

      const isDashboardNavigation =
        dashboardPages.includes(location.pathname) &&
        dashboardPages.includes(url.pathname)

      event.preventDefault()

      if (isDashboardNavigation) {
        navigate(targetPath)
        return
      }

      navigateWithTransition(targetPath)
    }

    document.addEventListener('click', handleLinkClick, true)

    return () => {
      document.removeEventListener('click', handleLinkClick, true)
    }
  }, [location.pathname, isTransitioning])

  return (
    <TransitionContext.Provider value={navigateWithTransition}>
      {children}
      {isTransitioning && <PageTransition />}
    </TransitionContext.Provider>
  )
}

export default TransitionProvider
