import { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';
import { CartIcon, CatalogIcon, LogoutIcon, ProfileIcon } from './Icons.jsx';
import './Header.css';

const navClass = ({ isActive }) => `menu-btn${isActive ? ' menu-btn--active' : ''}`;

export default function Header() {
  const { user, logout } = useAuth();
  const { totalCount } = useCart();
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);

  // Состояние «Header (scroll)» из UI-кита — тень при прокрутке страницы
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 4);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleLogout = async () => {
    // Сначала уходим на главную, чтобы защищённая страница не успела перекинуть на логин
    navigate('/');
    await logout();
  };

  return (
    <header className={`header${scrolled ? " header--scrolled" : ""}`}>
      <div className="container header__inner">
        <Link to="/" className="logo" aria-label="Gadget Hub — на главную">
          <span className="logo__accent">Gadget</span> Hub
        </Link>

        <nav className="header__nav">
          <NavLink to="/catalog" className={navClass}>
            <CatalogIcon />
            Каталог
          </NavLink>

          {user ? (
            <>
              <NavLink to="/cart" className={navClass}>
                <CartIcon />
                Корзина
                {totalCount > 0 && <span className="menu-btn__badge">{totalCount > 99 ? '99+' : totalCount}</span>}
              </NavLink>
              <NavLink to="/account" className={navClass}>
                <ProfileIcon />
                Кабинет
              </NavLink>
              <button type="button" className="menu-btn" onClick={handleLogout}>
                <LogoutIcon />
                Выйти
              </button>
            </>
          ) : (
            <NavLink to="/login" className={navClass}>
              <ProfileIcon />
              Войти
            </NavLink>
          )}
        </nav>
      </div>
    </header>
  );
}
