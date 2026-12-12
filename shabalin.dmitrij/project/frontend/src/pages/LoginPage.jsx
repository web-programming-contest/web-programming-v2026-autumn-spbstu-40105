import { useRef, useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { TextField } from '../components/Controls.jsx';
import Modal from '../components/Modal.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { validateLogin, validatePassword } from '../utils/validation.js';
import './LoginPage.css';

const VALIDATORS = { login: validateLogin, password: validatePassword };

export default function LoginPage() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [values, setValues] = useState({ login: '', password: '' });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [popup, setPopup] = useState(null);
  const loginRef = useRef(null);
  const passwordRef = useRef(null);

  if (user && !submitting) {
    return <Navigate to="/" replace />;
  }

  const change = (field) => (e) => {
    const value = field === 'login' ? e.target.value.replace(/\s/g, '') : e.target.value;
    setValues((v) => ({ ...v, [field]: value }));
    // Ошибку под полем обновляем прямо во время ввода
    if (errors[field]) setErrors((er) => ({ ...er, [field]: VALIDATORS[field](value) }));
  };

  // Проверка поля при уходе из него (только если в нём что-то ввели)
  const blur = (field) => () => {
    if (values[field]) setErrors((er) => ({ ...er, [field]: VALIDATORS[field](values[field]) }));
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    const next = {};
    const loginError = validateLogin(values.login);
    const passwordError = validatePassword(values.password);
    if (loginError) next.login = loginError;
    if (passwordError) next.password = passwordError;
    setErrors(next);
    if (next.login) return loginRef.current?.focus();
    if (next.password) return passwordRef.current?.focus();

    setSubmitting(true);
    try {
      await login(values.login.trim(), values.password);
      // После успешного входа — на главную страницу (по ТЗ)
      navigate('/', { replace: true });
    } catch (err) {
      setSubmitting(false);
      setPopup(
        err.status === 401
          ? 'Такого пользователя нет, возможно неправильный логин или пароль - проверьте данные'
          : err.message
      );
    }
  };

  return (
    <main className="login-page">
      <div className="login-page__stage" aria-hidden="true">
        <img src="images/login-left.png" alt="" className="login-page__art login-page__art--left" />
        <img src="images/login-right.png" alt="" className="login-page__art login-page__art--right" />
      </div>

      <div className="login-page__content">
        <h1 className="login-page__title">Добро пожаловать!</h1>
        <form className="login-form" onSubmit={onSubmit} noValidate>
          <TextField
            ref={loginRef}
            label="Логин"
            required
            name="login"
            autoComplete="username"
            placeholder="Например, user"
            maxLength={32}
            value={values.login}
            onChange={change('login')}
            onBlur={blur('login')}
            error={errors.login}
            helper="Латинские буквы, цифры, . _ -"
          />
          <TextField
            ref={passwordRef}
            label="Пароль"
            required
            type="password"
            name="password"
            autoComplete="current-password"
            placeholder="Не менее 4 символов"
            maxLength={64}
            value={values.password}
            onChange={change('password')}
            onBlur={blur('password')}
            error={errors.password}
          />
          <button type="submit" className="btn btn--blue login-form__submit" disabled={submitting}>
            {submitting ? 'Входим…' : 'Войти'}
          </button>
        </form>
      </div>

      {popup && (
        <Modal onClose={() => setPopup(null)} labelledBy="login-error-title">
          <h2 className="dialog__title" id="login-error-title">
            Не удалось войти
          </h2>
          <p className="dialog__text">{popup}</p>
          <div className="dialog__actions">
            <button type="button" className="btn btn--blue" onClick={() => setPopup(null)}>
              Ок
            </button>
          </div>
        </Modal>
      )}
    </main>
  );
}
