const MODES = [
  {value: 'computer', label: 'Против компьютера'},
  {value: 'human', label: 'Два игрока'},
];

const DIFFICULTIES = [
  {value: 'easy', label: 'Лёгкий'},
  {value: 'hard', label: 'Сложный'},
];

const MARKS = [
  {value: 'X', label: 'Играть за X'},
  {value: 'O', label: 'Играть за O'},
];

function Choice({title, options, value, onChange}) {
  return (
    <div className="choice" role="group" aria-label={title}>
      {options.map((option) => (
        <button
          key={option.value}
          className="choice-button"
          type="button"
          aria-pressed={option.value === value}
          onClick={() => onChange(option.value)}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

export function Settings({settings, onChange}) {
  return (
    <div className="settings">
      <Choice
        title="Режим игры"
        options={MODES}
        value={settings.mode}
        onChange={(mode) => onChange({...settings, mode})}
      />
      {settings.mode === 'computer' && (
        <>
          <Choice
            title="Сложность"
            options={DIFFICULTIES}
            value={settings.difficulty}
            onChange={(difficulty) => onChange({...settings, difficulty})}
          />
          <Choice
            title="Ваш символ"
            options={MARKS}
            value={settings.humanMark}
            onChange={(humanMark) => onChange({...settings, humanMark})}
          />
        </>
      )}
    </div>
  );
}
