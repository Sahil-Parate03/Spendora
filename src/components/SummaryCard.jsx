
function SummaryCard({ title, amount, description, type }) {
  return (
    <div className={`summary-card ${type}`}>
      <p>{title}</p>
      <h3>{amount}</h3>
      <span>{description}</span>
    </div>
  )
}

export default SummaryCard
