
import { useEffect, useState } from 'react'
import { supabase } from '../supabaseClient'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Tooltip,
  Legend
} from 'chart.js'
import { Bar, Doughnut } from 'react-chartjs-2'

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Tooltip,
  Legend
)

function Analytics() {
  const [transactions, setTransactions] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    async function fetchTransactions() {
      const { data: { user } } = await supabase.auth.getUser()

      if (!user) {
        setError('Please log in to view analytics.')
        setLoading(false)
        return
      }

      const { data, error } = await supabase
        .from('transactions')
        .select('amount, type, category, transaction_date')
        .eq('user_id', user.id)
        .order('transaction_date', { ascending: true })

      if (error) {
        setError(error.message)
      } else {
        setTransactions(data || [])
      }

      setLoading(false)
    }

    fetchTransactions()
  }, [])

  const now = new Date()
  const currentMonth = now.getMonth()
  const currentYear = now.getFullYear()

  const currentMonthTransactions = transactions.filter((item) => {
    const date = new Date(item.transaction_date + 'T00:00:00')
    return date.getMonth() === currentMonth &&
      date.getFullYear() === currentYear
  })

  const income = currentMonthTransactions
    .filter(item => item.type === 'income')
    .reduce((sum, item) => sum + Number(item.amount), 0)

  const expenses = currentMonthTransactions
    .filter(item => item.type === 'expense')
    .reduce((sum, item) => sum + Number(item.amount), 0)

  const savings = income - expenses

  const formatCurrency = (amount) =>
    Number(amount).toLocaleString('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    })

  // Monthly income and expense data
  const monthlyData = Array.from({ length: 6 }, (_, index) => {
    const date = new Date(currentYear, currentMonth - 5 + index, 1)

    const monthTransactions = transactions.filter((item) => {
      const transactionDate = new Date(
        item.transaction_date + 'T00:00:00'
      )

      return transactionDate.getMonth() === date.getMonth() &&
        transactionDate.getFullYear() === date.getFullYear()
    })

    return {
      month: date.toLocaleDateString('en-IN', { month: 'short' }),
      income: monthTransactions
        .filter(item => item.type === 'income')
        .reduce((sum, item) => sum + Number(item.amount), 0),
      expenses: monthTransactions
        .filter(item => item.type === 'expense')
        .reduce((sum, item) => sum + Number(item.amount), 0)
    }
  })

  // Category-wise expenses for current month
  const categoryTotals = {}

  currentMonthTransactions
    .filter(item => item.type === 'expense')
    .forEach(item => {
      const category = item.category || 'Other'
      categoryTotals[category] =
        (categoryTotals[category] || 0) + Number(item.amount)
    })

  const categoryEntries = Object.entries(categoryTotals)
    .sort((a, b) => b[1] - a[1])

  const highestCategory = categoryEntries[0]

  const barData = {
    labels: monthlyData.map(item => item.month),
    datasets: [
      {
        label: 'Income',
        data: monthlyData.map(item => item.income),
        backgroundColor: '#438b68',
        borderRadius: 7
      },
      {
        label: 'Expenses',
        data: monthlyData.map(item => item.expenses),
        backgroundColor: '#e9a095',
        borderRadius: 7
      }
    ]
  }

  const doughnutData = {
    labels: categoryEntries.map(item => item[0]),
    datasets: [{
      data: categoryEntries.map(item => item[1]),
      backgroundColor: [
        '#194b39',
        '#438b68',
        '#8eb89b',
        '#c4d9c7',
        '#e9a095',
        '#e6c58c',
        '#8b9bb4',
        '#a8a1c5'
      ],
      borderWidth: 0
    }]
  }

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          usePointStyle: true,
          padding: 20
        }
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: {
          callback: value => '₹' + value.toLocaleString('en-IN')
        }
      }
    }
  }

  if (loading) {
    return <section className="page"><p>Loading analytics...</p></section>
  }

  if (error) {
    return <section className="page"><p className="auth-error">{error}</p></section>
  }

  return (
    <section className="page analytics-page">
      <div className="section-heading">
        <div>
          <h2>Financial Analytics</h2>
          <p>Understand your spending habits and financial progress.</p>
        </div>
      </div>

      <div className="analytics-summary">
        <div className="analytics-card">
          <span>Monthly Income</span>
          <h3>{formatCurrency(income)}</h3>
          <p>This month</p>
        </div>

        <div className="analytics-card expense-analytics">
          <span>Monthly Expenses</span>
          <h3>{formatCurrency(expenses)}</h3>
          <p>This month</p>
        </div>

        <div className="analytics-card savings-analytics">
          <span>Monthly Savings</span>
          <h3>{formatCurrency(savings)}</h3>
          <p>{savings >= 0 ? 'Positive savings' : 'Spending exceeds income'}</p>
        </div>
      </div>

      <div className="analytics-chart-card">
        <h3>Income vs Expenses</h3>
        <p>Monthly comparison · Last 6 months</p>
        <div className="analytics-bar-chart">
          <Bar data={barData} options={chartOptions} />
        </div>
      </div>

      <div className="analytics-bottom-grid">
        <div className="analytics-chart-card">
          <h3>Category-wise Spending</h3>
          <p>Expense distribution · This month</p>

          {categoryEntries.length === 0 ? (
            <p className="analytics-empty">No expenses recorded this month.</p>
          ) : (
            <>
              <div className="analytics-doughnut-chart">
                <Doughnut
                  data={doughnutData}
                  options={{ responsive: true, maintainAspectRatio: false }}
                />
              </div>

              <div className="category-breakdown">
                {categoryEntries.map(([name, value]) => (
                  <div className="category-breakdown-item" key={name}>
                    <strong>{name}</strong>
                    <span>{formatCurrency(value)}</span>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>

        <div className="analytics-chart-card spending-insight">
          <h3>Spending Insights</h3>
          <p>Your monthly spending highlights.</p>

          <div className="insight-item">
            <span>Highest Spending Category</span>
            <strong>{highestCategory ? highestCategory[0] : 'No data yet'}</strong>
            <p>
              {highestCategory
                ? formatCurrency(highestCategory[1])
                : 'Add expenses to see insights.'}
            </p>
          </div>

          <div className="insight-item">
            <span>Total Transactions</span>
            <strong>{currentMonthTransactions.length}</strong>
            <p>Recorded this month</p>
          </div>

          <div className="insight-item">
            <span>Savings Rate</span>
            <strong>
              {income > 0
                ? `${((savings / income) * 100).toFixed(1)}%`
                : '—'}
            </strong>
            <p>Based on this month's income</p>
          </div>
        </div>
      </div>
    </section>
  )
}

export default Analytics
