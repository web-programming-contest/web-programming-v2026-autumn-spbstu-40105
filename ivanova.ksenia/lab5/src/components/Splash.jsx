export function Splash({onClose}) {
  return (
    <button
      className="splash"
      type="button"
      data-testid="game-splash"
      onClick={onClose}
    >
      <span className="splash-marks" aria-hidden="true">
        <span className="splash-mark splash-mark-x">X</span>
        <span className="splash-mark splash-mark-o">O</span>
      </span>
      <span className="splash-title">Крестики-нолики</span>
      <span className="splash-hint">Нажмите, чтобы начать</span>
    </button>
  );
}
