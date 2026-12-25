import MacWindow from './MacWindow'
import FlagButton from './FlagButton'
import { questionNo } from '../utils/quiz'

export function resultMessage(correct, total) {
  const pct = total ? correct / total : 0
  if (pct === 1) return 'パーフェクト！'
  if (pct >= 0.8) return 'すばらしい！'
  if (pct >= 0.6) return 'よくできました'
  if (pct >= 0.4) return 'もう少し！'
  return '復習して再挑戦しよう'
}

export function Score({ correct, total }) {
  return (
    <div className="score">
      <p className="score__num">{correct}<span> / {total}</span></p>
      <p>{resultMessage(correct, total)}</p>
    </div>
  )
}

export default function SessionResult({ title, results, isFlagged, onToggleFlag, onRetry, retryLabel, onBack, backLabel }) {
  return (
    <MacWindow title={title} onBack={onBack} center="結果">
      <div className="quiz">
        <Score correct={results.filter(r => r.isCorrect).length} total={results.length} />
        <ul className="rows">
          {results.map(({ item, isCorrect }) => (
            <li key={item.id} className="row">
              <span className={`row__mark ${isCorrect ? 'is-correct' : 'is-wrong'}`}>{isCorrect ? '○' : '×'}</span>
              <span className="row__text">
                <small>No.{questionNo(item.id)}</small>
                {item.question ?? item.sentence}
              </span>
              <FlagButton on={isFlagged(item.id)} onToggle={() => onToggleFlag(item.id)} />
            </li>
          ))}
        </ul>
        <button className="btn-primary" onClick={onRetry}>{retryLabel}</button>
        <button className="btn-secondary" onClick={onBack}>{backLabel}</button>
      </div>
    </MacWindow>
  )
}
