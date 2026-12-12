import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter, MemoryRouter } from 'react-router-dom';

import '@fontsource/rubik/400.css';
import '@fontsource/rubik/500.css';
import '@fontsource/rubik/600.css';
import './styles/global.css';
import './styles/controls.css';

import App from './App.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import { CartProvider } from './context/CartContext.jsx';
import { GoodsProvider } from './context/GoodsContext.jsx';

// В демо-сборке (артефакт без сервера) адресная строка не меняется — маршруты живут в памяти
const Router = import.meta.env.VITE_DEMO === '1' ? MemoryRouter : BrowserRouter;

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <AuthProvider>
        <GoodsProvider>
          <CartProvider>
            <App />
          </CartProvider>
        </GoodsProvider>
      </AuthProvider>
    </Router>
  </React.StrictMode>
);
