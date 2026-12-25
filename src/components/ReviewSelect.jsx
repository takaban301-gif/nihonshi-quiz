import MacWindow from './MacWindow'

const TEXT = {
  wrong: {
    title: '間違い直し',
    lead: '間違えた問題だけを出します。正解するとリストから消えます。',
    empty: '間違えた問題はありません。',
  },
  flag: {
    title: 'チェックした問題',
    lead: 'チェックした問題だけを出します。★ をもう一度押すまでリストに残ります。',
    empty: 'チェックした問題はありません。出題画面の「☆ チェック」で追加できます。',
  },
}

// 見直し対象を分野別に並べる。rows: [{ key, label, count }]
export default function ReviewSelect({ subjectLabel, mode, rows, onSelect, onBack }) {
  const t = TEXT[mode]
  const hit = rows.filter(r => r.count > 0)
  return (
    <MacWindow title={`${subjectLabel}：${t.title}`} onBack={onBack}>
      <div className="pane">
        <p className="lead">{hit.length ? t.lead : t.empty}</p>
        <div className="cards">
          {hit.map(r => (
            <button key={r.key} className="card" onClick={() => onSelect(r.key)}>
              <span className="card__label">{r.label}</span>
              <span className="card__count">{r.count} 問</span>
            </button>
          ))}
        </div>
      </div>
    </MacWindow>
  )
}
