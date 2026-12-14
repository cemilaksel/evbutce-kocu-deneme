import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { t } from './i18n/t';
import { BUILD_INFO, formatBuildTime } from './shared/buildInfo';
import './index.css';

console.info(
  t('buildInfo.footerLine', {
    version: BUILD_INFO.version,
    time: formatBuildTime(BUILD_INFO.buildTimeIso),
    commit: BUILD_INFO.commitSha,
  })
);

createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
