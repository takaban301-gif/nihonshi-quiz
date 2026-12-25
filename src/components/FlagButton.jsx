// 「あとで見直す」チェックの切り替え
export default function FlagButton({ on, onToggle }) {
  return (
    <button className="flag-btn" aria-pressed={on} onClick={onToggle}>
      <span aria-hidden="true">{on ? '★' : '☆'}</span>
      {on ? 'チェック済' : 'チェック'}
    </button>
  )
}
