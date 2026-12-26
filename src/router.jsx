import { createBrowserRouter } from 'react-router-dom';
import Layout from './components/Layout/index.jsx';
import Songs from './components/Songs/index.jsx';
import Favorites from './components/Favorites/index.jsx';
import Playlists from './components/Playlists/index.jsx';
import Settings from './components/Settings/index.jsx';
import Download from './components/Download/index.jsx';
import { getSongs } from './api/songs.js';
import { getUploadedSongs } from './storage/uploads.js';
import NotFound from './components/NotFound/index.jsx';
import ErrorPage from './components/ErrorPage/index.jsx';
import ArtistPage from './components/ArtistPage/index.jsx';

const songsLoader = async () => {
  const [songs, uploaded] = await Promise.all([getSongs(), getUploadedSongs()]);
  return { songs: [...songs, ...uploaded] };
};

export const router = createBrowserRouter([
  {
    path: '/',
    element: <Layout />,
    errorElement: <ErrorPage />,
    hydrateFallbackElement: <div className='container'>Завантаження...</div>,
    loader: songsLoader,
    // Бібліотека читається один раз, далі нею керує Layout
    shouldRevalidate: () => false,
    children: [
      { index: true, element: <Songs /> },
      { path: 'download', element: <Download /> },
      { path: 'favorites', element: <Favorites /> },
      { path: 'playlists', element: <Playlists /> },
      { path: 'settings', element: <Settings /> },
      { path: 'artist/:artistName', element: <ArtistPage /> },
      { path: '*', element: <NotFound /> },
    ],
  },
]);
