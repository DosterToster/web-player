import { useNavigate, useLocation } from 'react-router-dom';
import { pages } from '../../navigation.js';
import style from './style.module.css';

export default function BottomNav() {
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <nav className={style.bottom_nav}>
      {pages.map((page) => (
        <button
          key={page.path}
          className={`${style.nav_btn} ${location.pathname === page.path ? style.active : ''}`}
          onClick={() => navigate(page.path)}
        >
          <page.Icon size={22} />
          <span>{page.shortLabel ?? page.label}</span>
        </button>
      ))}
    </nav>
  );
}
