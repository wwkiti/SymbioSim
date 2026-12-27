import React from 'react';
import { createRoot } from 'react-dom/client';
import { flushSync } from 'react-dom';
import '@radix-ui/themes/styles.css';
import './styles.css';
import { App } from './app';
import { observeViewer } from './presentation';
import { initializeControlPanel } from '../control-panel.js';

flushSync(() => createRoot(document.getElementById('ui-root')!).render(<App />));
// Mount the panel and its observers before the 3D controller reads the DOM.
initializeControlPanel();
observeViewer();
const rendererEntry = '/main.js';
import(/* @vite-ignore */ rendererEntry).catch((error) => {
  console.error('[SymbioSim] 三维组件初始化失败', error);
  const message = document.getElementById('renderer-error');
  if (message) message.hidden = false;
});
