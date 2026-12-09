import React, { useState } from 'react'
import { supabase } from '../supabaseClient'
import { useLang } from '../i18n'
import { KegMark } from './ui'

export default function Login() {
  const { t, toggleLang } = useLang()
  const [email, setEmail]       = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading]   = useState(false)
  const [error, setError]       = useState(null)

  const handleLogin = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) setError(/invalid/i.test(error.message) ? t.login.badCreds : error.message)
    setLoading(false)
  }

  return (
    <div className="app-root login">
      <header className="shell">
        <div className="shell-in">
          <div className="brand"><KegMark color="#E7EAED" />Madueño<span className="dot" />{t.appName}</div>
          <div className="tools">
            <button type="button" className="ghost" onClick={toggleLang} aria-label={t.langLabel}>{t.lang}</button>
          </div>
        </div>
      </header>

      <div className="login-card">
        <form onSubmit={handleLogin}>
          <div>
            <h1>{t.login.title}</h1>
            <p className="lede">{t.login.lede}</p>
          </div>
          <label className="field">
            <span>{t.login.email}</span>
            <input className="input" type="email" required autoComplete="email" inputMode="email"
              value={email} onChange={e => setEmail(e.target.value)} />
          </label>
          <label className="field">
            <span>{t.login.password}</span>
            <input className="input" type="password" required autoComplete="current-password"
              value={password} onChange={e => setPassword(e.target.value)} />
          </label>
          {error && <p className="err" role="alert">{error}</p>}
          <button type="submit" className="btn signal" disabled={loading}>
            {loading ? t.login.submitting : t.login.submit}
          </button>
        </form>
        <p className="foot">{t.login.foot}</p>
      </div>
    </div>
  )
}
