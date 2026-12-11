import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import CategoryCombobox from '../components/CategoryCombobox';
import {
  clearAdminToken,
  createProduct,
  deleteProduct,
  fetchAdminCustomers,
  fetchAdminProducts,
  toggleProductVisibility,
  updateProduct,
} from '../services/api';

const EMPTY_FORM = {
  name: '',
  category: '',
  price: '',
  stock: '',
  imageUrl: '',
  description: '',
  active: true,
};

function formatDateTime(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleString();
}

export default function AdminDashboardPage() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('products');
  const [selectedCatalogCategory, setSelectedCatalogCategory] = useState(null);
  const [catalogSearch, setCatalogSearch] = useState('');
  const [products, setProducts] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [customersLoading, setCustomersLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  async function loadDashboard() {
    setLoading(true);
    setError('');
    try {
      const [productData, customerData] = await Promise.all([
        fetchAdminProducts(),
        fetchAdminCustomers(),
      ]);
      setProducts(productData || []);
      setCustomers(customerData || []);
    } catch (err) {
      if (err.status === 401 || err.status === 403) {
        navigate('/admin/login', { replace: true });
        return;
      }
      setError(err.message || 'Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  }

  async function refreshCustomers() {
    setCustomersLoading(true);
    setError('');
    try {
      const data = await fetchAdminCustomers();
      setCustomers(data || []);
    } catch (err) {
      if (err.status === 401 || err.status === 403) {
        navigate('/admin/login', { replace: true });
        return;
      }
      setError(err.message || 'Failed to refresh customers');
    } finally {
      setCustomersLoading(false);
    }
  }

  useEffect(() => {
    loadDashboard();
  }, []);

  function handleChange(e) {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  }

  function startEdit(product) {
    setEditingId(product.id);
    setForm({
      name: product.name,
      category: product.category,
      price: String(product.price),
      stock: String(product.stock),
      imageUrl: product.imageUrl || '',
      description: product.description,
      active: product.active,
    });
    setNotice('');
    setError('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function cancelEdit() {
    setEditingId(null);
    setForm(EMPTY_FORM);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    setError('');
    setNotice('');

    const payload = {
      name: form.name.trim(),
      category: form.category.trim(),
      price: Number(form.price),
      stock: Number(form.stock),
      imageUrl: form.imageUrl.trim() || null,
      description: form.description.trim(),
      active: form.active,
    };

    try {
      if (editingId) {
        const updated = await updateProduct(editingId, payload);
        setProducts((prev) => prev.map((p) => (p.id === editingId ? updated : p)));
        setNotice(`Updated "${updated.name}".`);
        cancelEdit();
      } else {
        const created = await createProduct(payload);
        setProducts((prev) => [created, ...prev]);
        setNotice(`Added "${created.name}" to catalog.`);
        setForm(EMPTY_FORM);
      }
    } catch (err) {
      if (err.status === 401 || err.status === 403) {
        navigate('/admin/login', { replace: true });
        return;
      }
      setError(err.message || 'Failed to save product');
    } finally {
      setSaving(false);
    }
  }

  async function handleToggle(id) {
    setError('');
    try {
      const updated = await toggleProductVisibility(id);
      setProducts((prev) => prev.map((p) => (p.id === id ? updated : p)));
    } catch (err) {
      setError(err.message || 'Failed to update visibility');
    }
  }

  async function handleDelete(product) {
    if (!window.confirm(`Delete "${product.name}"? This cannot be undone.`)) {
      return;
    }
    setError('');
    try {
      await deleteProduct(product.id);
      setProducts((prev) => prev.filter((p) => p.id !== product.id));
      if (editingId === product.id) cancelEdit();
      setNotice(`Deleted "${product.name}".`);
    } catch (err) {
      setError(err.message || 'Failed to delete product');
    }
  }

  function handleLogout() {
    clearAdminToken();
    navigate('/admin/login', { replace: true });
  }

  const activeProductsCount = products.filter((p) => p.active).length;
  const onlineCustomersCount = customers.filter((c) => c.online).length;
  const existingCategories = Array.from(
    new Set(products.map((p) => p.category).filter(Boolean))
  ).sort((a, b) => a.localeCompare(b));

  const catalogQuery = catalogSearch.trim().toLowerCase();

  const categoryGroups = existingCategories
    .map((cat) => {
      const items = products.filter(
        (p) => (p.category || '').toLowerCase() === cat.toLowerCase()
      );
      const previewImage = items.find((p) => p.imageUrl)?.imageUrl || null;
      return {
        category: cat,
        count: items.length,
        activeCount: items.filter((p) => p.active).length,
        totalStock: items.reduce((sum, p) => sum + Number(p.stock || 0), 0),
        previewImage,
      };
    })
    .filter(
      (g) => !catalogQuery || g.category.toLowerCase().includes(catalogQuery)
    );

  const visibleCatalogProducts = (
    selectedCatalogCategory === '__ALL__'
      ? products
      : selectedCatalogCategory
      ? products.filter(
          (p) =>
            (p.category || '').toLowerCase() ===
            selectedCatalogCategory.toLowerCase()
        )
      : []
  ).filter(
    (p) =>
      !catalogQuery ||
      p.name.toLowerCase().includes(catalogQuery) ||
      (p.category || '').toLowerCase().includes(catalogQuery)
  );

  return (
    <div className="page">
      <header className="navbar">
        <div className="container navbar-inner">
          <div className="brand">
            <span className="brand-mark">A</span>
            <span>AURA Admin</span>
          </div>

          <div className="admin-nav-actions">
            <Link to="/" className="btn btn-secondary btn-sm">
              View Storefront
            </Link>
            <button type="button" className="btn btn-secondary btn-sm" onClick={handleLogout}>
              Sign Out
            </button>
          </div>
        </div>
      </header>

      <main className="container main-content admin-layout">
        <section className="stats-row stats-row-4">
          <div className="stat-card">
            <span className="muted">Total Products</span>
            <strong>{products.length}</strong>
          </div>
          <div className="stat-card">
            <span className="muted">Visible to Users</span>
            <strong>{activeProductsCount}</strong>
          </div>
          <div className="stat-card">
            <span className="muted">Total Customers</span>
            <strong>{customers.length}</strong>
          </div>
          <div className="stat-card">
            <span className="muted">Active Online</span>
            <strong className="stat-online">
              <span className="presence-dot dot-online" />
              {onlineCustomersCount}
            </strong>
          </div>
        </section>

        <div className="admin-tabs">
          <button
            type="button"
            className={`admin-tab ${activeTab === 'products' ? 'admin-tab-active' : ''}`}
            onClick={() => setActiveTab('products')}
          >
            Products ({products.length})
          </button>
          <button
            type="button"
            className={`admin-tab ${activeTab === 'customers' ? 'admin-tab-active' : ''}`}
            onClick={() => setActiveTab('customers')}
          >
            Customers ({customers.length})
          </button>
        </div>

        {error && <div className="alert alert-error">{error}</div>}
        {notice && <div className="alert alert-success">{notice}</div>}

        {activeTab === 'products' ? (
          <div className="admin-grid">
            <section className="panel">
              <h2>{editingId ? 'Edit Product' : 'Add New Product'}</h2>
              <form onSubmit={handleSubmit} className="form-stack">
                <label className="field">
                  <span>Product Name</span>
                  <input
                    type="text"
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    placeholder="e.g. Studio Wireless Headphones"
                    required
                  />
                </label>

                <div className="field-row">
                  <label className="field">
                    <span>Category</span>
                    <CategoryCombobox
                      value={form.category}
                      onChange={(val) => setForm((prev) => ({ ...prev, category: val }))}
                      categories={existingCategories}
                      placeholder="Search or create category..."
                    />
                  </label>

                  <label className="field">
                    <span>Price ($)</span>
                    <input
                      type="number"
                      name="price"
                      step="0.01"
                      min="0.01"
                      value={form.price}
                      onChange={handleChange}
                      placeholder="99.99"
                      required
                    />
                  </label>

                  <label className="field">
                    <span>Stock</span>
                    <input
                      type="number"
                      name="stock"
                      min="0"
                      value={form.stock}
                      onChange={handleChange}
                      placeholder="20"
                      required
                    />
                  </label>
                </div>

                <label className="field">
                  <span>Image URL (optional)</span>
                  <input
                    type="url"
                    name="imageUrl"
                    value={form.imageUrl}
                    onChange={handleChange}
                    placeholder="https://images.unsplash.com/..."
                  />
                </label>

                <label className="field">
                  <span>Description</span>
                  <textarea
                    name="description"
                    rows="4"
                    value={form.description}
                    onChange={handleChange}
                    placeholder="Describe materials, dimensions, and key features..."
                    required
                  />
                </label>

                <label className="checkbox-field">
                  <input
                    type="checkbox"
                    name="active"
                    checked={form.active}
                    onChange={handleChange}
                  />
                  <span>Visible on user storefront</span>
                </label>

                <div className="form-actions">
                  <button type="submit" className="btn btn-primary" disabled={saving}>
                    {saving ? 'Saving...' : editingId ? 'Update Product' : 'Add Product'}
                  </button>
                  {editingId && (
                    <button type="button" className="btn btn-secondary" onClick={cancelEdit}>
                      Cancel
                    </button>
                  )}
                </div>
              </form>
            </section>

            <section className="panel">
              <div className="panel-header-row">
                <div>
                  <h2>
                    {selectedCatalogCategory === '__ALL__'
                      ? 'All Products'
                      : selectedCatalogCategory
                      ? `${selectedCatalogCategory} Catalog`
                      : 'Product Catalog'}
                  </h2>
                  <p className="panel-subtitle muted">
                    {selectedCatalogCategory
                      ? `${visibleCatalogProducts.length} product${visibleCatalogProducts.length === 1 ? '' : 's'} shown`
                      : `${categoryGroups.length} categor${categoryGroups.length === 1 ? 'y' : 'ies'} • Click any card to manage products`}
                  </p>
                </div>

                {products.length > 0 && (
                  <div className="catalog-toolbar">
                    <input
                      type="search"
                      className="catalog-search-input"
                      placeholder={
                        selectedCatalogCategory ? 'Filter products...' : 'Search categories...'
                      }
                      value={catalogSearch}
                      onChange={(e) => setCatalogSearch(e.target.value)}
                    />
                    {selectedCatalogCategory ? (
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => {
                          setSelectedCatalogCategory(null);
                          setCatalogSearch('');
                        }}
                      >
                        ← All Categories
                      </button>
                    ) : (
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => {
                          setSelectedCatalogCategory('__ALL__');
                          setCatalogSearch('');
                        }}
                      >
                        View All ({products.length})
                      </button>
                    )}
                  </div>
                )}
              </div>

              {loading ? (
                <p className="muted">Loading inventory...</p>
              ) : products.length === 0 ? (
                <p className="muted">No products yet. Add your first product on the left.</p>
              ) : !selectedCatalogCategory ? (
                categoryGroups.length === 0 ? (
                  <p className="muted">No matching categories found.</p>
                ) : (
                  <div className="catalog-category-grid">
                    {categoryGroups.map((group) => (
                      <button
                        key={group.category}
                        type="button"
                        className="catalog-category-card"
                        onClick={() => {
                          setSelectedCatalogCategory(group.category);
                          setCatalogSearch('');
                        }}
                      >
                        <div className="catalog-card-media">
                          {group.previewImage ? (
                            <img src={group.previewImage} alt={group.category} />
                          ) : (
                            <div className="catalog-card-placeholder">
                              {group.category.slice(0, 2).toUpperCase()}
                            </div>
                          )}
                          <span className="catalog-count-badge">
                            {group.count} {group.count === 1 ? 'item' : 'items'}
                          </span>
                        </div>

                        <div className="catalog-card-body">
                          <div className="catalog-category-top">
                            <strong>{group.category}</strong>
                            <span className="catalog-arrow">Manage →</span>
                          </div>
                          <div className="catalog-category-chips">
                            <span className="meta-chip meta-chip-green">
                              {group.activeCount} visible
                            </span>
                            <span className="meta-chip">
                              {group.totalStock} in stock
                            </span>
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                )
              ) : visibleCatalogProducts.length === 0 ? (
                <p className="muted">No products match this filter.</p>
              ) : (
                <div className="table-wrap">
                  <table className="table">
                    <thead>
                      <tr>
                        <th>Product</th>
                        <th>Category</th>
                        <th>Price</th>
                        <th>Stock</th>
                        <th>Status</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {visibleCatalogProducts.map((product) => (
                        <tr key={product.id}>
                          <td>
                            <div className="table-product">
                              {product.imageUrl && (
                                <img src={product.imageUrl} alt="" className="table-thumb" />
                              )}
                              <span>{product.name}</span>
                            </div>
                          </td>
                          <td>{product.category}</td>
                          <td>${Number(product.price).toFixed(2)}</td>
                          <td>{product.stock}</td>
                          <td>
                            <button
                              type="button"
                              className={`status-pill ${product.active ? 'status-active' : 'status-hidden'}`}
                              onClick={() => handleToggle(product.id)}
                            >
                              {product.active ? 'Visible' : 'Hidden'}
                            </button>
                          </td>
                          <td>
                            <div className="row-actions">
                              <button
                                type="button"
                                className="link-btn"
                                onClick={() => startEdit(product)}
                              >
                                Edit
                              </button>
                              <button
                                type="button"
                                className="link-danger"
                                onClick={() => handleDelete(product)}
                              >
                                Delete
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </div>
        ) : (
          <section className="panel">
            <div className="panel-header-row">
              <h2>Registered Customers</h2>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={refreshCustomers}
                disabled={customersLoading}
              >
                {customersLoading ? 'Refreshing...' : 'Refresh'}
              </button>
            </div>

            {loading ? (
              <p className="muted">Loading customers...</p>
            ) : customers.length === 0 ? (
              <p className="muted">No registered customers yet.</p>
            ) : (
              <div className="table-wrap">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Status</th>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Last Active</th>
                      <th>Joined</th>
                    </tr>
                  </thead>
                  <tbody>
                    {customers.map((customer) => (
                      <tr key={customer.id}>
                        <td>
                          <span className={`presence-badge ${customer.online ? 'presence-online' : 'presence-offline'}`}>
                            <span className={`presence-dot ${customer.online ? 'dot-online' : 'dot-offline'}`} />
                            {customer.online ? 'Active' : 'Offline'}
                          </span>
                        </td>
                        <td className="font-semibold">{customer.name}</td>
                        <td>{customer.email}</td>
                        <td className="muted">{formatDateTime(customer.lastActiveAt)}</td>
                        <td className="muted">{formatDateTime(customer.createdAt)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}
      </main>
    </div>
  );
}
