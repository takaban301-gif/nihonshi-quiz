import MacWindow from '../components/MacWindow'
import FlagButton from '../components/FlagButton'
import { Score } from '../components/SessionResult'

export default function EigoResult({ results, flags, onToggleFlag, onRetry, onBack, onShowWord }) {
  return (
    <MacWindow title="英語・多義語" onBack={onBack} center="結果">
      <div className="quiz">
        <Score correct={results.filter(r => r.isCorrect).length} total={results.length} />
        <p className="lead">単語を押すと、すべての意味を確認できます</p>
        <ul className="rows">
          {results.map(({ q, isCorrect }) => (
            <li key={q.key} className="row">
              <span className={`row__mark ${isCorrect ? 'is-correct' : 'is-wrong'}`}>{isCorrect ? '○' : '×'}</span>
              <button className="row__text" onClick={() => onShowWord(q.word.id)}>
                <strong lang="en">{q.word.word}</strong>
                <small>{q.type === 'context' ? q.sense.ja : '共通語補充'}</small>
              </button>
              <FlagButton on={!!flags[q.key]} onToggle={() => onToggleFlag(q.key)} />
            </li>
          ))}
        </ul>
        <button className="btn-primary" onClick={onRetry}>続けて解く</button>
        <button className="btn-secondary" onClick={onBack}>形式の選択に戻る</button>
      </div>
    </MacWindow>
  )
}
