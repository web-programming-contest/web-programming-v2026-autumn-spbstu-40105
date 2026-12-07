export function ResultScreen({title, text, onRestart}) {
  return (
    <div
      className="result"
      data-testid="game-result"
      role="dialog"
      aria-label="Игра окончена"
    >
      <p className="result-title">{title}</p>
      <p className="result-text">{text}</p>
      <button
        className="button button-primary"
        type="button"
        onClick={onRestart}
      >
        Играть снова
      </button>
    </div>
  );
}
