import { CheckIcon } from './Icons.jsx';
import './OrderStatus.css';

function formatStepTime(iso) {
  const d = new Date(iso);
  const date = `${d.getDate()}.${String(d.getMonth() + 1).padStart(2, '0')}`;
  const time = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  return `${date}, ${time}`;
}

// Цветная плашка со статусом заказа
export function StatusChip({ order }) {
  return <span className={`status-chip status-chip--${order.status}`}>{order.statusLabel}</span>;
}

// Шкала этапов: собираем → оформляем → едет → получен
export default function OrderTracker({ order }) {
  return (
    <ol className="tracker" aria-label={`Статус заказа: ${order.statusLabel}`}>
      {order.steps.map((step, i) => (
        <li
          key={step.key}
          className={`tracker__step${step.done ? ' tracker__step--done' : ''}${step.current ? ' tracker__step--current' : ''}`}
          aria-current={step.current ? 'step' : undefined}
        >
          {i > 0 && <span className="tracker__line" aria-hidden="true" />}
          <span className="tracker__dot" aria-hidden="true">
            {step.done || (step.current && step.key === 'received') ? <CheckIcon /> : i + 1}
          </span>
          <span className="tracker__label">{step.label}</span>
          <span className="tracker__time">{step.at ? formatStepTime(step.at) : ' '}</span>
        </li>
      ))}
    </ol>
  );
}
