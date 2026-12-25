import { SUBJECTS } from '../utils/subjects'
import MacWindow from './MacWindow'

const THEMES = [
  { key: 'normal', label: '通常' },
  { key: 'pop',    label: 'ポップ' },
  { key: 'game',   label: 'ゲーム' },
]

// アイコンに載せる一文字（色は mac.css の .mac-icon--* で指定）
const GLYPHS = {
  history:   '史',
  kobun:     '古',
  gendaibun: '現',
  kanbun:    '漢',
  eigo:      'Aa',
}

function SubjectSelect({ onSelectSubject, theme, onChangeTheme }) {
  return (
    <MacWindow title="教科を選ぶ" compact>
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
    </MacWindow>
  )
}

export default SubjectSelect
