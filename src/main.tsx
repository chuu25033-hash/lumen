import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { DialogProvider } from './components/Dialog';
import './index.css';
import { loadBgTheme } from './lib/bgTheme';

// 初回描画前に背景テーマを当て、ちらつきを防ぐ
document.documentElement.dataset.bg = loadBgTheme();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <DialogProvider>
      <App />
    </DialogProvider>
  </StrictMode>,
);

// ホーム画面に追加したときにオフラインでも開けるようにする（本番ビルドのみ）
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`).catch(() => {});
  });
}
