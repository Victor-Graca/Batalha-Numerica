import React from 'react';
import ReactDOM from 'react-dom/client';
import { App } from './App';
import { CardExportStage } from './components/export/CardExportStage';
import './styles/theme.css';

const isCardExportMode =
  typeof window !== 'undefined' &&
  new URLSearchParams(window.location.search).get('exportCards') === '1';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    {isCardExportMode ? <CardExportStage /> : <App />}
  </React.StrictMode>,
);
