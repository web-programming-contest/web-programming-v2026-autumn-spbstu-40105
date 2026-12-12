import { ChevronIcon } from './Icons.jsx';
import './Pagination.css';

// Номера страниц: если страниц больше 3 — 1, 2, 3, …, последняя.
// Когда пользователь ушёл дальше третьей страницы, окно номеров сдвигается вместе с ним.
export function getPages(current, total) {
  if (total <= 4) return Array.from({ length: total }, (_, i) => i + 1);
  if (current <= 3) return [1, 2, 3, '…', total];
  const nums = [...new Set([1, current - 1, current, current + 1, total])]
    .filter((p) => p >= 1 && p <= total)
    .sort((a, b) => a - b);
  const result = [];
  nums.forEach((p, i) => {
    if (i > 0 && p - nums[i - 1] > 1) result.push('…');
    result.push(p);
  });
  return result;
}

export default function Pagination({ page, total, onChange }) {
  if (total <= 1) return null;
  const pages = getPages(page, total);

  return (
    <nav className="pagination" aria-label="Страницы каталога">
      <button
        type="button"
        className="pagination__arrow"
        onClick={() => onChange(page - 1)}
        disabled={page === 1}
        aria-label="Предыдущая страница"
      >
        <ChevronIcon direction="left" size={20} />
      </button>
      {pages.map((p, i) =>
        p === '…' ? (
          <span key={`dots-${i}`} className="pagination__dots">
            ...
          </span>
        ) : (
          <button
            type="button"
            key={p}
            className={`pagination__page${p === page ? ' pagination__page--active' : ''}`}
            onClick={() => onChange(p)}
            aria-current={p === page ? 'page' : undefined}
          >
            {p}
          </button>
        )
      )}
      <button
        type="button"
        className="pagination__arrow"
        onClick={() => onChange(page + 1)}
        disabled={page === total}
        aria-label="Следующая страница"
      >
        <ChevronIcon direction="right" size={20} />
      </button>
    </nav>
  );
}
