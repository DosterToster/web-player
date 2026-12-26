import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import { RouterProvider } from 'react-router-dom';
import { router } from './router.jsx';
import { PlaylistProvider } from './context/PlaylistContext.jsx';

// Тема застосовується до першого рендеру, щоб екран не блимав
document.documentElement.dataset.theme =
  localStorage.getItem('theme') ?? 'dark';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <PlaylistProvider>
      <RouterProvider router={router} />
    </PlaylistProvider>
  </StrictMode>
);
