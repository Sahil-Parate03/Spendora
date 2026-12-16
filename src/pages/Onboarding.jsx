
import { useState } from 'react'
import { supabase } from '../supabaseClient'
import { useTransitionNavigate } from '../components/TransitionProvider'

function Onboarding() {
  const navigateWithTransition = useTransitionNavigate()

  const [amount, setAmount] = useState('')
  const [payDay, setPayDay] = useState('1')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(event) {
    event.preventDefault()

    setLoading(true)
    setError('')

    const { data: { user }, error: userError } =
      await supabase.auth.getUser()

    if (userError || !user) {
      setError('Please log in again to continue.')
      setLoading(false)
      return
    }

    // Save recurring salary details
    const { error: salaryError } = await supabase
      .from('recurring_income_rules')
      .insert({
        user_id: user.id,
        income_name: 'Monthly Salary',
        amount: Number(amount),
        currency: 'INR',
        frequency: 'monthly',
        pay_day: Number(payDay)
      })

    if (salaryError) {
      setError(salaryError.message)
      setLoading(false)
      return
    }

    // Mark customer onboarding as completed
    const { error: profileError } = await supabase
      .from('profiles')
      .update({
        onboarding_completed: true,
        updated_at: new Date().toISOString()
      })
      .eq('id', user.id)

    setLoading(false)

    if (profileError) {
      setError(profileError.message)
      return
    }

    navigateWithTransition('/dashboard')
  }

  return (
    <div className="onboarding-page">
      <div className="onboarding-card">
        <p className="onboarding-brand">◈ Spendora.</p>

        <span className="onboarding-tag">
          LET'S SET THINGS UP
        </span>

        <h1>Let's start with your income.</h1>

        <p className="onboarding-description">
          Tell us about your monthly salary.
          We'll use it to help you understand your finances.
        </p>

        <form onSubmit={handleSubmit}>
          <label>Monthly salary (₹)</label>

          <input
            type="number"
            min="1"
            step="0.01"
            placeholder="e.g. 50000"
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
            required
          />

          <label>When do you receive your salary?</label>

          <select
            value={payDay}
            onChange={(event) => setPayDay(event.target.value)}
          >
            {Array.from({ length: 28 }, (_, index) => (
              <option key={index + 1} value={index + 1}>
                {index + 1}
                {index === 0 ? 'st' :
                  index === 1 ? 'nd' :
                  index === 2 ? 'rd' : 'th'} of every month
              </option>
            ))}
          </select>

          {error && (
            <p className="auth-error">{error}</p>
          )}

          <button
            type="submit"
            className="auth-submit"
            disabled={loading}
          >
            {loading ? 'Saving...' : 'Save & Continue →'}
          </button>
        </form>

        <p className="onboarding-note">
          You can update your income details later in Settings.
        </p>
      </div>
    </div>
  )
}

export default Onboarding
