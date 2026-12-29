import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { NexusPage } from './NexusPage';
import '../styles/index.css';
import './nexus.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <NexusPage />
  </StrictMode>,
);
