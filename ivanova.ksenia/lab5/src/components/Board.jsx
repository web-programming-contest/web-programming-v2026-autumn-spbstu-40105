function getCellLabel(index, value) {
  const row = Math.floor(index / 3) + 1;
  const column = (index % 3) + 1;
  const content = value === null ? 'пусто' : value;

  return `Строка ${row}, столбец ${column}: ${content}`;
}

export function Board({cells, winningLine, disabled, onCellClick}) {
  return (
    <div
      className="board"
      data-testid="game-board"
      role="group"
      aria-label="Игровое поле"
    >
      {cells.map((value, index) => {
        const classNames = ['cell'];

        if (value !== null) {
          classNames.push(`cell-${value.toLowerCase()}`);
        }
        if (winningLine.includes(index)) {
          classNames.push('cell-winning');
        }

        return (
          <button
            key={index}
            className={classNames.join(' ')}
            type="button"
            data-testid="game-cell"
            aria-label={getCellLabel(index, value)}
            disabled={disabled || value !== null}
            onClick={() => onCellClick(index)}
          >
            {value}
          </button>
        );
      })}
    </div>
  );
}
