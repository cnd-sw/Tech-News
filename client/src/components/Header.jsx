import './Header.css'

function Header() {
  return (
    <header className="header">
      <div className="header-content">
        <div className="logo">
          <span className="logo-icon">📰</span>
          <span className="logo-text">Tech News</span>
        </div>
        <nav className="nav">
          <a href="https://github.com" target="_blank" rel="noopener noreferrer" className="nav-link">
            About
          </a>
        </nav>
      </div>
    </header>
  )
}

export default Header

