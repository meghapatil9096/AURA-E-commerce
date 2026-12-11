import { useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import CartDrawer from './components/CartDrawer';
import ProtectedAdminRoute from './components/ProtectedAdminRoute';
import AdminDashboardPage from './pages/AdminDashboardPage';
import AdminLoginPage from './pages/AdminLoginPage';
import ProductDetailPage from './pages/ProductDetailPage';
import StorefrontPage from './pages/StorefrontPage';
import UserAuthPage from './pages/UserAuthPage';
import { checkoutOrder, clearUserSession, getUserSession, userLogout } from './services/api';

function AppRoutes() {
  const navigate = useNavigate();
  const location = useLocation();
  const [cart, setCart] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [user, setUser] = useState(() => getUserSession());
  const [stockVersion, setStockVersion] = useState(0);

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  async function handleUserLogout() {
    await userLogout();
    setUser(null);
  }

  function addToCart(product) {
    if (!user) {
      navigate('/login', {
        state: {
          from: location.pathname,
          message: 'Please sign in to add products to your bag.',
        },
      });
      return;
    }

    setCart((prev) => {
      const existing = prev.find((item) => item.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.id === product.id
            ? { ...item, quantity: Math.min(item.quantity + 1, product.stock) }
            : item
        );
      }
      return [...prev, { ...product, quantity: 1 }];
    });
    setCartOpen(true);
  }

  function updateCartQty(id, nextQty) {
    if (nextQty <= 0) {
      setCart((prev) => prev.filter((item) => item.id !== id));
      return;
    }
    setCart((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, quantity: Math.min(nextQty, item.stock) } : item
      )
    );
  }

  function removeFromCart(id) {
    setCart((prev) => prev.filter((item) => item.id !== id));
  }

  function clearCart() {
    setCart([]);
  }

  async function handleCheckout() {
    if (!user) {
      setCartOpen(false);
      navigate('/login', {
        state: {
          from: location.pathname,
          message: 'Please sign in to complete your checkout.',
        },
      });
      return;
    }

    await checkoutOrder(cart);
    setCart([]);
    setStockVersion((v) => v + 1);
    setCartOpen(false);
    alert('Order placed! Product stock has been updated.');
  }

  return (
    <>
      <Routes>
        <Route
          path="/"
          element={
            <StorefrontPage
              cartCount={cartCount}
              onOpenCart={() => setCartOpen(true)}
              onAddToCart={addToCart}
              user={user}
              onUserLogout={handleUserLogout}
              stockVersion={stockVersion}
            />
          }
        />
        <Route
          path="/products/:id"
          element={
            <ProductDetailPage
              cartCount={cartCount}
              onOpenCart={() => setCartOpen(true)}
              onAddToCart={addToCart}
              user={user}
              onUserLogout={handleUserLogout}
              stockVersion={stockVersion}
            />
          }
        />
        <Route
          path="/login"
          element={<UserAuthPage user={user} onAuthSuccess={setUser} />}
        />
        <Route path="/admin/login" element={<AdminLoginPage />} />
        <Route
          path="/admin"
          element={
            <ProtectedAdminRoute>
              <AdminDashboardPage />
            </ProtectedAdminRoute>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      <CartDrawer
        isOpen={cartOpen}
        onClose={() => setCartOpen(false)}
        items={cart}
        onUpdateQty={updateCartQty}
        onRemove={removeFromCart}
        onClear={clearCart}
        onCheckout={handleCheckout}
      />
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}
