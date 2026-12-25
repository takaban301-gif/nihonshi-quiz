import { useState } from 'react'
import MacWindow from './MacWindow'

// 成績画面。tabs: [{ key, label, rows }]
//   rows（集計）: [{ key, label, value, percent, detail }]
//   rows（弱点）: [{ key, label, text, wrong }]
export default function Stats({ title, tabs, onBack }) {
  const [tab, setTab] = useState(tabs[0].key)
  const current = tabs.find(t => t.key === tab)
  return (
    <MacWindow title={title} onBack={onBack}>
      <div className="pane">
        <div className="mac-segment" role="group" aria-label="表示の切り替え">
          {tabs.map(t => (
            <button key={t.key} className="mac-segment__btn" aria-pressed={tab === t.key} onClick={() => setTab(t.key)}>
              {t.label}
            </button>
          ))}
        </div>
        {current.rows.length === 0 && <p className="lead">間違えた問題はありません。</p>}
        <ul className="rows">
          {current.rows.map(r => (
            <li key={r.key} className="row row--stack">
              <span className="row__head">
                <strong>{r.label}</strong>
                <span>{r.text ? `${r.wrong}回不正解` : r.value}</span>
              </span>
              {r.text
                ? <span>{r.text}</span>
                : (
                  <>
                    <span className="meter"><i style={{ width: `${r.percent}%` }} /></span>
                    <small>{r.detail}</small>
                  </>
                )}
            </li>
          ))}
        </ul>
      </div>
    </MacWindow>
  )
}
