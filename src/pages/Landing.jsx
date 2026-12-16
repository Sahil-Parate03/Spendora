
function Landing() {
  return (
    <div className="landing-page dark-landing">

      <nav className="landing-nav">
        <h2>Spendora<span>.</span></h2>
        <div className="landing-links">
          <a href="#features">Features</a>
          <a href="#how-it-works">How It Works</a>
          <a href="#about">About</a>
          <a href="/login">Login</a>
          <a href="/signup" className="nav-button">Get Started</a>
        </div>
      </nav>

      <section className="hero">
        <p className="hero-tag">↗ SMART EXPENSE TRACKER</p>

        <h1>
          Take control of your
          <br />
          <span>financial future.</span>
        </h1>

        <p className="hero-description">
          Track your expenses, understand your spending habits
          and manage your money — all in one place.
        </p>

        <div className="hero-actions">
          <a href="/signup" className="hero-button">
            Get Started Free →
          </a>
          <a href="#features" className="secondary-button">
            View Features
          </a>
        </div>

        <div className="hero-glow"></div>

        <div className="hero-highlights">
          <div><span>◈</span>Track Expenses</div>
          <div><span>▥</span>Analyse Spending</div>
          <div><span>◎</span>Build Savings</div>
        </div>
      </section>

      <section className="landing-features" id="features">
        <p>BUILT FOR BETTER MONEY HABITS</p>
        <h2>Everything your money needs.</h2>

        <div className="feature-grid">
          <div className="feature-card">
            <span>01</span>
            <h3>Track Expenses</h3>
            <p>Keep track of where your money goes.</p>
          </div>

          <div className="feature-card">
            <span>02</span>
            <h3>Smart Analytics</h3>
            <p>Understand your spending through insights.</p>
          </div>

          <div className="feature-card">
            <span>03</span>
            <h3>Manage Income</h3>
            <p>Monitor your income and financial progress.</p>
          </div>
        </div>
      </section>

      <section className="how-it-works" id="how-it-works">
        <p>GET STARTED IN THREE SIMPLE STEPS</p>
        <h2>Managing money made simple.</h2>

        <div className="steps-grid">
          <div>
            <span>01</span>
            <h3>Create your account</h3>
            <p>Sign up and set up your personal finance dashboard.</p>
          </div>

          <div>
            <span>02</span>
            <h3>Add your transactions</h3>
            <p>Record income and expenses or import sample transactions.</p>
          </div>

          <div>
            <span>03</span>
            <h3>Understand your money</h3>
            <p>Explore charts and insights to understand your spending.</p>
          </div>
        </div>
      </section>

      <section className="landing-about" id="about">
        <h2>Take control. One transaction at a time.</h2>
        <p>
          Spendora brings your financial activity together
          in one simple place, helping you make smarter
          decisions with your money.
        </p>
        <a href="/signup">Start your journey →</a>
      </section>

      <footer className="landing-footer">
        <h2>Spendora.</h2>
        <p>Manage money. Live better.</p>
        <span>© 2026 Spendora. All rights reserved.</span>
      </footer>

    </div>
  )
}

export default Landing
