import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './styles.css';

const SPLASH_DURATION_MS = 4000;
const SPLASH_SEEN_KEY = 'marcob-splash-seen';
const SPLASH_READY_SELECTOR = '#root main, #root .nav, #root .admin-shell';

/** 첫 진입(새 탭·외부 링크)에만 표시 — 새로고침·뒤로가기·같은 세션 재방문은 생략 */
function shouldShowSplash() {
  const nav = performance.getEntriesByType('navigation')[0];
  const type = nav?.type;
  if (type === 'reload' || type === 'back_forward') return false;
  if (sessionStorage.getItem(SPLASH_SEEN_KEY)) return false;
  return true;
}

function delay(ms) {
  return new Promise((resolve) => { setTimeout(resolve, ms); });
}

function waitForAppReady() {
  return new Promise((resolve) => {
    const maxAttempts = 120;
    let attempts = 0;

    const check = () => {
      attempts += 1;
      if (document.querySelector(SPLASH_READY_SELECTOR) || attempts >= maxAttempts) {
        resolve();
        return;
      }
      setTimeout(check, 80);
    };

    setTimeout(check, 100);
  });
}

function dismissSplash() {
  const splash = document.getElementById('splash');
  if (!splash || splash.dataset.dismissed) return;
  splash.dataset.dismissed = 'true';
  splash.classList.add('gone');
  splash.remove();
}

async function watchSplash() {
  await Promise.all([waitForAppReady(), delay(SPLASH_DURATION_MS)]);
  dismissSplash();
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

if (shouldShowSplash()) {
  sessionStorage.setItem(SPLASH_SEEN_KEY, '1');
  watchSplash();
} else {
  dismissSplash();
}
