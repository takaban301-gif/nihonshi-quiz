// 漢文用の進捗管理（gendaibunProgress.js と同じ構造）
const STORAGE_KEY = 'kanbun-progress'

export function loadKanbunProgress() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : {}
  } catch {
    return {}
  }
}

export function saveKanbunProgress(progress) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress))
  } catch {
    // ignore
  }
}

export function updateKanbunRecord(progress, category, questionId, isCorrect) {
  const catProgress = progress[category] ?? {}
  const prev = catProgress[questionId] ?? { correct: 0, wrong: 0, lastAnswered: null }
  const updated = {
    ...prev,
    correct: prev.correct + (isCorrect ? 1 : 0),
    wrong:   prev.wrong   + (isCorrect ? 0 : 1),
    lastAnswered: Date.now(),
    // 直近の解答が正解だったか。false の間は「間違い直し」リストに載る
    lastCorrect: !!isCorrect,
  }
  return {
    ...progress,
    [category]: {
      ...catProgress,
      [questionId]: updated,
    },
  }
}

// 「間違い直し」リストに載っている問題か
//   - 直近の解答が不正解（lastCorrect === false）
//   - 旧データ（lastCorrect なし）は、1回でも間違えたことがあれば載せる
export function isKanbunWrong(rec) {
  if (!rec) return false
  if (rec.lastCorrect === false) return true
  if (rec.lastCorrect === undefined) return (rec.wrong ?? 0) > 0
  return false
}

// 問題ID（例: kanbun_kusho_012 / goi_003 / kanbun_dokkai_001_2）から通し番号を作る
//   → "12" / "3" / "1-2"
export function kanbunQuestionNo(id) {
  if (!id) return ''
  const nums = String(id).match(/\d+/g)
  if (!nums) return ''
  return nums.map(n => String(parseInt(n, 10))).join('-')
}

// カテゴリごとの「間違い直し」対象数
//   questions: そのカテゴリの問題配列 / isDokkai: 読解（パッセージ構造）か
export function countKanbunWrong(questions, catProgress, isDokkai) {
  const prog = catProgress ?? {}
  if (isDokkai) {
    return (questions ?? []).reduce(
      (sum, p) => sum + (p.questions ?? []).filter(sub => isKanbunWrong(prog[sub.subId])).length,
      0
    )
  }
  return (questions ?? []).filter(q => isKanbunWrong(prog[q.id])).length
}
