import { Link } from 'react-router-dom';
import './Footer.css';

const socials = [
  { name: 'ВКонтакте', href: 'https://vk.com/', icon: 'images/social-vk.png' },
  { name: 'Telegram', href: 'https://t.me/', icon: 'images/social-telegram.png' },
  { name: 'WhatsApp', href: 'https://wa.me/78006783424', icon: 'images/social-whatsapp.png' },
];

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer__inner">
        <div className="footer__brand">
          <Link to="/" className="footer__logo">
            Gadget Hub
          </Link>
          <p className="footer__tagline">Магазин надежных гаджетов</p>
          <Link to="/pickup" className="footer__link">
            Выдача заказов по QR-коду
          </Link>
          <p className="footer__copy">© 2024 ООО “Гаджет Хаб”. Все права защищены</p>
        </div>

        <a className="footer__phone" href="tel:88006783424">
          <img src="images/footer-phone.png" alt="" width="24" height="34" />8 (800) 678-34-24
        </a>

        <ul className="footer__socials">
          {socials.map((s) => (
            <li key={s.name}>
              <a href={s.href} target="_blank" rel="noreferrer" aria-label={s.name} className="footer__social">
                <img src={s.icon} alt="" width="36" height="36" />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </footer>
  );
}
