// 4択の選択肢。selected が null の間だけ押せる
export default function Choices({ choices, correctIndex, selected, onSelect, lang }) {
  const answered = selected !== null
  function stateOf(i) {
    if (!answered) return ''
    if (i === correctIndex) return 'is-correct'
    return i === selected ? 'is-wrong' : 'is-dim'
  }
  return (
    <ul className="choices">
      {choices.map((c, i) => (
        <li key={i}>
          <button
            className={`choice ${stateOf(i)}`}
            onClick={() => onSelect(i)}
            disabled={answered}
            lang={lang}
          >
            <span className="choice__key">{'ABCD'[i]}</span>
            <span className="choice__text">{c}</span>
          </button>
        </li>
      ))}
    </ul>
  )
}
