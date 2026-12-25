import { useState } from 'react'
import MacWindow from './MacWindow'
import FlagButton from './FlagButton'
import Choices from './Choices'
import { questionNo } from '../utils/quiz'

// 空所補充：「本文」（書き下し）の形なら、答えが見えないように括弧書きを分けておく
function splitSentence(sentence) {
  const m = sentence.match(/^(「.*」)（(.*)）$/s)
  return m ? { main: m[1], reading: m[2] } : { main: sentence, reading: '' }
}

function BlankSentence({ text, answer }) {
  const parts = text.split('（　　）')
  return (
    <p className="sentence">
      {parts.map((part, i) => (
        <span key={i}>
          {part}
          {i < parts.length - 1 && (
            <span className={`blank ${answer ? 'is-filled' : ''}`}>{answer ?? '？'}</span>
          )}
        </span>
      ))}
    </p>
  )
}

// 全教科共通の出題画面。items は utils/quiz.js の toItems() で作る
export default function QuizSession({ title, items, isFlagged, onToggleFlag, onAnswer, onFinish, onBack }) {
  const [index, setIndex] = useState(0)
  const [selected, setSelected] = useState(null)
  const [showHint, setShowHint] = useState(false)
  const [results, setResults] = useState([])

  const q = items[index]
  const answered = selected !== null
  const isCorrect = selected === q.correctIndex
  const isLast = index + 1 >= items.length
  const { main, reading } = q.sentence ? splitSentence(q.sentence) : {}

  function select(i) {
    if (answered) return
    const ok = i === q.correctIndex
    setSelected(i)
    setResults(r => [...r, { item: q, isCorrect: ok }])
    onAnswer(q.id, ok)
  }

  function next() {
    if (isLast) {
      onFinish(results)
      return
    }
    // 同じ本文の設問が続くときは、本文まで戻さない
    if (!q.passage || items[index + 1].passage !== q.passage) window.scrollTo(0, 0)
    setIndex(index + 1)
    setSelected(null)
    setShowHint(false)
  }

  return (
    <MacWindow
      title={title}
      onBack={onBack}
      center={`${index + 1} / ${items.length} 問`}
      right={<FlagButton on={isFlagged(q.id)} onToggle={() => onToggleFlag(q.id)} />}
      percent={((index + (answered ? 1 : 0)) / items.length) * 100}
    >
      <div className="quiz">
        {q.passage && (
          <section className="passage">
            <p className="passage__text">{q.passage.passage}</p>
            {q.passage.passageReading && (
              <p className="passage__reading">【書き下し】{q.passage.passageReading}</p>
            )}
            <p className="passage__source">{q.passage.passageSource}</p>
          </section>
        )}

        <p className="quiz__meta">
          <span className="quiz__no">No.{questionNo(q.id)}</span>
          {q.era && <span>{q.category}</span>}
          {q.era && q.difficulty && <span aria-label={`難易度 ${q.difficulty}`}>{'★'.repeat(q.difficulty)}</span>}
        </p>

        {q.question && <p className="quiz__question">{q.question}</p>}
        {q.sentence && (
          <>
            <BlankSentence text={main} answer={answered ? q.choices[q.correctIndex] : null} />
            {answered && reading && <p className="quiz__reading">【書き下し】{reading}</p>}
            {!answered && showHint && (
              <p className="quiz__reading">{q.hint}{reading && <><br />【書き下し】{reading}</>}</p>
            )}
            {!answered && !showHint && (q.hint || reading) && (
              <button className="btn-link" onClick={() => setShowHint(true)}>ヒントを見る</button>
            )}
          </>
        )}

        <Choices choices={q.choices} correctIndex={q.correctIndex} selected={selected} onSelect={select} />

        {answered && (
          <>
            <div className={`feedback ${isCorrect ? 'is-correct' : 'is-wrong'}`} role="status">
              <p className="feedback__label">{isCorrect ? '正解' : '不正解'}</p>
              {!isCorrect && <p>正解：<strong>{q.choices[q.correctIndex]}</strong></p>}
              {q.explanation && <p>{q.explanation}</p>}
            </div>
            <button className="btn-primary" onClick={next}>{isLast ? '結果を見る' : '次の問題へ'}</button>
          </>
        )}
      </div>
    </MacWindow>
  )
}
