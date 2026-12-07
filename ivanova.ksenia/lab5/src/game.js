const WINNING_LINES = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

export function createEmptyBoard() {
  return Array.from({length: 9}, () => null);
}

export function getOpponent(mark) {
  return mark === 'X' ? 'O' : 'X';
}

/** Возвращает {winner, line} или null, если победителя пока нет. */
export function calculateWinner(cells) {
  for (const line of WINNING_LINES) {
    const [first, second, third] = line;

    if (
      cells[first] !== null &&
      cells[first] === cells[second] &&
      cells[first] === cells[third]
    ) {
      return {winner: cells[first], line};
    }
  }

  return null;
}

function getFreeCells(cells) {
  return cells.flatMap((value, index) => (value === null ? [index] : []));
}

function placeMark(cells, index, mark) {
  return cells.map((value, position) => (position === index ? mark : value));
}

/** Минимакс: положительная оценка выгодна компьютеру. */
function evaluate(cells, turn, computerMark, depth) {
  const result = calculateWinner(cells);

  if (result) {
    return result.winner === computerMark ? 10 - depth : depth - 10;
  }

  const free = getFreeCells(cells);

  if (free.length === 0) {
    return 0;
  }

  const scores = free.map((index) =>
    evaluate(
      placeMark(cells, index, turn),
      getOpponent(turn),
      computerMark,
      depth + 1,
    ),
  );

  return turn === computerMark ? Math.max(...scores) : Math.min(...scores);
}

function getBestMove(cells, computerMark) {
  let bestIndex = -1;
  let bestScore = -Infinity;

  for (const index of getFreeCells(cells)) {
    const score = evaluate(
      placeMark(cells, index, computerMark),
      getOpponent(computerMark),
      computerMark,
      1,
    );

    if (score > bestScore) {
      bestScore = score;
      bestIndex = index;
    }
  }

  return bestIndex;
}

function getRandomMove(cells) {
  const free = getFreeCells(cells);

  return free[Math.floor(Math.random() * free.length)];
}

/** Ход компьютера: «easy» — случайный, «hard» — непобедимый минимакс. */
export function getComputerMove(cells, computerMark, difficulty) {
  return difficulty === 'hard'
    ? getBestMove(cells, computerMark)
    : getRandomMove(cells);
}
