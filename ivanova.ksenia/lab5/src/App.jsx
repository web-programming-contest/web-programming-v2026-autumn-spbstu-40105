import {useEffect, useReducer, useState} from 'react';
import {Board} from './components/Board.jsx';
import {ResultScreen} from './components/ResultScreen.jsx';
import {Settings} from './components/Settings.jsx';
import {Splash} from './components/Splash.jsx';
import {
  calculateWinner,
  createEmptyBoard,
  getComputerMove,
  getOpponent,
} from './game.js';

const SPLASH_DURATION_MS = 1400;
const COMPUTER_DELAY_MS = 450;
const RESULT_DELAY_MS = 700;

const INITIAL_SETTINGS = {
  mode: 'computer',
  difficulty: 'hard',
  humanMark: 'X',
};

function createGame(scores = {X: 0, O: 0, draws: 0}) {
  return {
    cells: createEmptyBoard(),
    turn: 'X',
    winner: null,
    line: [],
    draw: false,
    scores,
  };
}

function reducer(state, action) {
  switch (action.type) {
    case 'move': {
      if (state.winner || state.draw || state.cells[action.index] !== null) {
        return state;
      }

      const cells = state.cells.map((value, index) =>
        index === action.index ? state.turn : value,
      );
      const result = calculateWinner(cells);

      if (result) {
        return {
          ...state,
          cells,
          winner: result.winner,
          line: result.line,
          scores: {
            ...state.scores,
            [result.winner]: state.scores[result.winner] + 1,
          },
        };
      }

      if (cells.every((value) => value !== null)) {
        return {
          ...state,
          cells,
          draw: true,
          scores: {...state.scores, draws: state.scores.draws + 1},
        };
      }

      return {...state, cells, turn: getOpponent(state.turn)};
    }
    case 'restart':
      return createGame(state.scores);
    case 'reset':
      return createGame();
    default:
      return state;
  }
}

function getResultTexts(game, settings) {
  if (game.draw) {
    return {title: 'Ничья', text: 'Свободных клеток не осталось.'};
  }

  if (settings.mode === 'computer') {
    return game.winner === settings.humanMark
      ? {title: 'Вы победили!', text: 'Отличная партия.'}
      : {title: 'Вы проиграли', text: 'Компьютер оказался быстрее.'};
  }

  return {
    title: `Победил ${game.winner}`,
    text: game.winner === 'X' ? 'Крестики выиграли.' : 'Нолики выиграли.',
  };
}

export function App() {
  const [settings, setSettings] = useState(INITIAL_SETTINGS);
  const [game, dispatch] = useReducer(reducer, undefined, () => createGame());
  const [splashVisible, setSplashVisible] = useState(true);
  const [resultVisible, setResultVisible] = useState(false);

  const finished = game.winner !== null || game.draw;
  const computerMark =
    settings.mode === 'computer' ? getOpponent(settings.humanMark) : null;
  const computerTurn =
    computerMark !== null && !finished && game.turn === computerMark;

  useEffect(() => {
    const timer = setTimeout(() => setSplashVisible(false), SPLASH_DURATION_MS);

    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!computerTurn || splashVisible) {
      return undefined;
    }

    const timer = setTimeout(() => {
      dispatch({
        type: 'move',
        index: getComputerMove(game.cells, computerMark, settings.difficulty),
      });
    }, COMPUTER_DELAY_MS);

    return () => clearTimeout(timer);
  }, [
    computerTurn,
    splashVisible,
    game.cells,
    computerMark,
    settings.difficulty,
  ]);

  useEffect(() => {
    if (!finished) {
      setResultVisible(false);
      return undefined;
    }

    const timer = setTimeout(() => setResultVisible(true), RESULT_DELAY_MS);

    return () => clearTimeout(timer);
  }, [finished]);

  function handleSettingsChange(nextSettings) {
    setSettings(nextSettings);
    dispatch({type: 'reset'});
  }

  const result = finished ? getResultTexts(game, settings) : null;
  const status = finished
    ? 'Игра окончена'
    : `Ходит: ${game.turn}${computerTurn ? ' (компьютер думает…)' : ''}`;

  return (
    <div className="game">
      <h1 className="game-title">Крестики-нолики</h1>
      <Settings settings={settings} onChange={handleSettingsChange} />

      <p className="status" aria-live="polite">
        {status}
      </p>

      <div className="game-area">
        <Board
          cells={game.cells}
          winningLine={game.line}
          disabled={finished || computerTurn}
          onCellClick={(index) => dispatch({type: 'move', index})}
        />
        {splashVisible && <Splash onClose={() => setSplashVisible(false)} />}
        {resultVisible && result && (
          <ResultScreen
            title={result.title}
            text={result.text}
            onRestart={() => dispatch({type: 'restart'})}
          />
        )}
      </div>

      <div className="footer">
        <p className="score">
          X: {game.scores.X} · O: {game.scores.O} · Ничьи: {game.scores.draws}
        </p>
        <button
          className="button button-secondary"
          type="button"
          data-testid="game-restart"
          onClick={() => dispatch({type: 'restart'})}
        >
          Начать заново
        </button>
      </div>
    </div>
  );
}
