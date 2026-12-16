
import { useEffect, useState } from 'react'
import { Navigate } from 'react-router-dom'
import { supabase } from '../supabaseClient'

function ProtectedRoute({ children, requireOnboarding = false }) {
  const [loading, setLoading] = useState(true)
  const [user, setUser] = useState(null)
  const [onboardingCompleted, setOnboardingCompleted] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    async function checkAccess() {
      const { data: { user }, error: authError } =
        await supabase.auth.getUser()

      if (!active) return

      if (authError || !user) {
        setUser(null)
        setLoading(false)
        return
      }

      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('onboarding_completed')
        .eq('id', user.id)
        .single()

      if (!active) return

      if (profileError || !profile) {
        setError('Unable to verify your profile. Please log in again.')
        setLoading(false)
        return
      }

      setUser(user)
      setOnboardingCompleted(profile.onboarding_completed)
      setLoading(false)
    }

    checkAccess()

    return () => {
      active = false
    }
  }, [])

  if (loading) {
    return (
      <div className="route-loading">
        <p>Preparing your Spendora experience...</p>
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/login" replace />
  }

  if (error) {
    return <div className="route-loading">{error}</div>
  }

  if (requireOnboarding && onboardingCompleted) {
    return <Navigate to="/dashboard" replace />
  }

  if (!requireOnboarding && !onboardingCompleted) {
    return <Navigate to="/onboarding" replace />
  }

  return children
}

export default ProtectedRoute
