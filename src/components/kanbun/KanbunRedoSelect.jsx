import { KANBUN_CATEGORIES } from '../../utils/subjects'
import { countKanbunWrong } from '../../utils/kanbunProgress'

// 漢文「間違い直し」メニュー：間違えた問題だけをカテゴリ別にやり直す
function KanbunRedoSelect({ allQuestions, progress, onSelectCategory, onBack }) {
  const rows = KANBUN_CATEGORIES.map(cat => ({
    ...cat,
    wrong: countKanbunWrong(allQuestions[cat.key] ?? [], progress?.[cat.key], cat.defaultFormat === '読解'),
  }))
  const totalWrong = rows.reduce((s, r) => s + r.wrong, 0)

  return (
    <div className="kobun-category-select">
      <div className="screen-header">
        <button className="back-btn" onClick={onBack}>← 戻る</button>
        <h2 className="screen-title">🔁 間違い直し</h2>
      </div>

      {totalWrong === 0 ? (
        <p className="section-label">間違えた問題はありません。通常の分野から挑戦しよう</p>
      ) : (
        <p className="section-label">
          間違えた問題が {totalWrong} 問あります。正解するとリストから消えます
        </p>
      )}

      <div className="category-grid">
        {rows.map(cat => (
          <button
            key={cat.key}
            className="category-card"
            disabled={cat.wrong === 0}
            onClick={() => onSelectCategory(cat.key, cat.defaultFormat, cat.label)}
          >
            <span className="category-label">{cat.label}</span>
            <span className="category-count">
              {cat.wrong === 0 ? '0 問' : `${cat.wrong} 問`}
            </span>
          </button>
        ))}
      </div>
    </div>
  )
}

export default KanbunRedoSelect
