import { useEffect } from 'react';
import { Link, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import Header from './components/Header.jsx';
import Footer from './components/Footer.jsx';
import { useAuth } from './context/AuthContext.jsx';
import HomePage from './pages/HomePage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import CatalogPage from './pages/CatalogPage.jsx';
import CartPage from './pages/CartPage.jsx';
import AccountPage from './pages/AccountPage.jsx';
import PickupPage from './pages/PickupPage.jsx';

// Каталог и корзина доступны только после входа, иначе — редирект на страницу логина
function ProtectedRoute({ children }) {
  const { user, checking } = useAuth();
  const location = useLocation();
  if (checking) return <main className="page-loader">Загрузка…</main>;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  return children;
}

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function NotFound() {
  return (
    <main className="container page-loader">
      <h1 className="page-title">Страница не найдена</h1>
      <p style={{ margin: '16px 0 32px' }}>Возможно, она была удалена или вы ошиблись адресом.</p>
      <Link to="/" className="btn btn--blue">
        На главную
      </Link>
    </main>
  );
}

export default function App() {
  const { checking } = useAuth();

  return (
    <>
      <ScrollToTop />
      <Header />
      {checking ? (
        <main className="page-loader">Загрузка…</main>
      ) : (
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route
            path="/catalog"
            element={
              <ProtectedRoute>
                <CatalogPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/cart"
            element={
              <ProtectedRoute>
                <CartPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/account"
            element={
              <ProtectedRoute>
                <AccountPage />
              </ProtectedRoute>
            }
          />
          {/* Страница выдачи заказов для курьера/пункта выдачи: вход покупателя не нужен, проверка по коду */}
          <Route path="/pickup" element={<PickupPage />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      )}
      <Footer />
    </>
  );
}
