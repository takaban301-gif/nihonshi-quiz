import MacWindow from './MacWindow'

// 間違い直し・チェックした問題への入口（古文・現代文・漢文・日本史で共用）
export function ReviewButtons({ wrongCount, flagCount, onReview }) {
  return (
    <div className="review-btns">
      <button onClick={() => onReview('wrong')} disabled={wrongCount === 0}>
        間違い直し<b>{wrongCount} 問</b>
      </button>
      <button onClick={() => onReview('flag')} disabled={flagCount === 0}>
        <span><i aria-hidden="true">★</i> チェックした問題</span><b>{flagCount} 問</b>
      </button>
    </div>
  )
}

// 分野選択。rows: [{ key, label, total, answered, exhausted }]
//   exhausted: 残りが全部「間違い直し」に入っていて、通常出題に出せる問題がない
export default function CategorySelect({ title, rows, wrongCount, flagCount, onSelect, onReview, onShowStats, onBack }) {
  return (
    <MacWindow
      title={title}
      onBack={onBack}
      right={<button className="mac-tools__btn" onClick={onShowStats}>成績</button>}
    >
      <div className="pane">
        <ReviewButtons wrongCount={wrongCount} flagCount={flagCount} onReview={onReview} />
        <div className="cards">
          {rows.map(r => (
            <button key={r.key} className="card" onClick={() => onSelect(r.key)} disabled={r.exhausted}>
              <span className="card__label">{r.label}</span>
              <span className="card__count">
                {r.exhausted ? '残りは間違い直しへ' : `${r.answered} / ${r.total} 問`}
              </span>
              <span className="meter"><i style={{ width: `${r.total ? (r.answered / r.total) * 100 : 0}%` }} /></span>
            </button>
          ))}
        </div>
      </div>
    </MacWindow>
  )
}
