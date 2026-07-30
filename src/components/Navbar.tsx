import React, { useEffect, useRef } from 'react';
import { Link, useSearchParams } from 'react-router-dom';

/* Floating particles injected into body once */
function initParticles() {
  if (document.querySelector('.bg-particles')) return;
  const container = document.createElement('div');
  container.className = 'bg-particles';
  for (let i = 0; i < 18; i++) {
    const span = document.createElement('span');
    const size = Math.random() * 3 + 1;
    span.style.cssText = `
      width: ${size}px;
      height: ${size}px;
      left: ${Math.random() * 100}%;
      animation-duration: ${Math.random() * 18 + 12}s;
      animation-delay: ${Math.random() * 12}s;
      opacity: ${Math.random() * 0.5 + 0.1};
    `;
    container.appendChild(span);
  }
  document.body.prepend(container);
}

const Navbar: React.FC = () => {
  const [searchParams] = useSearchParams();
  const currentTab = searchParams.get('tab') || 'live';
  const isCreatePage = typeof window !== 'undefined' && window.location.pathname.includes('create');
  const initialized = useRef(false);

  useEffect(() => {
    if (!initialized.current) {
      initParticles();
      initialized.current = true;
    }
  }, []);

  return (
    <nav className="navbar">
      <div className="container nav-container">
        {/* Logo */}
        <Link to="/" className="nav-logo">
          <span className="logo-icon">🏏</span>
          <span className="logo-text">Cric07</span>
        </Link>

        {/* Nav Links */}
        <div className="nav-links">
          <Link
            to="/?tab=live"
            className={`nav-link ${currentTab === 'live' && !isCreatePage ? 'active' : ''}`}
          >
            🔴 Live
          </Link>
          <Link
            to="/?tab=upcoming"
            className={`nav-link ${currentTab === 'upcoming' && !isCreatePage ? 'active' : ''}`}
          >
            Upcoming
          </Link>
          <Link
            to="/?tab=results"
            className={`nav-link ${currentTab === 'results' && !isCreatePage ? 'active' : ''}`}
          >
            Results
          </Link>

          {/* CTA */}
          <Link to="/create-match" className="nav-link-cta">
            + Create Match
          </Link>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
