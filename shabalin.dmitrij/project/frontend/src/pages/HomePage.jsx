import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import Carousel from '../components/Carousel.jsx';
import { useGoods } from '../context/GoodsContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import './HomePage.css';

const advantages = [
  { icon: 'images/adv-rocket.png', text: 'Утром заказали, вечером получили' },
  { icon: 'images/adv-money.png', text: 'С товаром что-то не так? Вернем деньги' },
  { icon: 'images/adv-original.png', text: 'Только оригинальные товары' },
];

const contacts = [
  { icon: 'images/contact-phone.png', text: '8 (800) 678-34-24', href: 'tel:88006783424' },
  { icon: 'images/contact-mail.png', text: 'gadget@hub.ru', href: 'mailto:gadget@hub.ru' },
  { icon: 'images/contact-pin.png', text: 'Санкт-Петербург, ул. Барочная, д.7, корпус 2' },
];

export default function HomePage() {
  const { goods, loading, error, reload } = useGoods();
  const { user } = useAuth();

  const hits = useMemo(() => goods.filter((g) => g.isHit).sort((a, b) => b.popularity - a.popularity), [goods]);
  const news = useMemo(
    () => goods.filter((g) => g.isNew).sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    [goods]
  );

  return (
    <main className="home">
      <div className="container">
        <Link to={user ? '/catalog' : '/login'} className="home__banner" aria-label="Умный робот-друг Red solution Reddy Air со скидкой 10%">
          <img src="images/banner.png" alt="Super sale: умный робот-друг Red solution Reddy Air за 27990 ₽ вместо 31100 ₽" />
        </Link>

        {loading && <p className="page-loader">Загружаем товары…</p>}
        {error && (
          <p className="page-error">
            {error}{' '}
            <button type="button" className="btn-text" onClick={reload}>
              Повторить
            </button>
          </p>
        )}

        {!loading && !error && (
          <>
            <section className="showcase showcase--hits">
              <div className="showcase__intro">
                <img src="images/icon-fire.png" alt="" width="36" height="42" className="showcase__icon" />
                <h2 className="showcase__title">Хиты продаж</h2>
                <p className="showcase__text">
                  Тысячи покупателей уже одобрили эти товары. Самые популярные, проверенные и надежные гаджеты!
                </p>
              </div>
              <Carousel items={hits} label="Хиты продаж" />
            </section>

            <section className="showcase showcase--new">
              <div className="showcase__intro">
                <img src="images/icon-sparkle.png" alt="" width="46" height="47" className="showcase__icon" />
                <h2 className="showcase__title">Новинки</h2>
                <p className="showcase__text">
                  Их только произвели - они уже у нас! Все самое новое и свежее на рынке электроники
                </p>
              </div>
              <Carousel items={news} label="Новинки" />
            </section>
          </>
        )}

        <section className="advantages">
          <h2 className="section-title">Преимущества</h2>
          <ul className="advantages__list">
            {advantages.map((a) => (
              <li key={a.text} className="advantages__item">
                <img src={a.icon} alt="" className="advantages__icon" />
                <p className="advantages__text">{a.text}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="contacts">
          <h2 className="section-title">Работаем 24/7</h2>
          <ul className="contacts__list">
            {contacts.map((c) => (
              <li key={c.text} className="contacts__item">
                <span className="contacts__icon">
                  <img src={c.icon} alt="" />
                </span>
                {c.href ? (
                  <a href={c.href} className="contacts__text contacts__link">
                    {c.text}
                  </a>
                ) : (
                  <span className="contacts__text">{c.text}</span>
                )}
              </li>
            ))}
          </ul>
        </section>
      </div>
    </main>
  );
}
