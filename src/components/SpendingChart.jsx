
import { useEffect, useState } from 'react'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Tooltip
} from 'chart.js'
import { Bar } from 'react-chartjs-2'
import { supabase } from '../supabaseClient'

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Tooltip
)

function SpendingChart() {
  const [monthlyExpenses, setMonthlyExpenses] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    async function fetchExpenses() {
      const { data: { user }, error: authError } =
        await supabase.auth.getUser()

      if (authError || !user) {
        setError('Please log in to view your spending.')
        setLoading(false)
        return
      }

      const today = new Date()

      const months = Array.from({ length: 6 }, (_, index) => {
        const date = new Date(
          today.getFullYear(),
          today.getMonth() - 5 + index,
          1
        )

        return {
          year: date.getFullYear(),
          month: date.getMonth(),
          label: date.toLocaleDateString('en-IN', {
            month: 'short'
          }),
          amount: 0
        }
      })

      const firstMonth = new Date(
        today.getFullYear(),
        today.getMonth() - 5,
        1
      )

      const startDate = [
        firstMonth.getFullYear(),
        String(firstMonth.getMonth() + 1).padStart(2, '0'),
        '01'
      ].join('-')

      const { data, error: transactionError } = await supabase
        .from('transactions')
        .select('amount, transaction_date')
        .eq('user_id', user.id)
        .eq('type', 'expense')
        .gte('transaction_date', startDate)

      if (transactionError) {
        setError(transactionError.message)
        setLoading(false)
        return
      }

      data.forEach((transaction) => {
        const date = new Date(
          transaction.transaction_date + 'T00:00:00'
        )

        const matchingMonth = months.find(
          (month) =>
            month.year === date.getFullYear() &&
            month.month === date.getMonth()
        )

        if (matchingMonth) {
          matchingMonth.amount += Number(transaction.amount)
        }
      })

      setMonthlyExpenses(months)
      setLoading(false)
    }

    fetchExpenses()
  }, [])

  const data = {
    labels: monthlyExpenses.map((month) => month.label),
    datasets: [
      {
        label: 'Expenses',
        data: monthlyExpenses.map((month) => month.amount),
        backgroundColor: '#739783',
        borderRadius: 8,
        barThickness: 28
      }
    ]
  }

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false
      },
      tooltip: {
        callbacks: {
          label: (context) =>
            'Expenses: ' +
            Number(context.raw).toLocaleString('en-IN', {
              style: 'currency',
              currency: 'INR',
              maximumFractionDigits: 2
            })
        }
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        grid: {
          color: '#eae9e3'
        },
        ticks: {
          callback: (value) => '₹' + value.toLocaleString('en-IN')
        }
      },
      x: {
        grid: {
          display: false
        }
      }
    }
  }

  return (
    <div className="chart-card">
      <h3>Spending Overview</h3>

      {loading ? (
        <p>Loading your spending data...</p>
      ) : error ? (
        <p className="auth-error">{error}</p>
      ) : (
        <>
          {monthlyExpenses.every((month) => month.amount === 0) && (
            <p className="chart-empty-message">
              No expenses recorded yet. Your spending chart will
              appear here when you add expenses.
            </p>
          )}

          <div className="chart-container">
            <Bar data={data} options={options} />
          </div>
        </>
      )}
    </div>
  )
}

export default SpendingChart
