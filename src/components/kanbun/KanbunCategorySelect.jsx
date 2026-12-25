import { KANBUN_CATEGORIES } from '../../utils/subjects'
import { countKanbunWrong } from '../../utils/kanbunProgress'

function KanbunCategorySelect({
  allQuestions,
  progress,
  onSelectCategory,
  onBack,
  onShowStats,
  onShowRedo,
}) {
  const wrongTotal = KANBUN_CATEGORIES.reduce(
    (sum, cat) => sum + countKanbunWrong(allQuestions[cat.key] ?? [], progress?.[cat.key], cat.defaultFormat === '読解'),
    0
  )
  return (
    <div className="kobun-category-select">
      <div className="screen-header">
        <button className="back-btn" onClick={onBack}>← 戻る</button>
        <h2 className="screen-title">🀄 漢文</h2>
        {onShowStats && (
          <button className="kobun-stats-btn" onClick={onShowStats}>📊 サマリ</button>
        )}
      </div>

      {onShowRedo && (
        <button className="redo-menu-btn" onClick={onShowRedo}>
          🔁 間違い直し
          <span className="redo-menu-btn__count">{wrongTotal} 問</span>
        </button>
      )}

      <p className="section-label">分野を選んで挑戦しよう</p>
      <div className="category-grid">
        {KANBUN_CATEGORIES.map((cat) => {
          const questions = allQuestions[cat.key] ?? []
          const catProgress = progress?.[cat.key] ?? {}
          const total = cat.defaultFormat === '読解'
            ? questions.reduce((sum, p) => sum + (p.questions?.length ?? 0), 0)
            : questions.length || 0
          const answered = Object.keys(catProgress).length
          const wrong = countKanbunWrong(questions, catProgress, cat.defaultFormat === '読解')
          // 間違えた問題は通常出題に出ないので、残りが無ければ押せない
          const noFresh = total > 0 && wrong >= total
          return (
            <button
              key={cat.key}
              className="category-card"
              disabled={noFresh}
              onClick={() => onSelectCategory(cat.key, cat.defaultFormat, cat.label)}
            >
              <span className="category-label">{cat.label}</span>
              <span className="category-count">
                {answered}/{total} 問
              </span>
              {noFresh && <span className="category-count">間違い直しへ</span>}
            </button>
          )
        })}
      </div>
    </div>
  )
}

export default KanbunCategorySelect
