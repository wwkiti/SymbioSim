import React from 'react';
import { createRoot } from 'react-dom/client';
import { flushSync } from 'react-dom';
import { App } from './app';
import './styles.css';
import { initializeControlPanel } from '../control-panel.js';

flushSync(() => createRoot(document.getElementById('ui-root')!).render(<App />));
// Local UI (including Radix tabs) is ready before any remote 3D import.
initializeControlPanel();
const rendererEntry = '/main.js';
import(/* @vite-ignore */ rendererEntry).catch((error) => {
  console.error('[EmbodiedAR] 三维组件初始化失败', error);
  const message = document.getElementById('renderer-error');
  if (message) message.hidden = false;
});
