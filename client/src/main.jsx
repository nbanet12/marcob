import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './styles.css';

function dismissSplash() {
  const splash = document.getElementById('splash');
  if (!splash) return;
  splash.classList.add('gone');
  setTimeout(() => splash.remove(), 700);
}

function watchSplash() {
  const check = () => {
    if (document.querySelector('#root main, #root .nav')) {
      dismissSplash();
    } else {
      setTimeout(check, 80);
    }
  };
  setTimeout(check, 250);
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

watchSplash();
