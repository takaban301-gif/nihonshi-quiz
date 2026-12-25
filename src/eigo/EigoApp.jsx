// ============================================================
// 英語・多義語 モジュール（App.jsx からはこのコンポーネントだけを呼ぶ）
//   画面: home → quiz → result / words → word-detail
// ============================================================
import { useState } from 'react'
import './eigo.css'
import MacWindow from '../components/MacWindow'
import { WORDS, WORD_MAP, LEVELS } from './eigoData'
import { pickSession, countWeak, countFlagged, contextPool, commonPool } from './eigoEngine'
import { loadEigoProgress, saveEigoProgress, recordAnswer } from './eigoProgress'
import EigoQuiz from './EigoQuiz'
import EigoResult from './EigoResult'
import EigoWordList from './EigoWordList'
import SenseMap from './SenseMap'

const MODES = [
  { key: 'context', label: '文脈で語義選択', desc: '英文中の下線語の意味を選ぶ' },
  { key: 'common', label: '共通語補充', desc: '3つの英文に共通して入る1語を選ぶ' },
  { key: 'mix', label: 'ミックス', desc: '語義選択7問＋共通語補充3問' },
]

function loadLevel() {
  try {
    const v = localStorage.getItem('eigo-level')
    if (v === null || v === 'all') return 'all'
    return Number(v)
  } catch {
    return 'all'
  }
}

export default function EigoApp({ flags, onToggleFlag, onBack }) {
  const [screen, setScreen] = useState('home')
  const [level, setLevel] = useState(loadLevel)
  const [mode, setMode] = useState(null)
  const [session, setSession] = useState([])
  const [results, setResults] = useState([])
  const [progress, setProgress] = useState(loadEigoProgress)
  const [detailWordId, setDetailWordId] = useState(null)

  function goTo(s) {
    setScreen(s)
    window.scrollTo(0, 0)
  }

  function changeLevel(l) {
    setLevel(l)
    try { localStorage.setItem('eigo-level', String(l)) } catch { /* ignore */ }
  }

  function start(m) {
    const s = pickSession(m, level, progress, flags)
    if (s.length === 0) {
      goTo('home')
      return
    }
    setMode(m)
    setSession(s)
    setResults([])
    goTo('quiz')
  }

  function handleAnswer(item, isCorrect) {
    const next = recordAnswer(progress, item, isCorrect)
    setProgress(next)
    saveEigoProgress(next)
  }

  function handleFinish(r) {
    setResults(r)
    goTo('result')
  }

  const weakCount = countWeak(level, progress)
  const wordCount = WORDS.filter(w => level === 'all' || w.level === level).length

  if (screen === 'quiz') {
    return (
      <EigoQuiz
        key={session.map(s => s.key).join()}
        session={session}
        progress={progress}
        flags={flags}
        onToggleFlag={onToggleFlag}
        onAnswer={handleAnswer}
        onFinish={handleFinish}
        onBack={() => goTo('home')}
      />
    )
  }

  if (screen === 'result') {
    return (
      <EigoResult
        results={results}
        flags={flags}
        onToggleFlag={onToggleFlag}
        onRetry={() => start(mode)}
        onBack={() => goTo('home')}
        onShowWord={id => { setDetailWordId(id); goTo('word-detail') }}
      />
    )
  }

  if (screen === 'words') {
    return (
      <EigoWordList
        level={level}
        progress={progress}
        onBack={() => goTo('home')}
        onSelect={id => { setDetailWordId(id); goTo('word-detail') }}
      />
    )
  }

  if (screen === 'word-detail') {
    const word = WORD_MAP[detailWordId]
    return (
      <MacWindow title={word.word} onBack={() => goTo('words')} backLabel="一覧">
        <div className="pane">
          <SenseMap word={word} progress={progress} showExamples />
        </div>
      </MacWindow>
    )
  }

  const flagCount = countFlagged(flags)

  // home
  return (
    <MacWindow
      title="英語・多義語"
      onBack={onBack}
      right={<button className="mac-tools__btn" onClick={() => goTo('words')}>単語一覧</button>}
    >
      <div className="pane">
        <div className="review-btns">
          <button onClick={() => start('weak')} disabled={weakCount === 0}>
            間違い直し<b>{weakCount} 問</b>
          </button>
          <button onClick={() => start('flag')} disabled={flagCount === 0}>
            <span><i aria-hidden="true">★</i> チェックした問題</span><b>{flagCount} 問</b>
          </button>
        </div>

        <div className="mac-segment" role="group" aria-label="レベル">
          {LEVELS.map(l => (
            <button
              key={l.key}
              className="mac-segment__btn"
              aria-pressed={level === l.key}
              onClick={() => changeLevel(l.key)}
            >
              {l.label}
            </button>
          ))}
        </div>
        <p className="lead">{wordCount}語から10問を出します</p>

        <div className="cards">
          {MODES.map(m => {
            const n = m.key === 'common' ? commonPool(level).length
              : m.key === 'context' ? contextPool(level).length
              : contextPool(level).length + commonPool(level).length
            return (
              <button key={m.key} className="card" onClick={() => start(m.key)} disabled={n === 0}>
                <span className="card__label">{m.label}</span>
                <span className="card__count">{m.desc}</span>
                <span className="card__count">{n} 問</span>
              </button>
            )
          })}
        </div>
      </div>
    </MacWindow>
  )
}
