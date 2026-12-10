import React, { useState, useEffect } from 'react'
import { supabase } from '../supabaseClient'
import { useLang, statusKey, isCan, fmtDate, fmtStamp } from '../i18n'
import { StatusCounts, StatusPill, Icon, useNarrow } from './ui'

// Beer name is the batch number's letter prefix: "CONIFERO00263012926" → "CONIFERO"
const extractBeer = (batch_number = '') => {
  const match = batch_number.match(/^([A-Z]+)/)
  return match ? match[1] : null
}

const isFullInStock = (status = '') => statusKey(status) === 'full'

export default function Inventory() {
  const { t, lang } = useLang()
  const narrow = useNarrow()
  const [kegs, setKegs]       = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState(false)

  useEffect(() => { fetchKegs() }, [])

  const fetchKegs = async () => {
    setLoading(true)
    setLoadError(false)
    const { data, error } = await supabase.from('kegs').select('*').order('keg_id', { ascending: true })
    if (error) { console.error(error); setLoadError(true) }
    else setKegs(data || [])
    setLoading(false)
  }

  // Full and in stock kegs (cans excluded), by beer × size
  const fullInStockKegs = kegs.filter(k => isFullInStock(k.status || '') && !isCan(k.size))
  const allSizes = [...new Set(fullInStockKegs.map(k => k.size).filter(Boolean))].sort((a, b) => (parseInt(a) || 999) - (parseInt(b) || 999))
  const allBeers = [...new Set(fullInStockKegs.map(k => extractBeer(k.batch_number || '')).filter(Boolean))].sort()
  const beerSizeMap = {}
  fullInStockKegs.forEach(keg => {
    const beer = extractBeer(keg.batch_number || '')
    if (!beer || !keg.size) return
    beerSizeMap[beer] = beerSizeMap[beer] || {}
    beerSizeMap[beer][keg.size] = (beerSizeMap[beer][keg.size] || 0) + 1
  })

  const cansInStock = kegs.filter(k => isFullInStock(k.status || '') && isCan(k.size))

  return (
    <div>
      <div className="inv-head">
        <h2 className="board-h">{t.inv.heading} <small>{t.inv.readOnly(kegs.length)}</small></h2>
        <button type="button" className="btn" onClick={fetchKegs} disabled={loading}>{Icon.refresh}{t.inv.refresh}</button>
      </div>

      <StatusCounts kegs={kegs} title={t.tracker.byStatus} meta={loading ? t.loading : t.tracker.meta(kegs.length)} />

      {loadError && (
        <div className="ledger-wrap" style={{ marginBottom: 24 }}>
          <div className="ledger-empty">{t.tracker.loadFail}<button type="button" className="btn" onClick={fetchKegs}>{Icon.refresh}{t.tracker.retry}</button></div>
        </div>
      )}

      <section className="inv-section">
        <h2 className="board-h">{t.inv.fullTitle} <small>{t.inv.fullMeta(fullInStockKegs.length)}</small></h2>
        <div className="ledger-wrap">
          {loading ? <div className="ledger-empty">{t.loading}</div>
          : allBeers.length === 0 ? <div className="ledger-empty">{t.inv.noFull}</div>
          : (
            <div className="ledger-scroll">
              <table className="ledger">
                <thead>
                  <tr>
                    <th>{t.inv.beer}</th>
                    {allSizes.map(size => <th key={size} className="num">{t.size(size)}</th>)}
                    <th className="num">{t.inv.total}</th>
                  </tr>
                </thead>
                <tbody>
                  {allBeers.map(beer => {
                    const row = beerSizeMap[beer] || {}
                    const total = allSizes.reduce((sum, size) => sum + (row[size] || 0), 0)
                    return (
                      <tr key={beer}>
                        <td><span className="ktag">{beer}</span></td>
                        {allSizes.map(size => (
                          <td key={size} className={`num ${(row[size] || 0) === 0 ? 'zero' : ''}`} style={{ fontWeight: row[size] ? 700 : 500 }}>{row[size] || 0}</td>
                        ))}
                        <td className="num total">{total}</td>
                      </tr>
                    )
                  })}
                </tbody>
                <tfoot>
                  <tr>
                    <td>{t.inv.total}</td>
                    {allSizes.map(size => <td key={size} className="num">{fullInStockKegs.filter(k => k.size === size).length}</td>)}
                    <td className="num total">{fullInStockKegs.filter(k => k.size).length}</td>
                  </tr>
                </tfoot>
              </table>
            </div>
          )}
        </div>
      </section>

      <section className="inv-section">
        <h2 className="board-h">{t.inv.cansTitle} <small>{t.inv.cansMeta(cansInStock.length)}</small></h2>
        <div className="ledger-wrap">
          {loading ? <div className="ledger-empty">{t.loading}</div>
          : cansInStock.length === 0 ? <div className="ledger-empty">{t.inv.noCans}</div>
          : narrow ? (
            <div className="ccards" style={{ padding: 10 }}>
              {cansInStock.map(keg => (
                <div key={keg.id} className="ccard">
                  <div className="kid">{keg.keg_id} · {t.size(keg.size)}</div>
                  <div className="n">{keg.can_count != null ? keg.can_count : '—'}<small>{t.fields.can_count}</small></div>
                  <div className="batch">{keg.batch_number || '—'}</div>
                  <div className="meta">{keg.location || '—'} · {fmtDate(keg.date, lang)} <StatusPill status={keg.status} /></div>
                </div>
              ))}
            </div>
          ) : (
            <div className="ledger-scroll">
              <table className="ledger">
                <thead>
                  <tr>
                    <th>{t.fields.keg_id}</th>
                    <th>{t.fields.batch_number}</th>
                    <th>{t.fields.size}</th>
                    <th className="num">{t.fields.can_count}</th>
                    <th>{t.fields.location}</th>
                    <th>{t.fields.status}</th>
                    <th>{t.fields.date}</th>
                    <th>{t.fields.invoice_number}</th>
                    <th>{t.tracker.cols.lastChange}</th>
                  </tr>
                </thead>
                <tbody>
                  {cansInStock.map(keg => (
                    <tr key={keg.id}>
                      <td><span className="ktag can">{keg.keg_id}</span></td>
                      <td className="name">{keg.batch_number || '—'}</td>
                      <td>{t.size(keg.size)}</td>
                      <td className="num total">{keg.can_count != null ? keg.can_count : '—'}</td>
                      <td>{keg.location || <span className="muted">—</span>}</td>
                      <td><StatusPill status={keg.status} /></td>
                      <td>{fmtDate(keg.date, lang)}</td>
                      <td>{keg.invoice_number || <span className="muted">—</span>}</td>
                      <td className="small">{fmtStamp(keg.last_change_date, lang)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>
    </div>
  )
}
