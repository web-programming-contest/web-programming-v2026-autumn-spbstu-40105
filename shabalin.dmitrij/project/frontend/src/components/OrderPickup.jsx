import { useState } from 'react';
import { Link } from 'react-router-dom';
import Modal from './Modal.jsx';
import QrCode, { formatPickupCode } from './QrCode.jsx';
import './OrderPickup.css';

const PICKUP_ADDRESS = 'Санкт-Петербург, ул. Барочная, д.7, корпус 2';

function formatDateTime(iso) {
  return new Date(iso).toLocaleString('ru-RU', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });
}

// Блок «Получение по QR-коду» в карточке заказа личного кабинета
export default function OrderPickup({ order }) {
  const [open, setOpen] = useState(false);

  if (order.status === 'received') {
    return (
      <p className="pickup-done">
        <span className="pickup-done__icon" aria-hidden="true">
          ✓
        </span>
        Заказ получен {order.receivedAt ? formatDateTime(order.receivedAt) : ''}
        {order.receivedAt ? ' по QR-коду' : ''}
      </p>
    );
  }

  if (order.status !== 'shipping') {
    return (
      <p className="pickup-wait">
        QR-код для получения появится здесь, когда заказ будет {order.delivery === 'delivery' ? 'в пути' : 'готов к выдаче'}.
      </p>
    );
  }

  const where =
    order.delivery === 'delivery'
      ? 'Покажите QR-код курьеру при получении заказа.'
      : `Покажите QR-код в пункте выдачи: ${PICKUP_ADDRESS}.`;

  return (
    <div className="pickup">
      <button type="button" className="pickup__qr-btn" onClick={() => setOpen(true)} aria-label="Открыть QR-код крупно">
        <QrCode text={order.qr} size={132} alt={`QR-код для получения заказа № ${order.id}`} />
      </button>
      <div className="pickup__info">
        <p className="pickup__title">Получение по QR-коду</p>
        <p className="pickup__text">{where}</p>
        <p className="pickup__code">
          Код выдачи: <strong>{formatPickupCode(order.pickupCode)}</strong>
        </p>
        <p className="pickup__hint">Если QR не считывается, назовите номер заказа и код выдачи. Никому не сообщайте код заранее.</p>
        <button type="button" className="btn btn--blue pickup__open" onClick={() => setOpen(true)}>
          Показать QR-код
        </button>
      </div>

      {open && (
        <Modal onClose={() => setOpen(false)} className="pickup-modal" labelledBy={`qr-${order.id}`}>
          <h2 className="dialog__title" id={`qr-${order.id}`}>
            Заказ № {order.id}
          </h2>
          <p className="dialog__text">{where}</p>
          <div className="pickup-modal__qr">
            <QrCode text={order.qr} size={280} alt={`QR-код для получения заказа № ${order.id}`} />
          </div>
          <p className="pickup-modal__code">
            Код выдачи
            <strong>{formatPickupCode(order.pickupCode)}</strong>
          </p>
          <div className="dialog__actions pickup-modal__actions">
            <Link to="/pickup" className="btn-text" onClick={() => setOpen(false)}>
              Страница выдачи (для курьера)
            </Link>
            <button type="button" className="btn btn--blue" onClick={() => setOpen(false)}>
              Готово
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}
