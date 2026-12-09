import React, { useState, useEffect } from 'react'
import { supabase } from './supabaseClient'
import KegTracker from './components/KegTracker'
import Inventory from './components/Inventory'
import Login from './components/Login'
import { KegMark, Icon } from './components/ui'
import { LangProvider, useLang } from './i18n'

const TABS = ['tracker', 'inventory']

function Shell() {
  const { t, toggleLang } = useLang()
  const [session, setSession] = useState(undefined) // undefined = still checking
  const [activeTab, setActiveTab] = useState('tracker')
  const [addRequest, setAddRequest] = useState(0)    // bumps to open "Registrar barril" from the phone nav

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => setSession(session))
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => setSession(session))
    return () => subscription.unsubscribe()
  }, [])

  if (session === undefined) {
    return <div className="app-root"><div className="loading">{t.loading}</div></div>
  }
  if (!session) return <Login />

  const requestAdd = () => { setActiveTab('tracker'); setAddRequest(n => n + 1) }

  return (
    <div className="app-root">
      <header className="shell">
        <div className="shell-in">
          <div className="brand"><KegMark color="#E7EAED" /><span className="full">Madueño</span><span className="dot full" />{t.appName}</div>

          <nav aria-label={t.navLabel}>
            {TABS.map(id => (
              <button key={id} type="button" onClick={() => setActiveTab(id)} aria-current={activeTab === id ? 'page' : undefined}>
                {t.nav[id]}
              </button>
            ))}
          </nav>

          <div className="tools">
            <span className="who" title={session.user.email}>{session.user.email}</span>
            <button type="button" className="ghost" onClick={toggleLang} aria-label={t.langLabel}>{t.lang}</button>
            <button type="button" className="ghost" onClick={() => supabase.auth.signOut()} aria-label={t.signOut}>
              {Icon.out}<span className="signout-txt">{t.signOut}</span>
            </button>
          </div>
        </div>
      </header>

      <main className="app-main">
        {activeTab === 'tracker' && <KegTracker addRequest={addRequest} />}
        {activeTab === 'inventory' && <Inventory />}
      </main>

      <nav className="bottom-nav" aria-label={t.navLabel}>
        <button type="button" onClick={() => setActiveTab('tracker')} aria-current={activeTab === 'tracker' ? 'page' : undefined}>{t.nav.tracker}</button>
        <button type="button" className="add" onClick={requestAdd}>{Icon.plus}{t.tracker.addShort}</button>
        <button type="button" onClick={() => setActiveTab('inventory')} aria-current={activeTab === 'inventory' ? 'page' : undefined}>{t.nav.inventory}</button>
      </nav>
    </div>
  )
}

export default function App() {
  return <LangProvider><Shell /></LangProvider>
}
