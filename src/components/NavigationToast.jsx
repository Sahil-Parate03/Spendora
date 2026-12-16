
import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'

function NavigationToast() {
  const location = useLocation()
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    setVisible(true)

    const timer = setTimeout(() => {
      setVisible(false)
    }, 2000)

    return () => clearTimeout(timer)
  }, [location.pathname])

  if (!visible) return null

  return (
    <div className="navigation-toast">
      <div className="toast-graph">
        <svg viewBox="0 0 100 45">
          <path
            d="M4 38 L24 30 L40 33 L58 17 L72 21 L94 5"
            fill="none"
            stroke="#a5edba"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="graph-line"
          />
        </svg>
      </div>

      <div className="toast-text">
        <strong>SPENDORA</strong>
        <span>Growing your finances...</span>
      </div>
    </div>
  )
}

export default NavigationToast
