import style from '../NotFound/style.module.css';

export default function ErrorPage() {
  return (
    <div className={style.page}>
      <h2>Щось пішло не так</h2>
      <p>Спробуйте відкрити застосунок ще раз.</p>
      <a href='/' className={style.link}>
        Перезавантажити
      </a>
    </div>
  );
}
