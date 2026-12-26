import { Heart, Library, ListMusic, Settings, Upload } from 'lucide-react';

// Спільні пункти для бокового меню та мобільної навігації
export const pages = [
  { path: '/', Icon: ListMusic, label: 'Пісні' },
  { path: '/playlists', Icon: Library, label: 'Плейлисти' },
  { path: '/favorites', Icon: Heart, label: 'Улюблені' },
  { path: '/download', Icon: Upload, label: 'Моя музика' },
  {
    path: '/settings',
    Icon: Settings,
    label: 'Налаштування',
    shortLabel: 'Опції', // повна назва не вміщається на вузьких телефонах
  },
];
