// 成績画面（components/Stats.jsx）に渡す表を作る
import { ERAS, getEraLabel } from './eras'
import { calcEraStats, calcCategoryStats, getWeakQuestions } from './progress'

// 日本史：時代別・分野別・弱点
export function historyTabs(questions, progress) {
  return [
    {
      key: 'era', label: '時代別',
      rows: ERAS.map(era => {
        const s = calcEraStats(progress, era.key, questions[era.key] ?? [])
        const pct = s.total ? Math.round((s.mastered / s.total) * 100) : 0
        return { key: era.key, label: era.label, value: `${pct}%`, percent: pct, detail: `習得 ${s.mastered}　間違い ${s.review}　未回答 ${s.unseen}（計 ${s.total}問）` }
      }),
    },
    {
      key: 'category', label: '分野別',
      rows: calcCategoryStats(progress, questions).map(c => ({
        key: c.category, label: c.category,
        value: c.correctRate === null ? '未挑戦' : `正答率 ${c.correctRate}%`,
        percent: c.correctRate ?? 0,
        detail: `習得 ${c.mastered}　間違い ${c.review}　未回答 ${c.unseen}（計 ${c.total}問）`,
      })),
    },
    {
      key: 'weak', label: '弱点',
      rows: getWeakQuestions(progress, questions, 30).map(q => ({
        key: q.id, label: getEraLabel(q.eraKey), text: q.question, wrong: q.wrongCount,
      })),
    },
  ]
}

// 古文・現代文・漢文：分野別・弱点（読解は設問ごとに数える）
export function categoryTabs(categories, questions, progress) {
  const weak = []
  const rows = categories.map(cat => {
    const list = (questions[cat.key] ?? []).flatMap(q => q.questions ?? [q])
    const prog = progress[cat.key] ?? {}
    let correct = 0, wrong = 0, answered = 0
    for (const q of list) {
      const id = q.subId ?? q.id
      const rec = prog[id]
      if (!rec) continue
      answered++
      correct += rec.correct ?? 0
      wrong += rec.wrong ?? 0
      if (rec.wrong > 0) weak.push({ key: id, label: cat.label, text: q.question ?? q.sentence, wrong: rec.wrong })
    }
    const rate = correct + wrong ? Math.round((correct / (correct + wrong)) * 100) : null
    return {
      key: cat.key, label: cat.label,
      value: rate === null ? '未挑戦' : `正答率 ${rate}%`,
      percent: rate ?? 0,
      detail: `正解 ${correct}　不正解 ${wrong}　未回答 ${list.length - answered}（計 ${list.length}問）`,
    }
  })
  return [
    { key: 'category', label: '分野別', rows },
    { key: 'weak', label: '弱点', rows: weak.sort((a, b) => b.wrong - a.wrong) },
  ]
}
