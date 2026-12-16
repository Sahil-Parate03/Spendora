
import { useEffect, useState } from 'react'
import { supabase } from '../supabaseClient'

function Settings() {
  const [user, setUser] = useState(null)
  const [fullName, setFullName] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    async function loadProfile() {
      const { data: { user }, error } = await supabase.auth.getUser()

      if (error || !user) {
        setError('Unable to load account information.')
        setLoading(false)
        return
      }

      setUser(user)

      const { data, error: profileError } = await supabase
        .from('profiles')
        .select('full_name')
        .eq('id', user.id)
        .single()

      if (profileError) {
        setError(profileError.message)
      } else {
        setFullName(data.full_name || '')
      }

      setLoading(false)
    }

    loadProfile()
  }, [])

  async function updateProfile(event) {
    event.preventDefault()
    setSaving(true)
    setMessage('')
    setError('')

    const { error } = await supabase
      .from('profiles')
      .update({ full_name: fullName.trim() })
      .eq('id', user.id)

    if (error) {
      setError(error.message)
    } else {
      setMessage('Profile updated successfully!')
    }

    setSaving(false)
  }

  async function updatePassword(event) {
    event.preventDefault()
    setSaving(true)
    setMessage('')
    setError('')

    if (password.length < 6) {
      setError('Password must contain at least 6 characters.')
      setSaving(false)
      return
    }

    const { error } = await supabase.auth.updateUser({
      password
    })

    if (error) {
      setError(error.message)
    } else {
      setPassword('')
      setMessage('Password changed successfully!')
    }

    setSaving(false)
  }

  if (loading) {
    return <section className="page"><p>Loading settings...</p></section>
  }

  return (
    <section className="page settings-page">
      <div className="section-heading">
        <div>
          <h2>Settings</h2>
          <p>Manage your account and preferences.</p>
        </div>
      </div>

      {message && <p className="settings-success">{message}</p>}
      {error && <p className="auth-error">{error}</p>}

      <div className="settings-card">
        <h3>Profile Information</h3>
        <p>Update your personal account details.</p>

        <form onSubmit={updateProfile}>
          <label>Full Name</label>
          <input
            type="text"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Enter your full name"
            required
          />

          <label>Email Address</label>
          <input
            type="email"
            value={user?.email || ''}
            disabled
          />

          <button type="submit" disabled={saving}>
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </form>
      </div>

      <div className="settings-card">
        <h3>Security</h3>
        <p>Change your account password.</p>

        <form onSubmit={updatePassword}>
          <label>New Password</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter new password"
            minLength={6}
            required
          />

          <button type="submit" disabled={saving}>
            {saving ? 'Updating...' : 'Update Password'}
          </button>
        </form>
      </div>

      <div className="settings-card">
        <h3>Account Information</h3>
        <div className="account-info">
          <span>Account Email</span>
          <strong>{user?.email}</strong>
        </div>
        <div className="account-info">
          <span>Account Status</span>
          <strong>Active</strong>
        </div>
      </div>
    </section>
  )
}

export default Settings
