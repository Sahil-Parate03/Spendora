
import { useEffect, useState } from 'react'
import { supabase } from '../supabaseClient'

const categories = [
  'Overall', 'Food', 'Rent', 'Shopping', 'Transport',
  'Bills', 'Entertainment', 'Health', 'Education', 'Travel', 'Other'
]

function Categories() {
  const [budgets, setBudgets] = useState([])
  const [spent, setSpent] = useState({})
  const [category, setCategory] = useState('Overall')
  const [amount, setAmount] = useState('')
  const [editingId, setEditingId] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  async function fetchBudgets() {
    setLoading(true)
    setError('')

    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      setError('Please log in first.')
      setLoading(false)
      return
    }

    const { data: budgetData, error: budgetError } = await supabase
      .from('budgets')
      .select('*')
      .eq('user_id', user.id)
      .eq('is_active', true)

    if (budgetError) {
      setError(budgetError.message)
      setLoading(false)
      return
    }

    const now = new Date()
    const start = new Date(now.getFullYear(), now.getMonth(), 1)
    const end = new Date(now.getFullYear(), now.getMonth() + 1, 1)

    const toDate = (date) => {
      const year = date.getFullYear()
      const month = String(date.getMonth() + 1).padStart(2, '0')
      const day = String(date.getDate()).padStart(2, '0')
      return `${year}-${month}-${day}`
    }

    const { data: transactions, error: transactionError } = await supabase
      .from('transactions')
      .select('amount, category')
      .eq('user_id', user.id)
      .eq('type', 'expense')
      .gte('transaction_date', toDate(start))
      .lt('transaction_date', toDate(end))

    if (transactionError) {
      setError(transactionError.message)
      setLoading(false)
      return
    }

    const totals = {}

    transactions.forEach((transaction) => {
      const name = transaction.category || 'Other'
      totals[name] = (totals[name] || 0) + Number(transaction.amount)
    })

    setBudgets(budgetData || [])
    setSpent(totals)
    setLoading(false)
  }

  useEffect(() => {
    fetchBudgets()
  }, [])

  async function handleSubmit(event) {
    event.preventDefault()
    setSaving(true)
    setError('')

    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      setError('Please log in first.')
      setSaving(false)
      return
    }

    const { error: saveError } = await supabase
      .from('budgets')
      .upsert(
        {
          user_id: user.id,
          category,
          amount: Number(amount),
          is_active: true
        },
        { onConflict: 'user_id,category' }
      )

    if (saveError) {
      setError(saveError.message)
    } else {
      setAmount('')
      setCategory('Overall')
      setEditingId(null)
      await fetchBudgets()
    }

    setSaving(false)
  }

  function handleEdit(budget) {
    setCategory(budget.category)
    setAmount(String(budget.amount))
    setEditingId(budget.id)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  async function handleDelete(id) {
    const confirmed = window.confirm('Are you sure you want to delete this budget?')

    if (!confirmed) return

    const { error: deleteError } = await supabase
      .from('budgets')
      .delete()
      .eq('id', id)

    if (deleteError) {
      setError(deleteError.message)
    } else {
      await fetchBudgets()
    }
  }

  function handleCancelEdit() {
    setEditingId(null)
    setCategory('Overall')
    setAmount('')
  }

  const formatCurrency = (value) =>
    Number(value).toLocaleString('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    })

  return (
    <section className="page">
      <div className="section-heading">
        <div>
          <h2>Budgets & Categories</h2>
          <p>Set monthly spending limits and track your expenses.</p>
        </div>
      </div>

      <form className="transaction-form-card" onSubmit={handleSubmit}>
        <h3>{editingId ? 'Edit Monthly Budget' : 'Set Monthly Budget'}</h3>

        <div className="transaction-form">
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            disabled={Boolean(editingId)}
          >
            {categories.map((item) => (
              <option key={item} value={item}>
                {item === 'Overall' ? 'Overall Monthly Budget' : item}
              </option>
            ))}
          </select>

          <input
            type="number"
            placeholder="Enter budget amount (₹)"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            min="1"
            step="0.01"
            required
          />

          <button className="add-button" type="submit" disabled={saving}>
            {saving ? 'Saving...' : editingId ? 'Update Budget' : 'Save Budget'}
          </button>

          {editingId && (
            <button
              className="cancel-edit-button"
              type="button"
              onClick={handleCancelEdit}
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      {error && <p className="auth-error">{error}</p>}

      <div className="categories-overview">
        <h3>This Month's Budgets</h3>

        {loading ? (
          <p>Loading budgets...</p>
        ) : budgets.length === 0 ? (
          <p>No budgets set yet. Create your first monthly budget above.</p>
        ) : (
          <div className="budget-list">
            {budgets.map((budget) => {
              const used = budget.category === 'Overall'
                ? Object.values(spent).reduce((sum, value) => sum + value, 0)
                : spent[budget.category] || 0

              const limit = Number(budget.amount)
              const percentage = (used / limit) * 100
              const progress = Math.min(percentage, 100)

              return (
                <div className="budget-item" key={budget.id}>
                  <div className="budget-item-heading">
                    <strong>
                      {budget.category === 'Overall'
                        ? 'Overall Monthly Budget'
                        : budget.category}
                    </strong>
                    <span>{Math.round(percentage)}% used</span>
                  </div>

                  <div className="budget-progress">
                    <div
                      className="budget-progress-fill"
                      style={{
                        width: `${progress}%`,
                        background: used > limit ? '#d96b5c' : '#438b68'
                      }}
                    />
                  </div>

                  <div className="budget-item-footer">
                    <span>Spent: {formatCurrency(used)}</span>
                    <span>Limit: {formatCurrency(limit)}</span>
                  </div>

                  <p className={used > limit ? 'budget-exceeded' : ''}>
                    {used > limit
                      ? `Over budget by ${formatCurrency(used - limit)}`
                      : `${formatCurrency(limit - used)} remaining`}
                  </p>

                  <div className="budget-actions">
                    <button type="button" onClick={() => handleEdit(budget)}>
                      Edit
                    </button>
                    <button type="button" onClick={() => handleDelete(budget.id)}>
                      Delete
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </section>
  )
}

export default Categories
