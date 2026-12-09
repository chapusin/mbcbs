import React, { createContext, useCallback, useContext, useState } from 'react'

// Spanish first, English available. The choice is kept per device.
// Status, size and field values stay stored in English in Supabase;
// only what is shown on screen is translated.

const STRINGS = {
  es: {
    appName: 'Registro',
    nav: { tracker: 'Barriles', inventory: 'Inventario' },
    navLabel: 'Secciones',
    signOut: 'Salir',
    lang: 'EN',
    langLabel: 'Switch to English',
    loading: 'Cargando…',
    status: {
      clean: 'Limpio · En stock',
      full: 'Lleno · En stock',
      delivered: 'Lleno · Entregado',
      dirty: 'Sucio · En stock',
      remote: 'Sucio · Remoto',
      washing: 'Lavando',
      other: 'Otro',
    },
    statusShort: { clean: 'Limpio', full: 'Lleno', delivered: 'Entreg.', dirty: 'Sucio', remote: 'Remoto', washing: 'Lavando', other: 'Otro' },
    size: s => s === 'CAN12' ? 'Lata 12 oz' : s === 'CAN16' ? 'Lata 16 oz' : s === 'PET20' ? 'PET 20 L' : /^\d+L$/.test(s) ? s.replace('L', ' L') : s,
    fields: {
      keg_id: 'Barril', location: 'Ubicación', status: 'Estado', date: 'Fecha', size: 'Tamaño',
      batch_number: 'Lote', invoice_number: 'Factura', can_count: 'Latas',
    },
    tracker: {
      byStatus: 'Barriles por estado',
      meta: n => `${n} ${n === 1 ? 'registro' : 'registros'}`,
      add: 'Registrar barril',
      addShort: 'Registrar',
      filters: 'Filtros',
      heading: 'Barriles',
      showing: (n, total) => n === total ? `Todos · ${total}` : `${n} de ${total}`,
      filterHint: 'Toca un estado para filtrar',
      searchBy: 'Buscar por',
      filterN: n => `Filtro ${n}`,
      dates: 'Fechas',
      addFilter: 'Agregar filtro',
      removeFilter: 'Quitar filtro',
      any: 'Todos',
      search: 'Buscar',
      searchPh: f => `Buscar ${f.toLowerCase()}…`,
      from: 'Desde',
      to: 'Hasta',
      clear: 'Limpiar',
      selected: n => `${n} ${n === 1 ? 'seleccionado' : 'seleccionados'}`,
      bulkEdit: 'Editar en lote',
      clearSel: 'Quitar selección',
      selectAll: 'Seleccionar todos',
      selectRow: id => `Seleccionar ${id}`,
      cols: { lastChange: 'Último cambio', changed: 'Qué cambió', actions: 'Acciones' },
      edit: 'Editar',
      del: 'Borrar',
      empty: 'No hay barriles con estos filtros.',
      emptyAll: 'Todavía no hay barriles registrados.',
      loadFail: 'No se pudieron cargar los barriles. Revisa la conexión y vuelve a intentar.',
      retry: 'Reintentar',
    },
    dlg: {
      addTitle: 'Registrar barril',
      editTitle: id => `Editar ${id}`,
      bulkTitle: n => `Editar ${n} barriles`,
      bulkHint: 'Solo se cambian los campos que toques. Los demás quedan como están en cada barril.',
      willUpdate: 'se actualizará',
      keepExisting: '— dejar como está —',
      keepPh: 'Dejar como está…',
      lockedBulk: 'no se cambia en lote',
      canCountPh: 'Número de latas',
      lastChange: 'Último cambio',
      changes: 'Se actualizará',
      cancel: 'Cancelar',
      save: 'Guardar',
      saving: 'Guardando…',
      close: 'Cerrar',
      needId: 'Escribe el número de barril.',
      delTitle: id => `¿Borrar ${id}?`,
      delBody: 'Se borra el registro del barril. No se puede deshacer.',
      delConfirm: 'Borrar',
    },
    toast: {
      added: 'Barril registrado',
      updated: 'Cambios guardados',
      bulk: n => `${n} barriles actualizados`,
      deleted: 'Registro borrado',
      noChanges: 'No cambiaste ningún campo',
      insertFail: 'No se pudo registrar el barril',
      updateFail: 'No se pudieron guardar los cambios',
      bulkFail: 'No se pudo terminar la edición en lote',
      deleteFail: 'No se pudo borrar el registro',
    },
    inv: {
      heading: 'Inventario',
      readOnly: n => `Solo lectura · ${n} ${n === 1 ? 'registro' : 'registros'}`,
      refresh: 'Actualizar',
      fullTitle: 'Barriles llenos en stock',
      fullMeta: n => `${n} ${n === 1 ? 'barril' : 'barriles'} · por cerveza y tamaño`,
      beer: 'Cerveza',
      total: 'Total',
      noFull: 'No hay barriles llenos en stock.',
      cansTitle: 'Latas en stock',
      cansMeta: n => `${n} ${n === 1 ? 'registro' : 'registros'}`,
      noCans: 'No hay latas en stock.',
    },
    login: {
      title: 'Registro de barriles',
      lede: 'Entra con tu correo de Madueño.',
      email: 'Correo',
      password: 'Contraseña',
      submit: 'Entrar',
      submitting: 'Entrando…',
      foot: 'Para tener acceso, pídelo al administrador.',
      badCreds: 'El correo o la contraseña no coinciden.',
    },
  },
  en: {
    appName: 'Keg log',
    nav: { tracker: 'Kegs', inventory: 'Inventory' },
    navLabel: 'Sections',
    signOut: 'Sign out',
    lang: 'ES',
    langLabel: 'Cambiar a español',
    loading: 'Loading…',
    status: {
      clean: 'Clean · In stock',
      full: 'Full · In stock',
      delivered: 'Full · Delivered',
      dirty: 'Dirty · In stock',
      remote: 'Dirty · Remote',
      washing: 'Washing',
      other: 'Other',
    },
    statusShort: { clean: 'Clean', full: 'Full', delivered: 'Deliv.', dirty: 'Dirty', remote: 'Remote', washing: 'Washing', other: 'Other' },
    size: s => s === 'CAN12' ? 'Can 12 oz' : s === 'CAN16' ? 'Can 16 oz' : s === 'PET20' ? 'PET 20 L' : /^\d+L$/.test(s) ? s.replace('L', ' L') : s,
    fields: {
      keg_id: 'Keg', location: 'Location', status: 'Status', date: 'Date', size: 'Size',
      batch_number: 'Batch', invoice_number: 'Invoice', can_count: 'Cans',
    },
    tracker: {
      byStatus: 'Kegs by status',
      meta: n => `${n} ${n === 1 ? 'entry' : 'entries'}`,
      add: 'Log a keg',
      addShort: 'Log keg',
      filters: 'Filters',
      heading: 'Kegs',
      showing: (n, total) => n === total ? `All · ${total}` : `${n} of ${total}`,
      filterHint: 'Tap a status to filter',
      searchBy: 'Search by',
      filterN: n => `Filter ${n}`,
      dates: 'Dates',
      addFilter: 'Add filter',
      removeFilter: 'Remove filter',
      any: 'Any',
      search: 'Search',
      searchPh: f => `Search ${f.toLowerCase()}…`,
      from: 'From',
      to: 'To',
      clear: 'Clear',
      selected: n => `${n} selected`,
      bulkEdit: 'Bulk edit',
      clearSel: 'Clear selection',
      selectAll: 'Select all',
      selectRow: id => `Select ${id}`,
      cols: { lastChange: 'Last change', changed: 'Changed', actions: 'Actions' },
      edit: 'Edit',
      del: 'Delete',
      empty: 'No kegs match these filters.',
      emptyAll: 'No kegs logged yet.',
      loadFail: 'Couldn’t load the kegs. Check the connection and try again.',
      retry: 'Try again',
    },
    dlg: {
      addTitle: 'Log a keg',
      editTitle: id => `Edit ${id}`,
      bulkTitle: n => `Edit ${n} kegs`,
      bulkHint: 'Only the fields you touch change. Everything else stays as it is on each keg.',
      willUpdate: 'will update',
      keepExisting: '— keep as is —',
      keepPh: 'Keep as is…',
      lockedBulk: 'not changed in bulk',
      canCountPh: 'Number of cans',
      lastChange: 'Last change',
      changes: 'Will update',
      cancel: 'Cancel',
      save: 'Save',
      saving: 'Saving…',
      close: 'Close',
      needId: 'Enter the keg number.',
      delTitle: id => `Delete ${id}?`,
      delBody: 'This deletes the keg’s record. It can’t be undone.',
      delConfirm: 'Delete',
    },
    toast: {
      added: 'Keg logged',
      updated: 'Changes saved',
      bulk: n => `${n} kegs updated`,
      deleted: 'Record deleted',
      noChanges: 'You didn’t change any field',
      insertFail: 'Couldn’t log the keg',
      updateFail: 'Couldn’t save the changes',
      bulkFail: 'Couldn’t finish the bulk edit',
      deleteFail: 'Couldn’t delete the record',
    },
    inv: {
      heading: 'Inventory',
      readOnly: n => `Read-only · ${n} ${n === 1 ? 'entry' : 'entries'}`,
      refresh: 'Refresh',
      fullTitle: 'Full kegs in stock',
      fullMeta: n => `${n} ${n === 1 ? 'keg' : 'kegs'} · by beer and size`,
      beer: 'Beer',
      total: 'Total',
      noFull: 'No full kegs in stock.',
      cansTitle: 'Cans in stock',
      cansMeta: n => `${n} ${n === 1 ? 'entry' : 'entries'}`,
      noCans: 'No cans in stock.',
    },
    login: {
      title: 'Keg log',
      lede: 'Sign in with your Madueño email.',
      email: 'Email',
      password: 'Password',
      submit: 'Sign in',
      submitting: 'Signing in…',
      foot: 'Ask your administrator for access.',
      badCreds: 'That email and password don’t match.',
    },
  },
}

const KEY = 'kegtracker.lang'
const LangContext = createContext(null)

export function LangProvider({ children }) {
  const [lang, setLang] = useState(() => {
    try { return localStorage.getItem(KEY) === 'en' ? 'en' : 'es' } catch { return 'es' }
  })
  const toggleLang = useCallback(() => {
    setLang(prev => {
      const next = prev === 'es' ? 'en' : 'es'
      try { localStorage.setItem(KEY, next) } catch { /* private mode */ }
      document.documentElement.lang = next
      return next
    })
  }, [])
  if (typeof document !== 'undefined') document.documentElement.lang = lang
  return <LangContext.Provider value={{ lang, t: STRINGS[lang], toggleLang }}>{children}</LangContext.Provider>
}

export const useLang = () => useContext(LangContext)

// ── Shared keg helpers ──

// Statuses as stored today: 'Clean | In stock', 'Full | In stock', 'Full | Delivered',
// 'Dirty | In stock', 'Dirty | Remote'. Older rows use other spellings, so match loosely.
export const STATUS_KEYS = ['clean', 'full', 'delivered', 'dirty', 'remote']
export const statusKey = (status = '') => {
  const s = status.toLowerCase().replace(/[^a-z]/g, '')
  if (s.includes('clean')) return 'clean'
  if (s.includes('deliver')) return 'delivered'
  if (s.includes('remote')) return 'remote'
  if (s.includes('full')) return 'full'
  if (s.includes('wash')) return 'washing'
  if (s.includes('dirty')) return 'dirty'
  return 'other'
}

export const isCan = (size = '') => size === 'CAN12' || size === 'CAN16'

// 'YYYY-MM-DD' is a calendar date: format it without a UTC shift.
export const fmtDate = (d, lang) => {
  if (!d) return '—'
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(d)
  if (!m) return d
  const date = new Date(+m[1], +m[2] - 1, +m[3])
  return date.toLocaleDateString(lang === 'es' ? 'es-MX' : 'en-US', { day: '2-digit', month: '2-digit', year: 'numeric' })
}

export const fmtStamp = (iso, lang) => {
  if (!iso) return '—'
  const d = new Date(iso)
  if (isNaN(d)) return '—'
  return d.toLocaleString(lang === 'es' ? 'es-MX' : 'en-US', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })
}

// field_changed is stored as 'status, location' with English field names
export const fmtChanged = (value, t) =>
  value ? value.split(',').map(f => t.fields[f.trim()] || f.trim()).join(', ') : '—'
