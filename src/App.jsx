import { useState } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import AppNavbar from './components/AppNavbar';
import ProtectedRoute from './components/ProtectedRoute';
import PublicRoute from './components/PublicRoute';
import Login from './pages/Login';
import Register from './pages/Register';
import ClientDashboard from './pages/ClientDashboard';
import AdminDashboard from './pages/AdminDashboard';
import AdminUsers from './pages/AdminUsers';
import Orders from './pages/Orders';
import Profile from './pages/Profile';

export default function App() {
  const [cart, setCart] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('todas');

  const addToCart = (product) => {
    setCart((prev) => {
      const maxStock = Number(product.stock);
      const hasStockLimit = Number.isFinite(maxStock) && maxStock > 0;
      const existing = prev.find((item) => item._id === product._id);
      if (existing) {
        const nextQty = hasStockLimit ? Math.min(existing.quantity + 1, maxStock) : existing.quantity + 1;
        return prev.map((item) =>
          item._id === product._id ? { ...item, quantity: nextQty } : item
        );
      }
      return [...prev, { ...product, quantity: 1 }];
    });
  };

  const updateCartQuantity = (id, nextQuantity) => {
    const qty = Number(nextQuantity);
    if (!Number.isFinite(qty) || qty <= 0) {
      setCart((prev) => prev.filter((item) => item._id !== id));
      return;
    }
    setCart((prev) =>
      prev.map((item) => {
        if (item._id !== id) return item;
        const maxStock = Number(item.stock);
        const clampedQty = Number.isFinite(maxStock) && maxStock > 0 ? Math.min(qty, maxStock) : qty;
        return { ...item, quantity: clampedQty };
      })
    );
  };

  const removeFromCart = (id) => {
    setCart((prev) => prev.filter((item) => item._id !== id));
  };

  const clearCart = () => setCart([]);

  const handleSelectCategory = (cat) => {
    setSelectedCategory(cat);
    setTimeout(() => {
      document.getElementById('catalogo-seccion')?.scrollIntoView({ behavior: 'smooth' });
    }, 80);
  };

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <BrowserRouter>
      <AppNavbar cartCount={cartCount} onSelectCategory={handleSelectCategory} />
      <Routes>
        <Route
          path="/"
          element={
            <ClientDashboard
              addToCart={addToCart}
              selectedCategory={selectedCategory}
              onSelectCategory={setSelectedCategory}
            />
          }
        />
        <Route
          path="/login"
          element={
            <PublicRoute>
              <Login />
            </PublicRoute>
          }
        />
        <Route
          path="/register"
          element={
            <PublicRoute>
              <Register />
            </PublicRoute>
          }
        />
        <Route
          path="/orders"
          element={
            <Orders
              cart={cart}
              updateCartQuantity={updateCartQuantity}
              removeFromCart={removeFromCart}
              clearCart={clearCart}
            />
          }
        />
        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/products"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/users"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AdminUsers />
            </ProtectedRoute>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}