import React, { useState, useEffect, useMemo, useCallback } from 'react'
import { supabase } from '../supabaseClient'
import { useLang, statusKey, isCan, fmtDate, fmtStamp, fmtChanged } from '../i18n'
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
  const [searchTerm, setSearchTerm]         = useState('')
  const [searchCategory, setSearchCategory] = useState('keg_id')
  const [dateRange, setDateRange]           = useState({ start: '', end: '' })
  const [statusFilter, setStatusFilter]     = useState(null)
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

  // Filters run on the loaded list: same matches as the old ilike / date-range queries.
  const visible = useMemo(() => {
    const term = searchTerm.trim().toLowerCase()
    return kegs.filter(k => {
      if (statusFilter && statusKey(k.status) !== statusFilter) return false
      if (term && !String(k[searchCategory] ?? '').toLowerCase().includes(term)) return false
      if (dateRange.start && (!k.date || k.date < dateRange.start)) return false
      if (dateRange.end && (!k.date || k.date > dateRange.end)) return false
      return true
    })
  }, [kegs, statusFilter, searchTerm, searchCategory, dateRange])

  const filtered = !!(statusFilter || searchTerm || dateRange.start || dateRange.end)
  const clearFilters = () => { setSearchTerm(''); setDateRange({ start: '', end: '' }); setStatusFilter(null) }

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
        onPick={setStatusFilter}
        action={<button type="button" className="btn signal" onClick={openAdd}>{Icon.plus}{t.tracker.add}</button>}
      />

      <div className="filters">
        <h2 className="board-h">{t.tracker.heading} <small>{t.tracker.showing(visible.length, kegs.length)}</small></h2>
        {narrow && (
          <button type="button" className="btn f-toggle" aria-expanded={showFilters} aria-pressed={showFilters} onClick={() => setShowFilters(v => !v)}>{t.tracker.filters}</button>
        )}
        {(!narrow || showFilters) && <label className="field f-by">
          <span>{t.tracker.searchBy}</span>
          <select className="input" value={searchCategory} onChange={e => setSearchCategory(e.target.value)}>
            {SEARCH_FIELDS.map(f => <option key={f} value={f}>{t.fields[f]}</option>)}
          </select>
        </label>}
        <label className="field f-search">
          <span>{t.tracker.search}</span>
          <input className="input" type="search" value={searchTerm} placeholder={t.tracker.searchPh(t.fields[searchCategory])}
            onChange={e => setSearchTerm(e.target.value)} />
        </label>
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
                  <th className="num"><span className="sr">{t.tracker.cols.actions}</span></th>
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
                      <td>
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
