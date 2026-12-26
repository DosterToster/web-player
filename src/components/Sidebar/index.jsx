import { useNavigate, useLocation } from 'react-router-dom';
import { pages } from '../../navigation.js';
import style from './style.module.css';

export default function Sidebar() {
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <div className={style.menu}>
      <ul>
        {pages.map((page) => (
          <li
            key={page.path}
            title={page.label}
            onClick={() => navigate(page.path)}
            className={location.pathname === page.path ? style.active : ''}
          >
            <page.Icon size={18} />
            <span>{page.label}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
