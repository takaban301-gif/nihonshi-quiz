import { useState, useMemo, useRef } from 'react'
import { shuffle } from '../../utils/quiz'
import { kanbunQuestionNo } from '../../utils/kanbunProgress'

// 選択肢をシャッフルして正解インデックスを記録
function buildKushoForDisplay(q) {
  const indexed = q.choices.map((text, i) => ({ text, originalIndex: i }))
  const shuffled = shuffle(indexed)
  return {
    ...q,
    displayChoices: shuffled.map(c => c.text),
    correctDisplayIndex: shuffled.findIndex(c => c.originalIndex === q.answer),
  }
}

// blindMode: ヒントと書き下し（括弧書き）を最初は隠す（答えが丸わかりになるのを防ぐ）
// showNo   : 問題の通し番号（No.）を表示する
function KobunQuizKusho({ eraKey, sessionQuestions, onAnswer, onFinish, onBack, blindMode = false, showNo = false }) {
  const [idx, setIdx] = useState(0)
  const [answered, setAnswered] = useState(null)
  const [results, setResults] = useState([])
  const [showHint, setShowHint] = useState(false)
  // state更新の非同期問題を避けるためrefで最新resultsを保持
  const resultsRef = useRef([])

  // マウント時に全問の選択肢をシャッフル（一度だけ）
  const shuffledQuestions = useMemo(() => {
    return sessionQuestions.map(q => buildKushoForDisplay(q))
  }, [sessionQuestions])

  const q = shuffledQuestions[idx]
  if (!q) return null

  function handleChoice(choiceIdx) {
    if (answered !== null) return
    const isCorrect = choiceIdx === q.correctDisplayIndex
    setAnswered(choiceIdx)
    onAnswer(q.id, isCorrect)
    const no = showNo ? kanbunQuestionNo(q.id) : undefined
    const newResults = [...resultsRef.current, { isCorrect, question: { ...q, no: q.no ?? no } }]
    resultsRef.current = newResults
    setResults(newResults)
  }

  function next() {
    if (idx < shuffledQuestions.length - 1) {
      setIdx((i) => i + 1)
      setAnswered(null)
      setShowHint(false)
    } else {
      onFinish(resultsRef.current)
    }
  }

  const progress = ((idx + (answered !== null ? 1 : 0)) / shuffledQuestions.length) * 100

  // blindMode: 「本文」と末尾の括弧書き（書き下し等）に分け、括弧書きは後出しにする
  let mainSentence = q.sentence
  let reading = ''
  if (blindMode) {
    const m = q.sentence.match(/^(「.*」)（(.*)）$/s)
    if (m) {
      mainSentence = m[1]
      reading = m[2]
    }
  }
  const noLabel = showNo ? kanbunQuestionNo(q.id) : ''

  // 空欄を分割して表示
  const parts = mainSentence.split('（　　）')

  return (
    <div className="quiz-session">
      <div className="quiz-header">
        <button className="back-btn" onClick={onBack}>← 戻る</button>
        <span className="quiz-progress-text">{idx + 1} / {shuffledQuestions.length}</span>
      </div>
      <div className="progress-bar">
        <div className="progress-fill" style={{ width: `${progress}%` }} />
      </div>

      {noLabel && <span className="question-no">No.{noLabel}</span>}
      <div className="sentence-box">
        {parts.map((part, i) => (
          <span key={i}>
            {part}
            {i < parts.length - 1 && (
              <span className={`blank-mark ${answered !== null ? 'filled' : ''}`}>
                {answered !== null ? q.displayChoices[q.correctDisplayIndex] : '？'}
              </span>
            )}
          </span>
        ))}
      </div>
      {!blindMode && q.hint && <p className="hint-text">💡 {q.hint}</p>}
      {blindMode && answered === null && (q.hint || reading) && (
        showHint ? (
          <>
            {q.hint && <p className="hint-text">💡 {q.hint}</p>}
            {reading && <p className="reading-text">【書き下し】{reading}</p>}
          </>
        ) : (
          <button className="hint-toggle-btn" onClick={() => setShowHint(true)}>
            💡 ヒントを見る
          </button>
        )
      )}
      {blindMode && answered !== null && reading && (
        <p className="reading-text">【書き下し】{reading}</p>
      )}

      <div className="choices">
        {q.displayChoices.map((c, i) => {
          let state = ''
          if (answered !== null) {
            if (i === q.correctDisplayIndex) state = 'correct'
            else if (i === answered) state = 'wrong'
          }
          return (
            <button
              key={i}
              className={`choice-btn ${state}`}
              onClick={() => handleChoice(i)}
              disabled={answered !== null}
            >
              {String.fromCharCode(65 + i)}. {c}
            </button>
          )
        })}
      </div>

      {answered !== null && (
        <>
          <div className="explanation-box">{q.explanation}</div>
          <button className="next-btn" onClick={next}>
            {idx < shuffledQuestions.length - 1 ? '次の問題 →' : '結果を見る'}
          </button>
        </>
      )}
    </div>
  )
}

export default KobunQuizKusho
