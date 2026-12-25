import MacWindow from './MacWindow'
import { ReviewButtons } from './CategorySelect'
import { ERAS } from '../utils/eras'
import { calcEraStats } from '../utils/progress'

export default function EraSelect({ allQuestions, progress, wrongCount, flagCount, onSelect, onReview, onShowStats, onBack }) {
  const rows = ERAS.map(era => {
    const s = calcEraStats(progress, era.key, allQuestions[era.key] ?? [])
    return { ...era, ...s, pct: s.total ? Math.round((s.mastered / s.total) * 100) : 0 }
  })
  const total = rows.reduce((n, r) => n + r.total, 0)
  const mastered = rows.reduce((n, r) => n + r.mastered, 0)

  return (
    <MacWindow
      title="日本史"
      onBack={onBack}
      right={<button className="mac-tools__btn" onClick={onShowStats}>成績</button>}
    >
      <div className="pane">
        <ReviewButtons wrongCount={wrongCount} flagCount={flagCount} onReview={onReview} />
        <p className="lead">習得済み {mastered} / {total} 問</p>
        <div className="cards">
          {rows.map(r => (
            <button key={r.key} className="card" onClick={() => onSelect(r.key)} disabled={r.review === r.total}>
              <span className="card__label">{r.label}</span>
              <span className="card__count">
                習得 {r.mastered} / {r.total}{r.review > 0 && `　間違い ${r.review}`}
              </span>
              <span className="meter"><i style={{ width: `${r.pct}%` }} /></span>
            </button>
          ))}
        </div>
      </div>
    </MacWindow>
  )
}
