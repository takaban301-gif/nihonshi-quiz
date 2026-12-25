// 古文・現代文・漢文の学習記録
//   保存先: localStorage の `${subject}-progress`（kobun-progress など）
//   形: { [category]: { [questionId]: { correct, wrong, lastAnswered, lastCorrect } } }
const keyOf = subject => `${subject}-progress`

export function loadCategoryProgress(subject) {
  try {
    return JSON.parse(localStorage.getItem(keyOf(subject))) ?? {}
  } catch {
    return {}
  }
}

export function saveCategoryProgress(subject, progress) {
  try {
    localStorage.setItem(keyOf(subject), JSON.stringify(progress))
  } catch {
    // 保存できなくても学習は続けられる
  }
}

export function updateCategoryRecord(progress, category, questionId, isCorrect) {
  const cat = progress[category] ?? {}
  const prev = cat[questionId] ?? { correct: 0, wrong: 0 }
  return {
    ...progress,
    [category]: {
      ...cat,
      [questionId]: {
        ...prev,
        correct: prev.correct + (isCorrect ? 1 : 0),
        wrong: prev.wrong + (isCorrect ? 0 : 1),
        lastAnswered: Date.now(),
        // false の間は「間違い直し」リストに載る
        lastCorrect: !!isCorrect,
      },
    },
  }
}

// 「間違い直し」の対象か。lastCorrect が無い旧データは、1回でも間違えていれば対象にする
export function isWrong(rec) {
  if (!rec) return false
  return rec.lastCorrect === undefined ? (rec.wrong ?? 0) > 0 : !rec.lastCorrect
}
