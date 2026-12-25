// 配列をシャッフル（Fisher-Yates）
export function shuffle(arr) {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

// ============================================================
//  直近に出した問題を覚えておくクールダウン（マンネリ防止）
//  「一度間違えると同じ問題が最初に何度も出る／同じ問題しか出ない」
//  対策として、直近に出したIDを localStorage に記録し、次回の選択で
//  後ろに回す（除外はしない）。
// ============================================================
const RECENT_PREFIX = 'quiz_recent_'
const RECENT_MAX = 24 // 直近この件数を「最近見た」とみなす（≒直近2〜3セッション分）

export function getRecent(key) {
  if (!key) return []
  try {
    const raw = localStorage.getItem(RECENT_PREFIX + key)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

export function pushRecent(key, ids) {
  if (!key || !ids?.length) return
  try {
    const prev = getRecent(key)
    // 新しい順に並べ、重複を除いて上限まで
    const merged = [...ids, ...prev].filter((v, i, a) => a.indexOf(v) === i)
    localStorage.setItem(RECENT_PREFIX + key, JSON.stringify(merged.slice(0, RECENT_MAX)))
  } catch {
    /* localStorage 不可でも動作は継続 */
  }
}

// 直近に出したものを後ろへ回す（fresh を前、seen を後ろ。除外はしない）
function deprioritizeRecent(list, recentSet, idOf) {
  if (!recentSet || recentSet.size === 0) return list
  const fresh = []
  const seen = []
  for (const item of list) {
    ;(recentSet.has(idOf(item)) ? seen : fresh).push(item)
  }
  return [...fresh, ...seen]
}

// tier（review / unseen / mastered）を混合してセッションを組み立てる共通処理
//   - review は出しすぎない（上限 reviewCap）。残りは unseen → mastered → 余った review で補充
//   - 直近に出した問題は各 tier 内で後ろに回す
//   - 最後に全体をシャッフルして「復習が必ず先頭」になるのを防ぐ
//   - 選んだIDを recent に記録
function buildSession({ review, unseen, mastered }, count, recentKey, idOf) {
  const recentSet = new Set(getRecent(recentKey))
  const order = (arr) => deprioritizeRecent(shuffle(arr), recentSet, idOf)

  const r = order(review)
  const u = order(unseen)
  const m = order(mastered)

  const reviewCap = Math.max(1, Math.ceil(count * 0.6)) // 復習はセッションの最大6割まで

  const picked = []
  const pickedIds = new Set()
  const take = (arr, max) => {
    let added = 0
    for (const item of arr) {
      if (picked.length >= count) break
      if (max != null && added >= max) break
      const id = idOf(item)
      if (pickedIds.has(id)) continue
      picked.push(item)
      pickedIds.add(id)
      added++
    }
  }

  take(r, reviewCap) // まず復習を上限まで
  take(u)            // 次に未出題で埋める（毎回ここが混ざるので変化が出る）
  take(m)            // それでも足りなければ習得済み
  take(r)            // まだ足りなければ残りの復習で補充

  const session = shuffle(picked.slice(0, count)) // 全体シャッフルで出題順を毎回変える
  pushRecent(recentKey, session.map(idOf))
  return session
}

// ============================================================
//  間違えた問題は通常セッションに出さず、「間違い直し」メニューで扱う
// ============================================================
// 通常セッション（4択・空所補充）: 間違い直しリストの問題は出さない。未出題 → 正解済み の順で選ぶ
export function pickFreshQuestions(questions, categoryProgress, isWrong, count = 10, recentKey = null) {
  const prog = categoryProgress ?? {}
  const pool = questions.filter(q => !isWrong(prog[q.id]))
  const unseen   = pool.filter(q => !prog[q.id])
  const mastered = pool.filter(q => prog[q.id])
  return buildSession({ review: [], unseen, mastered }, count, recentKey, q => q.id)
}

// 見直しセッション（4択・空所補充）: match(id) が真の問題だけを出す（間違い直し・チェックした問題で共用）
export function pickMatching(questions, match, count = 10, recentKey = null) {
  const hit = questions.filter(q => match(q.id))
  return buildSession({ review: hit, unseen: [], mastered: [] }, count, recentKey, q => q.id)
}

// 通常セッション（読解）: 間違いのある設問を含むパッセージは出さない
export function pickFreshDokkaiPassages(passages, categoryProgress, isWrong, count = 5, recentKey = null) {
  const prog = categoryProgress ?? {}
  const pool = passages.filter(p => !p.questions.some(sub => isWrong(prog[sub.subId])))
  const unseen   = pool.filter(p => !p.questions.some(sub => prog[sub.subId]))
  const mastered = pool.filter(p => p.questions.some(sub => prog[sub.subId]))
  const idOf = p => p.id ?? p.questions?.[0]?.subId
  return buildSession({ review: [], unseen, mastered }, count, recentKey, idOf)
}

// 見直しセッション（読解）: match(subId) が真の設問だけを残したパッセージを返す
export function pickMatchingPassages(passages, match, count = 5, recentKey = null) {
  const hit = passages
    .map(p => ({ ...p, questions: p.questions.filter(sub => match(sub.subId)) }))
    .filter(p => p.questions.length > 0)
  return buildSession({ review: hit, unseen: [], mastered: [] }, count, recentKey, p => p.id)
}

// 問題ID（例: tango_003 / kanbun_dokkai_001_2）→ 通し番号（"3" / "1-2"）
export function questionNo(id) {
  return (String(id ?? '').match(/\d+/g) ?? []).map(n => String(parseInt(n, 10))).join('-')
}

// 出題データを、画面（QuizSession）が扱う1問ずつの形にそろえる
//   4択・空所補充: 1問 → 1件 ／ 読解: 設問ごとに1件（本文 passage を共有）
export function toItems(session, format) {
  const flat = format === '読解'
    ? session.flatMap(p => p.questions.map((sub, i) => ({
        ...sub,
        id: sub.subId,
        passage: p,
        // 解説は大問単位なので、最後の設問でだけ見せる
        explanation: i === p.questions.length - 1 ? p.explanation : '',
      })))
    : session
  return flat.map(q => {
    const correct = q.answerIndex ?? q.answer
    const order = shuffle(q.choices.map((_, i) => i))
    return { ...q, choices: order.map(i => q.choices[i]), correctIndex: order.indexOf(correct) }
  })
}
