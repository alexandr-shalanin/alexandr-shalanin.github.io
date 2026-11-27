import './Navbar.css'

/**
 * Minimal portfolio header. The identity lockup is rendered once by BrandMark
 * (fixed, z-index 60) and occupies the reserved slot on the left; the right
 * side is intentionally empty for future navigation.
 */
export function Navbar() {
  return (
    <header className="portfolio-navbar">
      <div className="portfolio-navbar__inner">
        <div className="portfolio-navbar__brand-anchor" aria-hidden="true" />
        <div className="portfolio-navbar__right" data-portfolio-nav-right>
          {/*
            Zero-size compatibility target for the finished intro timeline,
            which expects at least one nav item before revealing the header.
          */}
          <span
            className="portfolio-navbar__intro-anchor"
            data-portfolio-nav-item
            aria-hidden="true"
          />
        </div>
      </div>
    </header>
  )
}

export default Navbar
