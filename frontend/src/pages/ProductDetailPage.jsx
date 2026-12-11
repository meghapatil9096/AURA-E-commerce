import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { fetchPublicProduct } from '../services/api';

const FALLBACK_IMG = 'https://placehold.co/800x600/e2e8f0/475569?text=No+Image';

export default function ProductDetailPage({
  cartCount,
  onOpenCart,
  onAddToCart,
  user,
  onUserLogout,
  stockVersion,
}) {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    setError('');
    fetchPublicProduct(id)
      .then(setProduct)
      .catch((err) => setError(err.message || 'Product not found'))
      .finally(() => setLoading(false));
  }, [id, stockVersion]);

  return (
    <div className="page">
      <Navbar
        cartCount={cartCount}
        onOpenCart={onOpenCart}
        user={user}
        onUserLogout={onUserLogout}
      />

      <main className="container main-content">
        <Link to="/" className="back-link">
          ← Back to Storefront
        </Link>

        {loading && <p className="muted">Loading product details...</p>}
        {error && <div className="alert alert-error">{error}</div>}

        {product && (
          <div className="detail-layout">
            <div className="detail-media">
              <img
                src={product.imageUrl || FALLBACK_IMG}
                alt={product.name}
                onError={(e) => {
                  e.currentTarget.src = FALLBACK_IMG;
                }}
              />
            </div>

            <div className="detail-info">
              <span className="category-pill">{product.category}</span>
              <h1>{product.name}</h1>
              <div className="detail-price">${Number(product.price).toFixed(2)}</div>
              <p className="detail-desc">{product.description}</p>

              <div className="detail-meta">
                <span className={`stock ${product.stock > 0 ? 'in-stock' : 'out-stock'}`}>
                  {product.stock > 0 ? `${product.stock} units available` : 'Currently out of stock'}
                </span>
              </div>

              <button
                type="button"
                className="btn btn-primary btn-lg"
                disabled={product.stock <= 0}
                onClick={() => onAddToCart(product)}
              >
                {product.stock > 0 ? 'Add to Shopping Bag' : 'Out of Stock'}
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
