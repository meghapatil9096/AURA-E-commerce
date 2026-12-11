import { Link } from 'react-router-dom';

export default function Navbar({
  search,
  onSearchChange,
  cartCount,
  onOpenCart,
  user,
  onUserLogout,
}) {
  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="brand">
          <span className="brand-mark">A</span>
          <span>AURA</span>
        </Link>

        {onSearchChange && (
          <div className="search-wrap">
            <input
              type="search"
              className="search-input"
              placeholder="Search products..."
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              aria-label="Search products"
            />
          </div>
        )}

        <div className="navbar-actions">
          {user ? (
            <div className="user-menu">
              <span className="user-greeting">Hi, {user.name}</span>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={onUserLogout}
              >
                Sign Out
              </button>
            </div>
          ) : (
            <Link to="/login" className="btn btn-secondary btn-sm">
              Sign In
            </Link>
          )}

          <button type="button" className="cart-btn" onClick={onOpenCart}>
            <span>Bag</span>
            <span className="cart-badge">{cartCount}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
