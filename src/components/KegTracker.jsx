import React, { useState, useEffect, useMemo, useCallback } from 'react'
import { supabase } from '../supabaseClient'
import { useLang, STATUS_KEYS, statusKey, isCan, fmtDate, fmtStamp, fmtChanged } from '../i18n'
import { StatusPill, StatusCounts, Dialog, Toast, useToast, useNarrow, Icon } from './ui'

// Stored values: keep these exact strings, the Tap Dashboard and reports read them.
const STATUS_OPTIONS = [
  'Clean | In stock',
  'Full | In stock',
  'Full | Delivered',
  'Dirty | In stock',
  'Dirty | Remote',
]

const SIZE_OPTIONS = ['20L', '30L', '50L', '60L', 'PET20', 'CAN12', 'CAN16']

const SEARCH_FIELDS = ['keg_id', 'location', 'status', 'size', 'batch_number', 'invoice_number']
// These filter with a dropdown of the values in the list, so a typo can't empty the results.
const PICK_FIELDS = ['location', 'status', 'size']
const norm = v => String(v ?? '').trim().toLowerCase()
let ruleSeq = 0
const newRule = field => ({ id: ++ruleSeq, field, value: '' })

const TRACKED_FIELDS = ['status', 'location', 'size', 'date', 'batch_number', 'invoice_number', 'can_count']

const EMPTY_ENTRY = {
  keg_id: '', location: '', status: 'Clean | In stock',
  date: '', size: '20L', batch_number: '', invoice_number: '', can_count: ''
}

export default function KegTracker({ addRequest = 0 }) {
  const { t, lang } = useLang()
  const narrow = useNarrow()
  const [kegs, setKegs]                     = useState([])
  const [loading, setLoading]               = useState(true)
  const [loadError, setLoadError]           = useState(false)
  const [rules, setRules]                   = useState(() => [newRule('keg_id')])
  const [dateRange, setDateRange]           = useState({ start: '', end: '' })
  const [showModal, setShowModal]           = useState(false)
  const [selectedKegs, setSelectedKegs]     = useState([])
  const [bulkEdit, setBulkEdit]             = useState(false)
  const [bulkChanges, setBulkChanges]       = useState({}) // which fields were touched in bulk edit
  const [currentKeg, setCurrentKeg]         = useState(EMPTY_ENTRY)
  const [formError, setFormError]           = useState(null)
  const [saving, setSaving]                 = useState(false)
  const [toDelete, setToDelete]             = useState(null)
  const [showFilters, setShowFilters]       = useState(false)
  const [toast, showToast]                  = useToast()

  const fetchKegs = useCallback(async () => {
    setLoading(true)
    setLoadError(false)
    const { data, error } = await supabase.from('kegs').select('*').order('keg_id', { ascending: true })
    if (error) { console.error(error); setLoadError(true) }
    else setKegs(data || [])
    setLoading(false)
  }, [])

  useEffect(() => { fetchKegs() }, [fetchKegs])

  // Phone nav "+ Registrar"
  useEffect(() => { if (addRequest > 0) openAdd() }, [addRequest]) // eslint-disable-line react-hooks/exhaustive-deps

  // Filters run on the loaded list and stack: a keg shows only if it matches every rule.
  // Text fields match a part of the value (as the old ilike did); dropdown fields match exactly.
  const visible = useMemo(() => {
    const active = rules.map(r => ({ ...r, value: r.value.trim().toLowerCase() })).filter(r => r.value)
    return kegs.filter(k => {
      for (const r of active) {
        if (r.field === 'status') { if (statusKey(k.status) !== r.value) return false }
        else if (PICK_FIELDS.includes(r.field)) { if (norm(k[r.field]) !== r.value) return false }
        else if (!norm(k[r.field]).includes(r.value)) return false
      }
      if (dateRange.start && (!k.date || k.date < dateRange.start)) return false
      if (dateRange.end && (!k.date || k.date > dateRange.end)) return false
      return true
    })
  }, [kegs, rules, dateRange])

  // Dropdown choices: the values present in the data (statuses in lifecycle order).
  const choices = useMemo(() => {
    const present = f => [...new Map(kegs.filter(k => norm(k[f])).map(k => [norm(k[f]), String(k[f]).trim()])).entries()]
      .sort((a, b) => a[1].localeCompare(b[1], undefined, { numeric: true }))
    const keys = new Set(kegs.map(k => statusKey(k.status)))
    return {
      location: present('location'),
      size: present('size'),
      status: [...STATUS_KEYS, 'washing', 'other'].filter(k => STATUS_KEYS.includes(k) || keys.has(k)).map(k => [k, t.status[k]]),
    }
  }, [kegs, t])

  const statusFilter = rules.find(r => r.field === 'status' && r.value)?.value ?? null
  const setRule = (id, patch) => setRules(rs => rs.map(r => r.id === id ? { ...r, ...patch } : r))
  const addRule = () => {
    const free = SEARCH_FIELDS.find(f => !rules.some(r => r.field === f))
    if (free) setRules(rs => [...rs, newRule(free)])
  }
  const removeRule = id => setRules(rs => rs.length > 1 ? rs.filter(r => r.id !== id) : [newRule('keg_id')])
  // Status cells in the ticket set (or clear) the status filter.
  const pickStatus = key => setRules(rs => {
    const at = rs.findIndex(r => r.field === 'status')
    if (at >= 0) return rs.map((r, i) => i === at ? { ...r, value: key ?? '' } : r)
    if (!key) return rs
    const blank = rs.length === 1 && !rs[0].value
    return blank ? [{ ...rs[0], field: 'status', value: key }] : [...rs, { ...newRule('status'), value: key }]
  })

  const filtered = !!(rules.some(r => r.value.trim()) || dateRange.start || dateRange.end)
  const clearFilters = () => { setRules([newRule('keg_id')]); setDateRange({ start: '', end: '' }) }

  const saveKeg = async () => {
    if (!bulkEdit && !String(currentKeg.keg_id).trim()) { setFormError(t.dlg.needId); return }
    setSaving(true)
    const now = new Date().toISOString()
    if (bulkEdit) {
      // Only update fields the user actually changed
      if (Object.keys(bulkChanges).length === 0) {
        showToast(t.toast.noChanges, 'error')
        setSaving(false)
        return
      }
      const payload = { ...bulkChanges }
      if ('can_count' in payload) {
        payload.can_count = payload.can_count !== '' ? parseInt(payload.can_count) : null
      }
      const changedTracked = TRACKED_FIELDS.filter(f => f in payload)
      if (changedTracked.length > 0) {
        payload.last_change_date = now
        payload.field_changed = changedTracked.join(', ')
      }
      for (const id of selectedKegs) {
        const { error } = await supabase.from('kegs').update(payload).eq('id', id)
        if (error) { console.error(error); showToast(t.toast.bulkFail, 'error'); setSaving(false); return }
      }
      showToast(t.toast.bulk(selectedKegs.length))
    } else {
      const payload = { ...currentKeg, can_count: currentKeg.can_count !== '' && currentKeg.can_count != null ? parseInt(currentKeg.can_count) : null }
      if (currentKeg.id) {
        // Fetch current values to detect what changed
        const { data: existing } = await supabase.from('kegs').select('status, location, size, date, batch_number, invoice_number, can_count').eq('id', currentKeg.id).single()
        if (existing) {
          const changed = TRACKED_FIELDS.filter(f => String(existing[f] ?? '') !== String(payload[f] ?? ''))
          if (changed.length > 0) {
            payload.last_change_date = now
            payload.field_changed = changed.join(', ')
          }
        }
        const { error } = await supabase.from('kegs').update(payload).eq('id', currentKeg.id)
        if (error) { console.error(error); showToast(t.toast.updateFail, 'error'); setSaving(false); return }
        showToast(t.toast.updated)
      } else {
        const { error } = await supabase.from('kegs').insert([payload])
        if (error) { console.error(error); showToast(t.toast.insertFail, 'error'); setSaving(false); return }
        showToast(t.toast.added)
      }
    }
    setSaving(false)
    setShowModal(false)
    setSelectedKegs([])
    fetchKegs()
  }

  const confirmDelete = async () => {
    const keg = toDelete
    setToDelete(null)
    const { error } = await supabase.from('kegs').delete().eq('id', keg.id)
    if (error) { showToast(t.toast.deleteFail, 'error'); return }
    showToast(t.toast.deleted)
    setSelectedKegs(prev => prev.filter(id => id !== keg.id))
    fetchKegs()
  }

  const toggleSelect = (id) => setSelectedKegs(prev => prev.includes(id) ? prev.filter(k => k !== id) : [...prev, id])
  const allVisibleSelected = visible.length > 0 && visible.every(k => selectedKegs.includes(k.id))
  const toggleSelectAll = () => setSelectedKegs(allVisibleSelected ? [] : visible.map(k => k.id))

  function openAdd() { setCurrentKeg(EMPTY_ENTRY); setBulkEdit(false); setBulkChanges({}); setFormError(null); setShowModal(true) }
  const openEdit     = (keg) => { setCurrentKeg({ ...EMPTY_ENTRY, ...keg, location: keg.location ?? '', date: keg.date ?? '', batch_number: keg.batch_number ?? '', invoice_number: keg.invoice_number ?? '', can_count: keg.can_count ?? '' }); setBulkEdit(false); setBulkChanges({}); setFormError(null); setShowModal(true) }
  const openBulkEdit = () => { setCurrentKeg({ ...EMPTY_ENTRY, keg_id: '—', status: '', size: '' }); setBulkEdit(true); setBulkChanges({}); setFormError(null); setShowModal(true) }

  // Update a field; in bulk edit also mark it as one to write
  const updateField = (field, value) => {
    setCurrentKeg(prev => ({ ...prev, [field]: value }))
    if (bulkEdit) setBulkChanges(prev => ({ ...prev, [field]: value }))
    setFormError(null)
  }

  const fieldState = f => bulkEdit ? (bulkChanges[f] !== undefined ? 'touched' : 'idle') : ''
  const fieldLabel = f => (
    <span>{t.fields[f]}{bulkEdit && bulkChanges[f] !== undefined && <span className="upd">{t.dlg.willUpdate}</span>}</span>
  )

  const selectedIds = kegs.filter(k => selectedKegs.includes(k.id)).map(k => k.keg_id).join(', ')

  return (
    <div>
      <Toast toast={toast} />

      <StatusCounts
        kegs={kegs}
        title={t.tracker.byStatus}
        meta={loading ? t.loading : `${t.tracker.meta(kegs.length)} · ${t.tracker.filterHint}`}
        active={statusFilter}
        onPick={pickStatus}
        action={<button type="button" className="btn signal" onClick={openAdd}>{Icon.plus}{t.tracker.add}</button>}
      />

      <div className="filters">
        <h2 className="board-h">{t.tracker.heading} <small>{t.tracker.showing(visible.length, kegs.length)}</small></h2>
        {narrow && (
          <button type="button" className="btn f-toggle" aria-expanded={showFilters} aria-pressed={showFilters} onClick={() => setShowFilters(v => !v)}>{t.tracker.dates}</button>
        )}
        <div className="rules">
          {rules.map((r, i) => (
            <div className="rule" key={r.id}>
              <label className="field f-by">
                <span>{t.tracker.filterN(i + 1)}</span>
                <select className="input" value={r.field} onChange={e => setRule(r.id, { field: e.target.value, value: '' })}>
                  {SEARCH_FIELDS.filter(f => f === r.field || !rules.some(o => o.field === f)).map(f => <option key={f} value={f}>{t.fields[f]}</option>)}
                </select>
              </label>
              <label className="field f-search">
                <span>{t.fields[r.field]}</span>
                {PICK_FIELDS.includes(r.field) ? (
                  <select className="input" value={r.value} onChange={e => setRule(r.id, { value: e.target.value })}>
                    <option value="">{t.tracker.any}</option>
                    {choices[r.field].map(([v, label]) => <option key={v} value={v}>{label}</option>)}
                  </select>
                ) : (
                  <input className="input" type="search" value={r.value} placeholder={t.tracker.searchPh(t.fields[r.field])}
                    onChange={e => setRule(r.id, { value: e.target.value })} />
                )}
              </label>
              {(rules.length > 1 || r.value) && (
                <button type="button" className="btn rule-x" aria-label={t.tracker.removeFilter} title={t.tracker.removeFilter} onClick={() => removeRule(r.id)}>{Icon.x}</button>
              )}
            </div>
          ))}
          {rules.length < SEARCH_FIELDS.length && (
            <button type="button" className="btn rule-add" onClick={addRule}>{Icon.plus}{t.tracker.addFilter}</button>
          )}
        </div>
        {(!narrow || showFilters) && <>
        <label className="field f-date">
          <span>{t.tracker.from}</span>
          <input className="input" type="date" value={dateRange.start} onChange={e => setDateRange({ ...dateRange, start: e.target.value })} />
        </label>
        <label className="field f-date">
          <span>{t.tracker.to}</span>
          <input className="input" type="date" value={dateRange.end} onChange={e => setDateRange({ ...dateRange, end: e.target.value })} />
        </label>
        </>}
        {(!narrow || filtered) && <button type="button" className="btn f-clear" onClick={clearFilters} disabled={!filtered}>{t.tracker.clear}</button>}
      </div>

      <div className="ledger-wrap">
        {selectedKegs.length > 0 && (
          <div className="selbar">
            <b>{t.tracker.selected(selectedKegs.length)}</b>
            <span className="ids">{selectedIds}</span>
            <button type="button" className="btn signal sm" onClick={openBulkEdit}>{t.tracker.bulkEdit}</button>
            <button type="button" className="btn on-dark sm" onClick={() => setSelectedKegs([])}>{t.tracker.clearSel}</button>
          </div>
        )}

        {loading ? (
          <div className="ledger-empty">{t.loading}</div>
        ) : loadError ? (
          <div className="ledger-empty">{t.tracker.loadFail}<button type="button" className="btn" onClick={fetchKegs}>{Icon.refresh}{t.tracker.retry}</button></div>
        ) : visible.length === 0 ? (
          <div className="ledger-empty">
            {kegs.length === 0 ? t.tracker.emptyAll : t.tracker.empty}
            {kegs.length > 0 && <button type="button" className="btn" onClick={clearFilters}>{t.tracker.clear}</button>}
          </div>
        ) : narrow ? (
          <>
            <div className="cards-head">
              <label><input type="checkbox" checked={allVisibleSelected} onChange={toggleSelectAll} />{t.tracker.selectAll}</label>
            </div>
            <div className="cards">
              {visible.map(keg => {
                const picked = selectedKegs.includes(keg.id)
                return (
                  <div key={keg.id} className={`kcard ${picked ? 'picked' : ''}`}>
                    <input type="checkbox" checked={picked} onChange={() => toggleSelect(keg.id)} aria-label={t.tracker.selectRow(keg.keg_id)} />
                    <div style={{ minWidth: 0 }}>
                      <div className="kid">{keg.keg_id} · {keg.size ? t.size(keg.size) : '—'}{isCan(keg.size) && keg.can_count != null ? ` · ${keg.can_count}` : ''}</div>
                      <div className="batch">{keg.batch_number || '—'}</div>
                      <div className="meta">{keg.location || '—'} · {fmtDate(keg.date, lang)}</div>
                    </div>
                    <div className="side">
                      <StatusPill status={keg.status} />
                      <button type="button" className="btn sm" onClick={() => openEdit(keg)}>{t.tracker.edit}</button>
                    </div>
                  </div>
                )
              })}
            </div>
          </>
        ) : (
          <div className="ledger-scroll">
            <table className="ledger">
              <thead>
                <tr>
                  <th className="sel"><input type="checkbox" checked={allVisibleSelected} onChange={toggleSelectAll} aria-label={t.tracker.selectAll} /></th>
                  <th>{t.fields.keg_id}</th>
                  <th>{t.fields.status}</th>
                  <th>{t.fields.location}</th>
                  <th>{t.fields.size}</th>
                  <th>{t.fields.date}</th>
                  <th>{t.fields.batch_number}</th>
                  <th>{t.fields.invoice_number}</th>
                  <th>{t.tracker.cols.lastChange}</th>
                  <th>{t.tracker.cols.changed}</th>
                  <th className="num act-col"><span className="sr">{t.tracker.cols.actions}</span></th>
                </tr>
              </thead>
              <tbody>
                {visible.map(keg => {
                  const picked = selectedKegs.includes(keg.id)
                  return (
                    <tr key={keg.id} className={picked ? 'picked' : ''}>
                      <td className="sel"><input type="checkbox" checked={picked} onChange={() => toggleSelect(keg.id)} aria-label={t.tracker.selectRow(keg.keg_id)} /></td>
                      <td><span className={`ktag ${isCan(keg.size) ? 'can' : ''}`}>{keg.keg_id}</span></td>
                      <td><StatusPill status={keg.status} /></td>
                      <td>{keg.location || <span className="muted">—</span>}</td>
                      <td>{keg.size ? t.size(keg.size) : <span className="muted">—</span>}{isCan(keg.size) && keg.can_count != null ? ` · ${keg.can_count}` : ''}</td>
                      <td>{fmtDate(keg.date, lang)}</td>
                      <td>{keg.batch_number || <span className="muted">—</span>}</td>
                      <td>{keg.invoice_number || <span className="muted">—</span>}</td>
                      <td className="small">{fmtStamp(keg.last_change_date, lang)}</td>
                      <td className="small">{fmtChanged(keg.field_changed, t)}</td>
                      <td className="act-col">
                        <div className="acts">
                          <button type="button" className="btn sm" onClick={() => openEdit(keg)}>{t.tracker.edit}</button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showModal && (
        <Dialog
          title={bulkEdit ? t.dlg.bulkTitle(selectedKegs.length) : currentKeg.id ? t.dlg.editTitle(currentKeg.keg_id) : t.dlg.addTitle}
          onClose={() => setShowModal(false)}
          footer={<>
            {!bulkEdit && currentKeg.id && (
              <button type="button" className="btn danger" style={{ marginRight: 'auto' }} onClick={() => { setShowModal(false); setToDelete(currentKeg) }}>{t.tracker.del}</button>
            )}
            <button type="button" className="btn" onClick={() => setShowModal(false)}>{t.dlg.cancel}</button>
            <button type="button" className="btn signal" onClick={saveKeg} disabled={saving}>{saving ? t.dlg.saving : t.dlg.save}</button>
          </>}
        >
          {bulkEdit && <p className="note">{t.dlg.bulkHint}</p>}

          {!bulkEdit && (
            <label className="field">
              <span>{t.fields.keg_id}</span>
              <input className="input" type="text" value={currentKeg.keg_id} autoFocus={!currentKeg.id}
                onChange={e => updateField('keg_id', e.target.value)} />
            </label>
          )}

          <div className="grid2">
            <label className={`field ${fieldState('status')}`}>
              {fieldLabel('status')}
              <select className="input" value={currentKeg.status} onChange={e => updateField('status', e.target.value)}>
                {bulkEdit && bulkChanges.status === undefined && <option value="">{t.dlg.keepExisting}</option>}
                {!STATUS_OPTIONS.includes(currentKeg.status) && currentKeg.status && <option value={currentKeg.status}>{currentKeg.status}</option>}
                {STATUS_OPTIONS.map(o => <option key={o} value={o}>{t.status[statusKey(o)]}</option>)}
              </select>
            </label>
            <label className={`field ${fieldState('location')}`}>
              {fieldLabel('location')}
              <input className="input" type="text" value={currentKeg.location} placeholder={bulkEdit ? t.dlg.keepPh : ''}
                onChange={e => updateField('location', e.target.value)} />
            </label>
          </div>

          <div className="grid2">
            <label className={`field ${fieldState('size')}`}>
              {fieldLabel('size')}
              <select className="input" value={currentKeg.size} onChange={e => updateField('size', e.target.value)}>
                {bulkEdit && bulkChanges.size === undefined && <option value="">{t.dlg.keepExisting}</option>}
                {SIZE_OPTIONS.map(o => <option key={o} value={o}>{t.size(o)}</option>)}
              </select>
            </label>
            <label className={`field ${fieldState('date')}`}>
              {fieldLabel('date')}
              <input className="input" type="date" value={currentKeg.date} onChange={e => updateField('date', e.target.value)} />
            </label>
          </div>

          <div className="grid2">
            <label className={`field ${fieldState('batch_number')}`}>
              {fieldLabel('batch_number')}
              <input className="input" type="text" value={currentKeg.batch_number} placeholder={bulkEdit ? t.dlg.keepPh : ''}
                onChange={e => updateField('batch_number', e.target.value)} />
            </label>
            <label className={`field ${fieldState('invoice_number')}`}>
              {fieldLabel('invoice_number')}
              <input className="input" type="text" value={currentKeg.invoice_number} placeholder={bulkEdit ? t.dlg.keepPh : ''}
                onChange={e => updateField('invoice_number', e.target.value)} />
            </label>
          </div>

          {isCan(currentKeg.size) && (
            <label className={`field ${fieldState('can_count')}`}>
              {fieldLabel('can_count')}
              <input className="input" type="number" min="0" inputMode="numeric" placeholder={t.dlg.canCountPh} value={currentKeg.can_count}
                onChange={e => updateField('can_count', e.target.value)} />
            </label>
          )}

          {!bulkEdit && currentKeg.id && (currentKeg.last_change_date || currentKeg.field_changed) && (
            <p className="note"><b>{t.dlg.lastChange}:</b> {fmtStamp(currentKeg.last_change_date, lang)}{currentKeg.field_changed ? ` · ${fmtChanged(currentKeg.field_changed, t)}` : ''}</p>
          )}

          {bulkEdit && Object.keys(bulkChanges).length > 0 && (
            <p className="note"><b>{t.dlg.changes}:</b> {Object.keys(bulkChanges).map(f => t.fields[f]).join(', ')}</p>
          )}

          {formError && <p className="err" role="alert">{formError}</p>}
        </Dialog>
      )}

      {toDelete && (
        <Dialog
          narrow
          title={t.dlg.delTitle(toDelete.keg_id)}
          onClose={() => setToDelete(null)}
          footer={<>
            <button type="button" className="btn" onClick={() => setToDelete(null)}>{t.dlg.cancel}</button>
            <button type="button" className="btn dark" onClick={confirmDelete}>{t.dlg.delConfirm}</button>
          </>}
        >
          <p style={{ margin: 0 }}>{t.dlg.delBody}</p>
        </Dialog>
      )}
    </div>
  )
}
