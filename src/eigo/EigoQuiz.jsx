import { useState } from 'react'
import { buildDisplay } from './eigoEngine'
import MacWindow from '../components/MacWindow'
import FlagButton from '../components/FlagButton'
import Choices from '../components/Choices'
import SenseMap, { MarkedSentence } from './SenseMap'

export default function EigoQuiz({ session, progress, flags, onToggleFlag, onAnswer, onFinish, onBack }) {
  const [index, setIndex] = useState(0)
  const [results, setResults] = useState([])
  const [selected, setSelected] = useState(null)
  // 選択肢・例文はセッション開始時に1回だけ確定
  const [display] = useState(() => session.map(buildDisplay))

  const q = display[index]
  const total = display.length
  const answered = selected !== null
  const isCorrect = selected === q.correctIndex
  const isLast = index + 1 >= total

  function choose(i) {
    if (answered) return
    setSelected(i)
    const ok = i === q.correctIndex
    setResults(r => [...r, { q, isCorrect: ok }])
    onAnswer(session[index], ok)
  }

  function next() {
    if (isLast) {
      onFinish(results)
      return
    }
    setIndex(i => i + 1)
    setSelected(null)
    window.scrollTo(0, 0)
  }

  const highlightIds = q.type === 'context' ? [q.senseId] : q.items.map(x => x.sense.id)

  return (
    <MacWindow
      title={q.type === 'context' ? '英語：文脈で語義選択' : '英語：共通語補充'}
      onBack={onBack}
      center={`${index + 1} / ${total} 問`}
      right={<FlagButton on={!!flags[q.key]} onToggle={() => onToggleFlag(q.key)} />}
      percent={((index + (answered ? 1 : 0)) / total) * 100}
    >
      <div className="quiz">
        {q.type === 'context' ? (
          <>
            <p className="eigo-instruction">下線部の意味として最も適切なものを選べ。</p>
            <p className="eigo-sentence" lang="en"><MarkedSentence en={q.ex.en} /></p>
          </>
        ) : (
          <>
            <p className="eigo-instruction">3つの英文の空所に共通して入る語を選べ。</p>
            <ol className="eigo-common-list" lang="en">
              {q.items.map((x, i) => (
                <li key={i} className="eigo-sentence">
                  <MarkedSentence en={x.ex.en} blank={!answered} />
                  {answered && <div className="eigo-common-ja">→ {x.sense.ja}：{x.ex.ja}</div>}
                </li>
              ))}
            </ol>
          </>
        )}

        <Choices
          choices={q.choices}
          correctIndex={q.correctIndex}
          selected={selected}
          onSelect={choose}
          lang={q.type === 'common' ? 'en' : undefined}
        />

        {answered && (
          <>
            <div className={`feedback ${isCorrect ? 'is-correct' : 'is-wrong'}`} role="status">
              <p className="feedback__label">{isCorrect ? '正解' : '不正解'}</p>
              {!isCorrect && <p>正解：<strong>{q.choices[q.correctIndex]}</strong></p>}
              {q.type === 'context' && <p>訳：{q.ex.ja}</p>}
            </div>
            <SenseMap word={q.word} progress={progress} highlightIds={highlightIds} />
            <button className="btn-primary" onClick={next}>{isLast ? '結果を見る' : '次の問題へ'}</button>
          </>
        )}
      </div>
    </MacWindow>
  )
}
