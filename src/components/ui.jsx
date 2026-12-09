import React, { useEffect, useState } from 'react'
import ReactDOM from 'react-dom'
import { useLang, statusKey, STATUS_KEYS } from '../i18n'

export const KegMark = ({ size = 20, color = 'currentColor' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <ellipse cx="12" cy="5" rx="7" ry="3" />
    <path d="M5 5v14c0 1.66 3.13 3 7 3s7-1.34 7-3V5" />
    <path d="M5 12c0 1.66 3.13 3 7 3s7-1.34 7-3" />
  </svg>
)

export const Icon = {
  plus: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>,
  x: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>,
  check: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12l5 5 9-10" /></svg>,
  alert: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M12 7v6M12 16.5v.5" /></svg>,
  refresh: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7" /></svg>,
  out: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 17l5-5-5-5M15 12H4" /></svg>,
}

export function StatusPill({ status }) {
  const { t } = useLang()
  const key = statusKey(status)
  const label = key === 'other' ? (status || '—') : t.status[key]
  return <span className={`pill ${key}`} title={status}>{label}</span>
}

export function useNarrow(max = 760) {
  const q = `(max-width: ${max}px)`
  const [narrow, setNarrow] = useState(() => typeof window !== 'undefined' && window.matchMedia(q).matches)
  useEffect(() => {
    const mq = window.matchMedia(q)
    const on = () => setNarrow(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [q])
  return narrow
}

export function Toast({ toast }) {
  if (!toast) return null
  return (
    <div className={`toast ${toast.type === 'error' ? 'error' : ''}`} role="status" aria-live="polite">
      {toast.type === 'error' ? Icon.alert : Icon.check}
      <span>{toast.msg}</span>
    </div>
  )
}

export function useToast() {
  const [toast, setToast] = useState(null)
  useEffect(() => {
    if (!toast) return
    const id = setTimeout(() => setToast(null), 3200)
    return () => clearTimeout(id)
  }, [toast])
  return [toast, (msg, type = 'success') => setToast({ msg, type, at: Date.now() })]
}

export function Dialog({ title, onClose, children, footer, narrow }) {
  const { t } = useLang()
  useEffect(() => {
    const onKey = e => { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = prev }
  }, [onClose])
  return ReactDOM.createPortal(
    <div className="dlg-back" onMouseDown={e => { if (e.target === e.currentTarget) onClose() }}>
      <div className={`dlg ${narrow ? 'narrow' : ''}`} role="dialog" aria-modal="true" aria-labelledby="dlg-title">
        <header>
          <h3 id="dlg-title">{title}</h3>
          <button type="button" className="x" onClick={onClose} aria-label={t.dlg.close}>{Icon.x}</button>
        </header>
        <div className="body">{children}</div>
        <footer>{footer}</footer>
      </div>
    </div>,
    document.body
  )
}

// Counts per status, in lifecycle order. With onPick, each cell filters the list.
export function StatusCounts({ kegs, title, meta, action, active, onPick }) {
  const { t } = useLang()
  const counts = kegs.reduce((acc, k) => { const s = statusKey(k.status); acc[s] = (acc[s] || 0) + 1; return acc }, {})
  const keys = [...STATUS_KEYS, ...['washing', 'other'].filter(k => counts[k])]
  const Cell = onPick ? 'button' : 'div'
  return (
    <section className="ticket" aria-label={title}>
      <div className="ticket-head">
        <h2>{title}</h2>
        <span className="meta">{meta}</span>
        {action}
      </div>
      <div className={`counts ${keys.length > 5 ? 'six' : ''}`}>
        {keys.map(k => (
          <Cell key={k} className="count" {...(onPick ? { type: 'button', 'aria-pressed': active === k, onClick: () => onPick(active === k ? null : k) } : {})}>
            <b className={k === 'dirty' || k === 'remote' ? 'alarm' : ''}>{counts[k] || 0}</b>
            <span className="lbl"><span className="long">{t.status[k]}</span><span className="short">{t.statusShort[k]}</span></span>
          </Cell>
        ))}
      </div>
    </section>
  )
}
