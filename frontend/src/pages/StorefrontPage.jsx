import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import CategoryCombobox from '../components/CategoryCombobox';
import Navbar from '../components/Navbar';
import { fetchCategories, fetchPublicProducts } from '../services/api';

const FALLBACK_IMG = 'https://placehold.co/600x450/e2e8f0/475569?text=No+Image';

export default function StorefrontPage({
  cartCount,
  onOpenCart,
  onAddToCart,
  user,
  onUserLogout,
  stockVersion,
}) {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [categoryInput, setCategoryInput] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchCategories()
      .then((cats) => setCategories(['All', ...(cats || [])]))
      .catch(() => setCategories(['All']));
  }, [stockVersion]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError('');

    const timer = setTimeout(() => {
      fetchPublicProducts({ category: selectedCategory, search })
        .then((data) => {
          if (!cancelled) setProducts(data || []);
        })
        .catch((err) => {
          if (!cancelled) setError(err.message || 'Unable to load products.');
        })
        .finally(() => {
          if (!cancelled) setLoading(false);
        });
    }, 180);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [selectedCategory, search, stockVersion]);

  return (
    <div className="page">
      <Navbar
        search={search}
        onSearchChange={setSearch}
        cartCount={cartCount}
        onOpenCart={onOpenCart}
        user={user}
        onUserLogout={onUserLogout}
      />

      <main className="container main-content">
        <section className="hero">
          <div>
            <p className="eyebrow">Curated Essentials</p>
            <h1>Thoughtfully designed goods for everyday living.</h1>
            <p className="hero-sub">
              Explore our latest collection of audio, workspace, and lifestyle products.
            </p>
          </div>
        </section>

        <section className="filter-bar storefront-filter" aria-label="Product categories">
          <div className="category-search-wrap">
            <CategoryCombobox
              value={categoryInput}
              onChange={(val) => {
                if (!val.trim() || val.trim().toLowerCase() === 'all') {
                  setCategoryInput('');
                  setSelectedCategory('All');
                  setSearch('');
                  return;
                }
                setCategoryInput(val);
                const match = categories.find(
                  (c) => c.toLowerCase() === val.trim().toLowerCase()
                );
                if (match) {
                  setSelectedCategory(match);
                  setSearch('');
                }
              }}
              categories={categories}
              placeholder="Search or select category (All)..."
              allowCreate={false}
              required={false}
            />
          </div>
          {selectedCategory !== 'All' && (
            <button
              type="button"
              className="pill"
              onClick={() => {
                setSelectedCategory('All');
                setCategoryInput('');
              }}
            >
              Category: {selectedCategory} ✕
            </button>
          )}
          {search.trim() && (
            <button
              type="button"
              className="pill"
              onClick={() => setSearch('')}
            >
              Search: &ldquo;{search.trim()}&rdquo; ✕
            </button>
          )}
        </section>

        {error && <div className="alert alert-error">{error}</div>}

        {loading ? (
          <div className="grid">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div key={idx} className="card skeleton-card" />
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="empty-state">
            <h2>No products found</h2>
            <p className="muted">
              {search.trim() && selectedCategory !== 'All'
                ? `No products matched "${search.trim()}" in ${selectedCategory}.`
                : 'Try adjusting your search or category filter.'}
            </p>
            {(search.trim() || selectedCategory !== 'All') && (
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => {
                  setSearch('');
                  setSelectedCategory('All');
                  setCategoryInput('');
                }}
              >
                Reset Filters
              </button>
            )}
          </div>
        ) : (
          <section className="grid">
            {products.map((product) => (
              <article key={product.id} className="card product-card">
                <Link to={`/products/${product.id}`} className="card-media">
                  <img
                    src={product.imageUrl || FALLBACK_IMG}
                    alt={product.name}
                    loading="lazy"
                    onError={(e) => {
                      e.currentTarget.src = FALLBACK_IMG;
                    }}
                  />
                  <span className="category-tag">{product.category}</span>
                </Link>

                <div className="card-body">
                  <div className="card-title-row">
                    <Link to={`/products/${product.id}`} className="card-title">
                      {product.name}
                    </Link>
                    <span className="price">${Number(product.price).toFixed(2)}</span>
                  </div>

                  <p className="card-desc">{product.description}</p>

                  <div className="card-footer">
                    <span className={`stock ${product.stock > 0 ? 'in-stock' : 'out-stock'}`}>
                      {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
                    </span>
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      disabled={product.stock <= 0}
                      onClick={() => onAddToCart(product)}
                    >
                      {product.stock > 0 ? 'Add to Bag' : 'Sold Out'}
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </section>
        )}
      </main>
    </div>
  );
}
