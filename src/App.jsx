import { useState } from 'react'
import { MacDesktop } from './components/MacWindow'
import SubjectSelect from './components/SubjectSelect'
import EraSelect from './components/EraSelect'
import CategorySelect from './components/CategorySelect'
import ReviewSelect from './components/ReviewSelect'
import QuizSession from './components/QuizSession'
import SessionResult from './components/SessionResult'
import Stats from './components/Stats'
import EigoApp from './eigo/EigoApp'

import { ALL_QUESTIONS, KOBUN_QUESTIONS, GENDAIBUN_QUESTIONS, KANBUN_QUESTIONS } from './data'
import { ERAS } from './utils/eras'
import { SUBJECTS, KOBUN_CATEGORIES, GENDAIBUN_CATEGORIES, KANBUN_CATEGORIES } from './utils/subjects'
import { loadProgress, saveProgress, updateQuestionRecord, isReview } from './utils/progress'
import { loadCategoryProgress, saveCategoryProgress, updateCategoryRecord, isWrong } from './utils/categoryProgress'
import { loadFlags, saveFlags, toggleFlag } from './utils/flags'
import { historyTabs, categoryTabs } from './utils/statsTabs'
import {
  pickFreshQuestions, pickFreshDokkaiPassages, pickMatching, pickMatchingPassages, toItems,
} from './utils/quiz'
import './mac.css'

// 教科ごとの設定（英語は eigo/ の独立モジュール）
//   間違えた問題は通常出題から外し、「間違い直し」にまとめる。日本史だけ記録の形が違うので判定も別
const CONFIG = {
  history:   { questions: ALL_QUESTIONS,       categories: ERAS,                 isWrong: isReview },
  kobun:     { questions: KOBUN_QUESTIONS,     categories: KOBUN_CATEGORIES,     isWrong },
  gendaibun: { questions: GENDAIBUN_QUESTIONS, categories: GENDAIBUN_CATEGORIES, isWrong },
  kanbun:    { questions: KANBUN_QUESTIONS,    categories: KANBUN_CATEGORIES,    isWrong },
}

// 分野内の全問題ID（読解は設問ごと）
const idsOf = questions => questions.flatMap(q => q.questions?.map(sub => sub.subId) ?? [q.id])

function App() {
  const [theme, setTheme] = useState(() => localStorage.getItem('app-theme') ?? 'normal')
  // 'home' | 'select' | 'review' | 'stats' | 'quiz' | 'result'
  const [screen, setScreen] = useState('home')
  const [subject, setSubject] = useState(null)
  const [category, setCategory] = useState(null)
  const [mode, setMode] = useState('normal') // 'normal' | 'wrong'（間違い直し） | 'flag'（チェックした問題）
  const [items, setItems] = useState([])
  const [results, setResults] = useState([])
  const [flags, setFlags] = useState(loadFlags)
  const [progress, setProgress] = useState(() => ({
    history: loadProgress(),
    kobun: loadCategoryProgress('kobun'),
    gendaibun: loadCategoryProgress('gendaibun'),
    kanbun: loadCategoryProgress('kanbun'),
  }))

  const config = CONFIG[subject]
  const subjectLabel = SUBJECTS[subject]?.label
  const categoryLabel = config?.categories.find(c => c.key === category)?.label
  const subjectProgress = progress[subject]

  function goTo(name) {
    setScreen(name)
    window.scrollTo(0, 0)
  }

  function changeTheme(t) {
    setTheme(t)
    localStorage.setItem('app-theme', t)
  }

  function handleToggleFlag(subj, cat, id) {
    const next = toggleFlag(flags, subj, cat, id)
    setFlags(next)
    saveFlags(next)
  }

  // 見直しの対象か（m: 'wrong' | 'flag'）
  const matcher = (m, cat) => id =>
    m === 'wrong' ? config.isWrong(subjectProgress[cat]?.[id]) : !!flags[subject]?.[cat]?.[id]
  const countIn = (m, cat) => idsOf(config.questions[cat] ?? []).filter(matcher(m, cat)).length
  const countAll = m => config.categories.reduce((n, c) => n + countIn(m, c.key), 0)

  function start(cat, m) {
    const raw = config.questions[cat] ?? []
    const prog = subjectProgress[cat]
    const format = config.categories.find(c => c.key === cat)?.defaultFormat ?? '4択'
    const dokkai = format === '読解'
    const recentKey = m === 'normal' ? `${subject}_${cat}` : `${subject}_${m}_${cat}`

    let session
    if (m !== 'normal') {
      session = dokkai
        ? pickMatchingPassages(raw, matcher(m, cat), 5, recentKey)
        : pickMatching(raw, matcher(m, cat), 10, recentKey)
    } else {
      session = dokkai
        ? pickFreshDokkaiPassages(raw, prog, config.isWrong, 5, recentKey)
        : pickFreshQuestions(raw, prog, config.isWrong, 10, recentKey)
    }

    setMode(m)
    if (session.length === 0) { // 全部直し終えた・全部外した場合
      goTo(m === 'normal' ? 'select' : 'review')
      return
    }
    setCategory(cat)
    setItems(toItems(session, format))
    goTo('quiz')
  }

  function handleAnswer(id, ok) {
    const update = subject === 'history' ? updateQuestionRecord : updateCategoryRecord
    const next = update(subjectProgress, category, id, ok)
    setProgress({ ...progress, [subject]: next })
    if (subject === 'history') saveProgress(next)
    else saveCategoryProgress(subject, next)
  }

  const goBackFromQuiz = () => goTo(mode === 'normal' ? 'select' : 'review')
  const openReview = m => { setMode(m); goTo('review') }
  const flagProps = {
    isFlagged: id => !!flags[subject]?.[category]?.[id],
    onToggleFlag: id => handleToggleFlag(subject, category, id),
  }
  const modeLabel = { normal: '', wrong: '（間違い直し）', flag: '（チェック）' }[mode]
  const quizTitle = `${subjectLabel}：${categoryLabel}${modeLabel}`

  let view
  if (screen === 'home') {
    view = (
      <SubjectSelect
        theme={theme}
        onChangeTheme={changeTheme}
        onSelectSubject={key => { setSubject(key); goTo('select') }}
      />
    )
  } else if (subject === 'eigo') {
    view = (
      <EigoApp
        flags={flags.eigo?.all ?? {}}
        onToggleFlag={id => handleToggleFlag('eigo', 'all', id)}
        onBack={() => goTo('home')}
      />
    )
  } else if (screen === 'select' && subject === 'history') {
    view = (
      <EraSelect
        allQuestions={ALL_QUESTIONS}
        progress={subjectProgress}
        wrongCount={countAll('wrong')}
        flagCount={countAll('flag')}
        onSelect={cat => start(cat, 'normal')}
        onReview={openReview}
        onShowStats={() => goTo('stats')}
        onBack={() => goTo('home')}
      />
    )
  } else if (screen === 'select') {
    view = (
      <CategorySelect
        title={subjectLabel}
        rows={config.categories.map(c => {
          const ids = idsOf(config.questions[c.key] ?? [])
          return {
            key: c.key,
            label: c.label,
            total: ids.length,
            answered: ids.filter(id => subjectProgress[c.key]?.[id]).length,
            exhausted: (config.questions[c.key] ?? []).every(q => idsOf([q]).some(matcher('wrong', c.key))),
          }
        })}
        wrongCount={countAll('wrong')}
        flagCount={countAll('flag')}
        onSelect={cat => start(cat, 'normal')}
        onReview={openReview}
        onShowStats={() => goTo('stats')}
        onBack={() => goTo('home')}
      />
    )
  } else if (screen === 'review') {
    view = (
      <ReviewSelect
        subjectLabel={subjectLabel}
        mode={mode}
        rows={config.categories.map(c => ({ key: c.key, label: c.label, count: countIn(mode, c.key) }))}
        onSelect={cat => start(cat, mode)}
        onBack={() => goTo('select')}
      />
    )
  } else if (screen === 'stats') {
    view = (
      <Stats
        title={`${subjectLabel}：成績`}
        tabs={subject === 'history'
          ? historyTabs(ALL_QUESTIONS, subjectProgress)
          : categoryTabs(config.categories, config.questions, subjectProgress)}
        onBack={() => goTo('select')}
      />
    )
  } else if (screen === 'quiz') {
    view = (
      <QuizSession
        key={items.map(i => i.id).join()}
        title={quizTitle}
        items={items}
        onAnswer={handleAnswer}
        onFinish={r => { setResults(r); goTo('result') }}
        onBack={goBackFromQuiz}
        {...flagProps}
      />
    )
  } else {
    view = (
      <SessionResult
        title={quizTitle}
        results={results}
        onRetry={() => start(category, mode)}
        retryLabel={mode === 'normal' ? '続けて解く' : '残りを続けて解く'}
        onBack={goBackFromQuiz}
        backLabel={mode === 'normal' ? '分野の選択に戻る' : '見直しの一覧に戻る'}
        {...flagProps}
      />
    )
  }

  return <MacDesktop theme={theme}>{view}</MacDesktop>
}

export default App
