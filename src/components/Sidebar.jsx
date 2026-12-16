
import { NavLink } from 'react-router-dom'
import { supabase } from '../supabaseClient'
import { useTransitionNavigate } from './TransitionProvider'

function Sidebar() {
  const navigateWithTransition = useTransitionNavigate()

  async function handleLogout() {
    const { error } = await supabase.auth.signOut()

    if (error) {
      alert(error.message)
      return
    }

    navigateWithTransition('/')
  }

  return (
    <aside className="sidebar">
      <div className="brand">
        <h2>Spendora</h2>
        <p>Smart Expense Tracker</p>
      </div>

      <nav className="navigation">
        <NavLink to="/dashboard">Dashboard</NavLink>
        <NavLink to="/transactions">Transactions</NavLink>
        <NavLink to="/analytics">Analytics</NavLink>
        <NavLink to="/categories">Categories</NavLink>
        <NavLink to="/settings">Settings</NavLink>
      </nav>

      <div className="sidebar-footer">
        <p>Manage your money better.</p>

        <button className="logout-button" onClick={handleLogout}>
          ↪ Logout
        </button>
      </div>
    </aside>
  )
}

export default Sidebar
