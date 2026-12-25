// 「あとで見直す」チェック
//   形: { [subject]: { [category]: { [questionId]: true } } }
//   正解しても自動では外れない（本人が外すまで残る）
const STORAGE_KEY = 'review-flags'

export function loadFlags() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) ?? {}
  } catch {
    return {}
  }
}

export function saveFlags(flags) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(flags))
  } catch {
    // 保存できなくても学習は続けられる
  }
}

export function toggleFlag(flags, subject, category, id) {
  const cat = { ...flags[subject]?.[category] }
  if (cat[id]) delete cat[id]
  else cat[id] = true
  return { ...flags, [subject]: { ...flags[subject], [category]: cat } }
}
