
function PageTransition() {
  return (
    <div className="page-transition">
      <div className="transition-brand">
        <h1>Spendora<span>.</span></h1>
        <p>Making every rupee count.</p>
      </div>

      <div className="transition-graph">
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
    </div>
  )
}

export default PageTransition
