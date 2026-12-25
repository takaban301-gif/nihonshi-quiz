import { useEffect, useState } from 'react'
import { SUBJECTS } from '../utils/subjects'
import './SubjectSelect.css'

const THEMES = [
  { key: 'normal', label: '通常' },
  { key: 'pop',    label: 'ポップ' },
  { key: 'game',   label: 'ゲーム' },
]

// アイコンに載せる一文字（色は SubjectSelect.css の .mac-icon--* で指定）
const GLYPHS = {
  history:   '史',
  kobun:     '古',
  gendaibun: '現',
  kanbun:    '漢',
  eigo:      'Aa',
}

const clockFormat = new Intl.DateTimeFormat('ja-JP', {
  timeZone: 'Asia/Tokyo',
  month: 'numeric', day: 'numeric', weekday: 'short',
  hour: '2-digit', minute: '2-digit', hour12: false,
})

function MenuClock() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 10000)
    return () => clearInterval(id)
  }, [])
  return <time dateTime={now.toISOString()}>{clockFormat.format(now)}</time>
}

function SubjectSelect({ onSelectSubject, theme, onChangeTheme }) {
  return (
    <div className="mac-desktop">
      <div className="mac-menubar">
        <span className="mac-menubar__app">受験対策</span>
        <MenuClock />
      </div>

      <main className="mac-window">
        <header className="mac-titlebar">
          <span className="mac-lights" aria-hidden="true"><i /><i /><i /></span>
          <h1 className="mac-titlebar__title">教科を選ぶ</h1>
        </header>

        <div className="mac-grid">
          {Object.entries(SUBJECTS).map(([key, subj]) => (
            <button key={key} className="mac-app" onClick={() => onSelectSubject(key)}>
              <span className={`mac-icon mac-icon--${key}`} aria-hidden="true">
                {GLYPHS[key] ?? subj.icon}
              </span>
              <span className="mac-app__label">{subj.label}</span>
            </button>
          ))}
        </div>

        <footer className="mac-toolbar">
          <span id="mac-theme-label">デザイン</span>
          <div className="mac-segment" role="group" aria-labelledby="mac-theme-label">
            {THEMES.map(t => (
              <button
                key={t.key}
                className="mac-segment__btn"
                aria-pressed={theme === t.key}
                onClick={() => onChangeTheme(t.key)}
              >
                {t.label}
              </button>
            ))}
          </div>
        </footer>
      </main>
    </div>
  )
}

export default SubjectSelect
