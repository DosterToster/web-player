import { Link } from 'react-router-dom';
import style from './style.module.css';

export default function NotFound() {
  return (
    <div className={style.page}>
      <h2>Сторінку не знайдено</h2>
      <p>Можливо, посилання застаріло або в адресі є помилка.</p>
      <Link to='/' className={style.link}>
        До списку пісень
      </Link>
    </div>
  );
}
