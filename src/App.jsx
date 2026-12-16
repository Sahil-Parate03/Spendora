
import { useCallback, useEffect, useState } from 'react'
import { Routes, Route, Navigate, Link } from 'react-router-dom'

import Sidebar from './components/Sidebar'
import Header from './components/Header'
import SummaryCard from './components/SummaryCard'
import SpendingChart from './components/SpendingChart'
import TransitionProvider from './components/TransitionProvider'
import ProtectedRoute from './components/ProtectedRoute'

import Landing from './pages/Landing'
import Login from './pages/Login'
import Signup from './pages/Signup'
import Onboarding from './pages/Onboarding'
import Transactions from './pages/Transactions'
import Analytics from './pages/Analytics'
import Categories from './pages/Categories'
import Settings from './pages/Settings'

import { supabase } from './supabaseClient'
import './App.css'

function Dashboard() {
  const [transactions, setTransactions] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const fetchTransactions = useCallback(async () => {
    setError('')

    const { data: { user }, error: authError } =
      await supabase.auth.getUser()

    if (authError || !user) {
      setError('Please log in to view your finances.')
      setLoading(false)
      return
    }

    const { data, error: transactionError } = await supabase
      .from('transactions')
      .select('id, title, amount, type, category, transaction_date, notes')
      .eq('user_id', user.id)
      .order('transaction_date', { ascending: false })
      .order('created_at', { ascending: false })

    if (transactionError) {
      setError(transactionError.message)
      setLoading(false)
      return
    }

    setTransactions(data || [])
    setLoading(false)
  }, [])

  useEffect(() => {
    fetchTransactions()

    function handleWindowFocus() {
      fetchTransactions()
    }

    function handleVisibilityChange() {
      if (document.visibilityState === 'visible') {
        fetchTransactions()
      }
    }

    window.addEventListener('focus', handleWindowFocus)
    document.addEventListener('visibilitychange', handleVisibilityChange)

    return () => {
      window.removeEventListener('focus', handleWindowFocus)
      document.removeEventListener('visibilitychange', handleVisibilityChange)
    }
  }, [fetchTransactions])

  const now = new Date()
  const currentMonth = now.getMonth()
  const currentYear = now.getFullYear()

  const currentMonthTransactions = transactions.filter((transaction) => {
    const date = new Date(transaction.transaction_date + 'T00:00:00')

    return (
      date.getMonth() === currentMonth &&
      date.getFullYear() === currentYear
    )
  })

  const totalIncome = currentMonthTransactions
    .filter((transaction) => transaction.type === 'income')
    .reduce((total, transaction) => total + Number(transaction.amount), 0)

  const totalExpenses = currentMonthTransactions
    .filter((transaction) => transaction.type === 'expense')
    .reduce((total, transaction) => total + Number(transaction.amount), 0)

  const totalBalance = transactions.reduce((balance, transaction) => {
    return balance + (
      transaction.type === 'income'
        ? Number(transaction.amount)
        : -Number(transaction.amount)
    )
  }, 0)

  const recentTransactions = transactions.slice(0, 5)

  const formatCurrency = (amount) =>
    Number(amount).toLocaleString('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 2
    })

  const formatDate = (date) =>
    new Date(date + 'T00:00:00').toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    })

  return (
    <section className="dashboard">
      <div className="section-heading">
        <div>
          <h2>Dashboard Overview</h2>
          <p>Your financial journey starts here.</p>
        </div>
      </div>

      {loading ? (
        <p>Loading your financial data...</p>
      ) : error ? (
        <p className="auth-error">{error}</p>
      ) : (
        <>
          <div className="summary-cards">
            <SummaryCard
              title="Total Balance"
              amount={formatCurrency(totalBalance)}
              description="All-time balance"
              type="balance-card"
            />

            <SummaryCard
              title="Total Income"
              amount={formatCurrency(totalIncome)}
              description="This month"
              type="income-card"
            />

            <SummaryCard
              title="Total Expenses"
              amount={formatCurrency(totalExpenses)}
              description="This month"
              type="expense-card"
            />
          </div>

          <div className="dashboard-charts">
            <SpendingChart />
          </div>

          <div className="recent-transactions">
            <div className="recent-transactions-header">
              <div>
                <h3>Recent Transactions</h3>
                <p>Your latest financial activities.</p>
              </div>

              <Link to="/transactions">View All</Link>
            </div>

            {recentTransactions.length === 0 ? (
              <p className="empty-transactions">
                No transactions yet. Start by adding your first transaction.
              </p>
            ) : (
              <div className="recent-transactions-list">
                {recentTransactions.map((transaction) => (
                  <div className="recent-transaction-item" key={transaction.id}>
                    <div className={`recent-transaction-icon ${
                      transaction.type === 'income'
                        ? 'income-icon'
                        : 'expense-icon'
                    }`}>
                      {transaction.type === 'income' ? '↙' : '↗'}
                    </div>

                    <div className="recent-transaction-details">
                      <strong>{transaction.title}</strong>
                      <span>
                        {transaction.category || 'Other'} · {formatDate(transaction.transaction_date)}
                      </span>
                    </div>

                    <strong className={
                      transaction.type === 'income'
                        ? 'transaction-income'
                        : 'transaction-expense'
                    }>
                      {transaction.type === 'income' ? '+' : '-'}
                      {formatCurrency(transaction.amount)}
                    </strong>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </section>
  )
}

function Layout({ children }) {
  return (
    <div className="app">
      <Sidebar />

      <main className="main-content">
        <Header />
        {children}
      </main>
    </div>
  )
}

function App() {
  return (
    <TransitionProvider>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />

        <Route
          path="/onboarding"
          element={
            <ProtectedRoute requireOnboarding>
              <Onboarding />
            </ProtectedRoute>
          }
        />

        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Layout><Dashboard /></Layout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/transactions"
          element={
            <ProtectedRoute>
              <Layout><Transactions /></Layout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/analytics"
          element={
            <ProtectedRoute>
              <Layout><Analytics /></Layout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/categories"
          element={
            <ProtectedRoute>
              <Layout><Categories /></Layout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/settings"
          element={
            <ProtectedRoute>
              <Layout><Settings /></Layout>
            </ProtectedRoute>
          }
        />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </TransitionProvider>
  )
}

export default App
