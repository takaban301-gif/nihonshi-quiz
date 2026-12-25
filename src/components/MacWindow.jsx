import { useEffect, useState } from 'react'

const clockFormat = new Intl.DateTimeFormat('ja-JP', {
  timeZone: 'Asia/Tokyo',
  month: 'numeric', day: 'numeric', weekday: 'short',
  hour: '2-digit', minute: '2-digit', hour12: false,
})

function MenuClock() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 10000)
    return () => clearInterval(id)
  }, [])
  return <time dateTime={now.toISOString()}>{clockFormat.format(now)}</time>
}

// 壁紙とメニューバー。全画面共通で、App が一度だけ置く
export function MacDesktop({ theme, children }) {
  return (
    <div className="mac-desktop" data-theme={theme}>
      <div className="mac-menubar">
        <span className="mac-menubar__app">受験対策</span>
        <MenuClock />
      </div>
      {children}
    </div>
  )
}

// 1画面 = 1ウィンドウ。onBack / center / right のどれかがあればツールバーを出す
//   percent: 0〜100 を渡すとツールバーの下に進み具合の線を出す
export default function MacWindow({ title, onBack, backLabel = '戻る', center, right, percent, compact, children }) {
  return (
    <main className={`mac-window ${compact ? 'mac-window--compact' : ''}`}>
      <header className="mac-titlebar">
        <span className="mac-lights" aria-hidden="true"><i /><i /><i /></span>
        <h1 className="mac-titlebar__title">{title}</h1>
      </header>
      {(onBack || center || right) && (
        <div className="mac-tools">
          {onBack && (
            <button className="mac-tools__back" onClick={onBack}>
              <span aria-hidden="true">‹</span>{backLabel}
            </button>
          )}
          <div className="mac-tools__center">{center}</div>
          <div className="mac-tools__right">{right}</div>
        </div>
      )}
      {percent !== undefined && (
        <div className="mac-progress"><div style={{ width: `${percent}%` }} /></div>
      )}
      {children}
    </main>
  )
}
