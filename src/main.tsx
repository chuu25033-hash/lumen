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
