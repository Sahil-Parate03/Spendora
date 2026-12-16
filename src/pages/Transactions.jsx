
import { useEffect, useState } from 'react'
import { supabase } from '../supabaseClient'

function Transactions() {
  const [transactions, setTransactions] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [filter, setFilter] = useState('all')

  const [form, setForm] = useState({
    title: '',
    amount: '',
    type: 'expense',
    category: 'Food',
    transaction_date: new Date().toISOString().slice(0, 10),
    notes: ''
  })

  async function fetchTransactions() {
    setLoading(true)
    setError('')

    const { data: { user }, error: authError } =
      await supabase.auth.getUser()

    if (authError || !user) {
      setError('Please log in to view transactions.')
      setLoading(false)
      return
    }

    const { data, error: fetchError } = await supabase
      .from('transactions')
      .select('*')
      .eq('user_id', user.id)
      .order('transaction_date', { ascending: false })

    if (fetchError) {
      setError(fetchError.message)
    } else {
      setTransactions(data || [])
    }

    setLoading(false)
  }

  useEffect(() => {
    fetchTransactions()
  }, [])

  function handleChange(event) {
    const { name, value } = event.target

    setForm((previous) => ({
      ...previous,
      [name]: value
    }))
  }

  function resetForm() {
    setForm({
      title: '',
      amount: '',
      type: 'expense',
      category: 'Food',
      transaction_date: new Date().toISOString().slice(0, 10),
      notes: ''
    })

    setEditingId(null)
    setShowForm(false)
    setError('')
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setSaving(true)
    setError('')

    const { data: { user }, error: authError } =
      await supabase.auth.getUser()

    if (authError || !user) {
      setError('Please log in again.')
      setSaving(false)
      return
    }

    const transactionData = {
      user_id: user.id,
      title: form.title.trim(),
      amount: Number(form.amount),
      type: form.type,
      category: form.category,
      transaction_date: form.transaction_date,
      notes: form.notes.trim() || null
    }

    let result

    if (editingId) {
      result = await supabase
        .from('transactions')
        .update(transactionData)
        .eq('id', editingId)
        .eq('user_id', user.id)
    } else {
      result = await supabase
        .from('transactions')
        .insert(transactionData)
    }

    setSaving(false)

    if (result.error) {
      setError(result.error.message)
      return
    }

    resetForm()
    await fetchTransactions()
  }

  function handleEdit(transaction) {
    setForm({
      title: transaction.title,
      amount: String(transaction.amount),
      type: transaction.type,
      category: transaction.category || 'Other',
      transaction_date: transaction.transaction_date,
      notes: transaction.notes || ''
    })

    setEditingId(transaction.id)
    setShowForm(true)
  }

  async function handleDelete(id) {
    const confirmed = window.confirm(
      'Are you sure you want to delete this transaction?'
    )

    if (!confirmed) return

    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      setError('Please log in again.')
      return
    }

    const { error: deleteError } = await supabase
      .from('transactions')
      .delete()
      .eq('id', id)
      .eq('user_id', user.id)

    if (deleteError) {
      setError(deleteError.message)
      return
    }

    await fetchTransactions()
  }

  const filteredTransactions = transactions.filter((transaction) => {
    if (filter === 'all') return true
    return transaction.type === filter
  })

  const formatCurrency = (amount) =>
    Number(amount).toLocaleString('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 2
    })

  return (
    <section className="page transactions-page">

      <div className="section-heading">
        <div>
          <h2>Transactions</h2>
          <p>Manage all your income and expenses.</p>
        </div>

        <button
          className="add-button"
          onClick={() => {
            resetForm()
            setShowForm(true)
          }}
        >
          + Add Transaction
        </button>
      </div>

      {showForm && (
        <div className="transaction-form-card">
          <div className="transaction-form-heading">
            <h3>{editingId ? 'Edit Transaction' : 'New Transaction'}</h3>

            <button type="button" onClick={resetForm}>
              ✕
            </button>
          </div>

          <form onSubmit={handleSubmit} className="transaction-form">

            <label>Transaction Title</label>
            <input
              name="title"
              value={form.title}
              onChange={handleChange}
              placeholder="e.g. Monthly groceries"
              required
            />

            <label>Amount (₹)</label>
            <input
              name="amount"
              type="number"
              min="0.01"
              step="0.01"
              value={form.amount}
              onChange={handleChange}
              placeholder="Enter amount"
              required
            />

            <label>Transaction Type</label>
            <select
              name="type"
              value={form.type}
              onChange={handleChange}
            >
              <option value="expense">Expense</option>
              <option value="income">Income</option>
            </select>

            <label>Category</label>
            <select
              name="category"
              value={form.category}
              onChange={handleChange}
            >
              {[
                'Salary',
                'Food',
                'Rent',
                'Shopping',
                'Transport',
                'Bills',
                'Entertainment',
                'Health',
                'Education',
                'Travel',
                'Other'
              ].map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>

            <label>Date</label>
            <input
              name="transaction_date"
              type="date"
              value={form.transaction_date}
              onChange={handleChange}
              required
            />

            <label>Notes (Optional)</label>
            <textarea
              name="notes"
              value={form.notes}
              onChange={handleChange}
              placeholder="Add a note..."
              rows="3"
            />

            {error && <p className="auth-error">{error}</p>}

            <div className="transaction-form-actions">
              <button
                type="button"
                className="cancel-button"
                onClick={resetForm}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="add-button"
                disabled={saving}
              >
                {saving
                  ? 'Saving...'
                  : editingId
                    ? 'Update Transaction'
                    : 'Save Transaction'}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="transaction-toolbar">
        <h3>Transaction History</h3>

        <select
          value={filter}
          onChange={(event) => setFilter(event.target.value)}
        >
          <option value="all">All Transactions</option>
          <option value="income">Income</option>
          <option value="expense">Expenses</option>
        </select>
      </div>

      {error && !showForm && (
        <p className="auth-error">{error}</p>
      )}

      {loading ? (
        <p>Loading transactions...</p>
      ) : filteredTransactions.length === 0 ? (
        <div className="transactions-empty">
          <h3>No transactions yet</h3>
          <p>Your transactions will appear here once you add them.</p>
        </div>
      ) : (
        <div className="transactions-list">
          {filteredTransactions.map((transaction) => (
            <div className="transaction-item" key={transaction.id}>

              <div
                className={`transaction-icon ${
                  transaction.type === 'income'
                    ? 'income-icon'
                    : 'expense-icon'
                }`}
              >
                {transaction.type === 'income' ? '↙' : '↗'}
              </div>

              <div className="transaction-details">
                <strong>{transaction.title}</strong>

                <span>
                  {transaction.category} · {transaction.transaction_date}
                </span>

                {transaction.notes && (
                  <p className="transaction-notes">
                    {transaction.notes}
                  </p>
                )}
              </div>

              <strong
                className={
                  transaction.type === 'income'
                    ? 'transaction-income'
                    : 'transaction-expense'
                }
              >
                {transaction.type === 'income' ? '+' : '-'}
                {formatCurrency(transaction.amount)}
              </strong>

              <div className="transaction-actions">
                <button onClick={() => handleEdit(transaction)}>
                  Edit
                </button>

                <button onClick={() => handleDelete(transaction.id)}>
                  Delete
                </button>
              </div>

            </div>
          ))}
        </div>
      )}

    </section>
  )
}

export default Transactions
