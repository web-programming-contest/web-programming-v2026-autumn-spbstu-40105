import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import {App} from './App.jsx';
import './styles.css';

createRoot(document.querySelector('[data-testid="app"]')).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
