import React, { useState, useRef } from 'react'
import { jsPDF } from 'jspdf'

const CSS = `
/* Layout: encabezado con estado de la operación arriba; inputs a la izquierda; resultado, valor en aduana y exportación a la derecha. */
:root{
  --bg:#f2f5f9; --surface:#ffffff; --surface2:#e9eef5; --line:#d3dae6;
  --fg:#152033; --muted:#58657a; --accent:#1f4e9c; --accent-fg:#ffffff; --accent-soft:#e3ecfa;
  --good:#15724a; --good-bg:#e1f4ea; --warn:#8f5a00; --warn-bg:#fff2d6; --crit:#b3261e; --crit-bg:#fdeae8;
  --sans:"IBM Plex Sans",system-ui,-apple-system,"Segoe UI",sans-serif;
  --mono:"IBM Plex Mono",ui-monospace,"SFMono-Regular",Menlo,Consolas,monospace;
}
@media (prefers-color-scheme: dark){
  :root:not([data-theme="light"]){
    --bg:#0e1520; --surface:#162131; --surface2:#1d2b3f; --line:#2b3a53;
    --fg:#e5eaf3; --muted:#9aa8bd; --accent:#7ba8ee; --accent-fg:#0b1220; --accent-soft:#1c2c47;
    --good:#52c48d; --good-bg:#12291f; --warn:#e3b350; --warn-bg:#33270e; --crit:#ff8f86; --crit-bg:#3a1b1a;
    color-scheme:dark;
  }
}
:root[data-theme="dark"]{
  --bg:#0e1520; --surface:#162131; --surface2:#1d2b3f; --line:#2b3a53;
  --fg:#e5eaf3; --muted:#9aa8bd; --accent:#7ba8ee; --accent-fg:#0b1220; --accent-soft:#1c2c47;
  --good:#52c48d; --good-bg:#12291f; --warn:#e3b350; --warn-bg:#33270e; --crit:#ff8f86; --crit-bg:#3a1b1a;
  color-scheme:dark;
}
*{box-sizing:border-box}
body{background:var(--bg);color:var(--fg);font-family:var(--sans);font-size:14px;line-height:1.45;
  padding-block:20px 40px;padding-left:max(16px,env(safe-area-inset-left,0px));padding-right:max(16px,env(safe-area-inset-right,0px))}
.wrap{max-width:1180px;margin:0 auto;display:flex;flex-direction:column;gap:16px}
h1{font-size:20px;font-weight:600;margin:0;letter-spacing:-.01em}
h2{font-size:12px;font-weight:600;margin:0 0 12px;text-transform:uppercase;letter-spacing:.08em;color:var(--muted)}
.top{display:flex;flex-wrap:wrap;gap:8px 16px;align-items:baseline;justify-content:space-between}
.top p{margin:0;color:var(--muted);font-size:13px}
.card{background:var(--surface);border:1px solid var(--line);border-radius:6px;padding:16px;min-width:0}
.head-grid{display:grid;grid-template-columns:1.4fr 1.4fr 1fr 1fr;gap:12px;margin-top:14px}
.grid{display:grid;grid-template-columns:minmax(0,380px) minmax(0,1fr);gap:16px;align-items:start}
.col{display:flex;flex-direction:column;gap:16px;min-width:0}
@media (max-width:900px){.head-grid{grid-template-columns:1fr 1fr}.grid{grid-template-columns:minmax(0,1fr)}}
@media (max-width:520px){.head-grid{grid-template-columns:minmax(0,1fr)}}
label,.lbl{display:block;font-size:12px;font-weight:500;color:var(--muted);margin-bottom:4px}
input[type=text],select,textarea{width:100%;min-width:0;height:34px;padding:0 10px;font:inherit;color:var(--fg);background:var(--surface);
  border:1px solid var(--line);border-radius:4px}
input.n{font-family:var(--mono);text-align:right;font-variant-numeric:tabular-nums}
textarea{height:auto;padding:8px 10px;font-family:var(--mono);font-size:12px;resize:vertical;white-space:pre;overflow:auto}
select{appearance:auto}
input:focus-visible,select:focus-visible,textarea:focus-visible,button:focus-visible,a:focus-visible{outline:2px solid var(--accent);outline-offset:1px}
input:disabled{background:var(--surface2);color:var(--muted)}
.field{margin-bottom:12px;min-width:0}
.field:last-child{margin-bottom:0}
.hint{font-size:12px;color:var(--muted);margin-top:4px}
.row2{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.sep{height:1px;background:var(--line);margin:14px 0}
.seg{display:flex;border:1px solid var(--line);border-radius:4px;overflow:hidden}
.seg button{flex:1;min-width:0;height:36px;border:0;background:var(--surface);color:var(--fg);font:inherit;font-size:13px;cursor:pointer;padding:0 8px}
.seg button+button{border-left:1px solid var(--line)}
.seg button[aria-pressed=true]{background:var(--accent);color:var(--accent-fg);font-weight:600}
.chk{display:flex;gap:8px;align-items:center;font-size:13px;color:var(--fg);margin:0 0 10px;font-weight:400}
.chk input{width:16px;height:16px;margin:0}
.btn{height:36px;padding:0 14px;border-radius:4px;border:1px solid var(--line);background:var(--surface);color:var(--fg);font:inherit;font-weight:500;cursor:pointer}
.btn.primary{background:var(--accent);border-color:var(--accent);color:var(--accent-fg)}
.btn:hover{filter:brightness(.96)}
.pill{display:inline-block;font-size:11px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;padding:3px 8px;border-radius:3px}
.pill.good{background:var(--good-bg);color:var(--good)}
.pill.crit{background:var(--crit-bg);color:var(--crit)}
.pill.warn{background:var(--warn-bg);color:var(--warn)}
.cardhead{display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between;margin-bottom:12px}
.cardhead h2{margin:0}
.sheet{display:flex;flex-direction:column;border:1px solid var(--line);border-radius:4px;overflow:hidden}
.srow{display:grid;grid-template-columns:150px minmax(0,1fr) minmax(0,auto);gap:12px;align-items:baseline;padding:10px 12px;border-top:1px solid var(--line)}
.srow:first-child{border-top:0}
.srow .k{font-weight:600;font-size:13px}
.srow .f{font-size:12px;color:var(--muted);font-family:var(--mono);min-width:0;overflow-wrap:anywhere}
.srow .v{font-family:var(--mono);font-size:16px;font-weight:500;text-align:right;font-variant-numeric:tabular-nums}
.srow.main{background:var(--accent-soft)}
.srow.main .v{font-size:22px;font-weight:600}
.srow.bad .v{color:var(--crit)}
@media (max-width:560px){.srow{grid-template-columns:minmax(0,1fr) auto}.srow .f{grid-column:1 / -1;order:3}}
.alerts{display:flex;flex-direction:column;gap:8px;margin-bottom:12px}
.alert{padding:9px 12px;border-radius:4px;font-size:13px;display:flex;gap:10px;align-items:baseline}
.alert.crit{background:var(--crit-bg);color:var(--crit)}
.alert.warn{background:var(--warn-bg);color:var(--warn)}
.alert.good{background:var(--good-bg);color:var(--good)}
.alert b{font-weight:600;flex:none}
.cotiz{margin-top:12px;padding:10px 12px;border:1px solid var(--line);border-radius:4px;background:var(--surface2);font-size:13px}
.cotiz a{color:var(--accent);font-weight:500}
.live{min-height:20px;font-size:13px;color:var(--muted);margin-top:8px}
.acts{display:flex;flex-wrap:wrap;gap:8px}
`

const SIF_URL = 'https://b2b.sif.com.ar/Servicios/Aplicaciones/Cotizacion/Cotizador.asp'

/* ---------- Utilidades y cálculo ---------- */

function num(v) {
  if (typeof v === 'number') return isFinite(v) ? v : 0
  let s = String(v == null ? '' : v).trim().replace(/\s/g, '')
  if (!s) return 0
  const hasC = s.indexOf(',') >= 0
  const hasD = s.indexOf('.') >= 0
  if (hasC && hasD) {
    if (s.lastIndexOf(',') > s.lastIndexOf('.')) s = s.replace(/\./g, '').replace(',', '.')
    else s = s.replace(/,/g, '')
  } else if (hasC) {
    s = s.replace(',', '.')
  }
  const n = parseFloat(s)
  return isFinite(n) ? n : 0
}

function blank(v) {
  return String(v == null ? '' : v).trim() === ''
}

const nf2 = new Intl.NumberFormat('es-AR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
const nfR = new Intl.NumberFormat('es-AR', { minimumFractionDigits: 0, maximumFractionDigits: 6 })
const f2 = (n) => (isFinite(n) ? nf2.format(n) : '-')
const fr = (n) => (isFinite(n) ? nfR.format(n) : '-')

// Condición FOB: el valor de facturas es el FOB.
// Condición DAP: equivale al CIF (sin gastos posteriores).
function calc(s) {
  const ref = num(s.ref)
  const flete = s.useConv ? num(s.montoOtra) * num(s.tc) : num(s.flete)
  const t = num(s.pct) / 100
  let cfr, cif, seg, fob
  if (s.cond === 'FOB') {
    fob = ref
    cfr = fob + flete
    seg = cfr * t
    cif = cfr + seg
  } else {
    cif = ref
    cfr = cif / (1 + t)
    seg = cfr * t
    fob = cfr - flete
  }
  const ajuste = seg + flete
  const nc = s.novedad === 'con' ? num(s.nc) : 0
  const nd = s.novedad === 'con' ? num(s.nd) : 0
  const va = cif + nd - nc
  return { ref, flete, t, fob, cfr, cif, seg, ajuste, nc, nd, va }
}

function alertsFor(s, c) {
  const a = []
  if (!(c.ref > 0)) {
    a.push({ l: 'warn', h: 'Falta el monto', t: 'Ingresá el valor total de facturas para calcular.' })
    return a
  }
  if (c.fob <= 0) {
    a.push({
      l: 'crit',
      h: c.fob === 0 ? 'FOB igual a cero' : 'FOB negativo',
      t: 'FOB = ' + f2(c.fob) + ' USD. Revisá que el flete y el seguro no superen el valor de facturas.',
    })
  }
  if (c.flete < 0) a.push({ l: 'warn', h: 'Flete negativo', t: 'El flete es menor que cero.' })
  if (s.useConv && (blank(s.montoOtra) || blank(s.tc))) {
    a.push({
      l: 'warn',
      h: 'Conversión incompleta',
      t: 'Completá el monto en ' + s.otraMoneda + ' y el tipo de cambio, o desactivá la conversión.',
    })
  }
  if (c.t < 0 || c.t > 0.05) {
    a.push({ l: 'warn', h: 'Tasa de seguro fuera de rango', t: 'La tasa es ' + fr(c.t * 100) + '%. Lo habitual es 1%.' })
  }
  if (s.novedad === 'con' && c.va <= 0) {
    a.push({
      l: 'crit',
      h: 'Valor en aduana no positivo',
      t: 'Valor en aduana = ' + f2(c.va) + ' USD. Revisá las notas de crédito y de débito.',
    })
  }
  return a
}

function outNum(n, dec, sepComma) {
  if (!isFinite(n)) return ''
  const s = dec === 'full' ? String(Math.round(n * 1e8) / 1e8) : n.toFixed(dec)
  return sepComma ? s.replace('.', ',') : s
}

function slug(t) {
  const s = String(t || '').replace(/[^A-Za-z0-9]+/g, '-').replace(/^-+|-+$/g, '')
  return s || 'reporte'
}

/* ---------- PDF y descarga ---------- */

function buildPdf(m) {
  const d = new jsPDF({ unit: 'mm', format: 'a4' })
  const mx = 18
  const R = 210 - mx
  let y = 22
  d.setFont('helvetica', 'bold')
  d.setFontSize(16)
  d.setTextColor(21, 32, 51)
  d.text('Cálculo de valor FOB / CFR / Seguro', mx, y)
  y += 12
  const pairs = [
    ['Vendedor', m.vendedor],
    ['TT / EMBARQUE', m.tt || '-'],
    ['Aduana', 'Ezeiza'],
    ['Estado', m.estado],
    ['Condición de venta', m.cond],
    ['Moneda', m.moneda],
    ['Seguro', fr(m.pct) + '% sobre CFR'],
    ['Fecha', m.fecha],
  ]
  pairs.forEach((p, i) => {
    const x = mx + (i % 2) * 88
    const yy = y + Math.floor(i / 2) * 12
    d.setFont('helvetica', 'normal')
    d.setFontSize(8)
    d.setTextColor(88, 101, 122)
    d.text(p[0], x, yy)
    d.setFont('helvetica', 'bold')
    d.setFontSize(10)
    d.setTextColor(21, 32, 51)
    d.text(d.splitTextToSize(String(p[1]), 80)[0], x, yy + 5)
  })
  y += 4 * 12 + 4
  const rh = 9
  d.setFillColor(233, 238, 245)
  d.rect(mx, y, R - mx, rh, 'F')
  d.setFont('helvetica', 'bold')
  d.setFontSize(9)
  d.setTextColor(21, 32, 51)
  d.text('Concepto', mx + 3, y + 6)
  d.text('Detalle', mx + 66, y + 6)
  d.text('Importe USD', R - 3, y + 6, { align: 'right' })
  y += rh
  d.setDrawColor(211, 218, 230)
  m.rows.forEach((r) => {
    if (r.strong) {
      d.setFillColor(227, 236, 250)
      d.rect(mx, y, R - mx, rh, 'F')
    }
    d.setFont('helvetica', r.strong ? 'bold' : 'normal')
    d.setFontSize(9.5)
    d.setTextColor(21, 32, 51)
    d.text(d.splitTextToSize(r.k, 60)[0], mx + 3, y + 6)
    d.setFont('helvetica', 'normal')
    d.setFontSize(8)
    d.setTextColor(88, 101, 122)
    d.text(d.splitTextToSize(r.d, 70)[0], mx + 66, y + 6)
    d.setFont('helvetica', r.strong ? 'bold' : 'normal')
    d.setFontSize(10)
    d.setTextColor(21, 32, 51)
    d.text(r.v, R - 3, y + 6, { align: 'right' })
    y += rh
    d.line(mx, y, R, y)
  })
  d.setFont('helvetica', 'normal')
  d.setFontSize(8)
  d.setTextColor(88, 101, 122)
  d.text('Importes en USD. Flete en otra divisa convertido con el T/C indicado. Seguro calculado sobre CFR.', mx, y + 8)
  return d.output('arraybuffer')
}

function descargar(buf, filename) {
  const blob = new Blob([buf], { type: 'application/pdf' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

/* ---------- Componentes ---------- */

function Field({ id, label, value, onChange, placeholder, hint, disabled }) {
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        type="text"
        inputMode="decimal"
        className="n"
        value={value}
        placeholder={placeholder || ''}
        autoComplete="off"
        disabled={!!disabled}
        onChange={(e) => onChange(e.target.value)}
      />
      {hint ? <div className="hint">{hint}</div> : null}
    </div>
  )
}

function Seg({ label, value, onChange, opts }) {
  return (
    <div className="seg" role="group" aria-label={label}>
      {opts.map((o) => (
        <button type="button" key={o[0]} aria-pressed={value === o[0]} onClick={() => onChange(o[0])}>
          {o[1]}
        </button>
      ))}
    </div>
  )
}

export default function App() {
  const [s, setS] = useState({
    novedad: 'sin',
    ref: '389086,59',
    cond: 'DAP',
    moneda: 'USD',
    flete: '2936',
    useConv: false,
    otraMoneda: 'EUR',
    montoOtra: '',
    tc: '',
    pct: '1',
    nc: '',
    nd: '',
  })
  const [head, setHead] = useState({ vendedor: '', tt: '' })
  const [dec, setDec] = useState('2')
  const [sepK, setSepK] = useState('coma')
  const [withHead, setWithHead] = useState(false)
  const [msg, setMsg] = useState('')
  const tsvRef = useRef(null)

  const edit = (k, v) => setS((o) => ({ ...o, [k]: v }))
  const setMoneda = (v) =>
    setS((o) => {
      const n = { ...o, moneda: v }
      if (v === 'USD') {
        n.useConv = false
      } else {
        n.useConv = true
        n.otraMoneda = v
      }
      return n
    })

  const con = s.novedad === 'con'
  const c = calc(s)
  const al = alertsFor(s, c)
  const hasCrit = al.some((a) => a.l === 'crit')
  const incomplete = !(c.ref > 0)
  const statusPill = incomplete ? (
    <span className="pill warn">Incompleto</span>
  ) : hasCrit ? (
    <span className="pill crit">Revisar</span>
  ) : (
    <span className="pill good">FOB válido</span>
  )
  const fleteLabel = 'FLETE USD'
  const estado = con ? 'CON NOVEDAD PI04' : 'SIN NOVEDAD PI04 / TRM4'

  const sepComma = sepK === 'coma'
  const decV = dec === 'full' ? 'full' : parseInt(dec, 10)
  let heads = ['FOB', 'CFR', 'CIF', fleteLabel, 'SEGURO', 'Ajuste a FOB']
  let nums = [c.fob, c.cfr, c.cif, c.flete, c.seg, c.ajuste]
  if (con) {
    heads = heads.concat(['Nota de crédito', 'Nota de débito', 'Valor en aduana'])
    nums = nums.concat([c.nc, c.nd, c.va])
  }
  const vals = nums.map((n) => outNum(n, decV, sepComma))
  const tsv = (withHead ? heads.join('\t') + '\n' : '') + vals.join('\t')

  const fleteDet = s.useConv
    ? s.otraMoneda + ' x T/C = ' + fr(num(s.montoOtra)) + ' x ' + fr(num(s.tc))
    : 'Dato ingresado'
  const rows = [
    { k: 'FOB', f: s.cond === 'FOB' ? 'Valor total facturas' : 'CFR - Flete', v: c.fob, main: true },
    { k: 'CFR', f: s.cond === 'FOB' ? 'FOB + Flete' : 'DAP / (1 + tasa)', v: c.cfr },
    { k: 'CIF', f: s.cond === 'FOB' ? 'CFR + Seguro' : 'DAP sin gastos posteriores', v: c.cif },
  ]
  if (s.useConv) {
    rows.push({ k: 'FLETE ' + s.otraMoneda, f: 'Monto en la divisa, T/C ' + fr(num(s.tc)), v: num(s.montoOtra) })
  }
  rows.push({ k: fleteLabel, f: fleteDet, v: c.flete })
  rows.push({ k: 'SEGURO', f: 'CFR x ' + fr(c.t * 100) + '%', v: c.seg })
  rows.push({ k: 'Ajuste a FOB', f: 'Seguro + Flete', v: c.ajuste })

  function copyTsv() {
    const done = () => setMsg('Fila copiada. Pegala en la celda A de tu hoja.')
    const fail = () => {
      if (tsvRef.current) {
        tsvRef.current.focus()
        tsvRef.current.select()
      }
      setMsg('No pude usar el portapapeles. Seleccioné el texto: presioná Ctrl+C.')
    }
    try {
      navigator.clipboard.writeText(tsv).then(done, fail)
    } catch (e) {
      fail()
    }
  }

  function savePdf() {
    if (blank(head.vendedor)) {
      setMsg('Indicá el vendedor para descargar el reporte.')
      const el = document.getElementById('vendedor')
      if (el) el.focus()
      return
    }
    if (incomplete) {
      setMsg('Ingresá el valor total de facturas antes de descargar.')
      return
    }
    const prow = [{ k: 'VALOR TOTAL FACTURAS (' + s.cond + ')', d: 'Dato ingresado', v: f2(c.ref) }].concat(
      rows.map((r) => ({ k: r.k, d: r.f, v: f2(r.v), strong: !!r.main }))
    )
    if (con) {
      prow.push({ k: 'Nota de crédito', d: 'Ajuste a deducir en el valor en aduana', v: f2(c.nc) })
      prow.push({ k: 'Nota de débito', d: 'Ajuste a incluir en el valor en aduana', v: f2(c.nd) })
      prow.push({ k: 'VALOR EN ADUANA FINAL', d: 'CIF + ND - NC', v: f2(c.va), strong: true })
    }
    let buf = null
    try {
      buf = buildPdf({
        vendedor: head.vendedor,
        tt: head.tt,
        estado,
        cond: s.cond,
        moneda: s.moneda,
        pct: c.t * 100,
        fecha: new Date().toLocaleDateString('es-AR'),
        rows: prow,
      })
    } catch (e) {
      buf = null
    }
    if (!buf) {
      setMsg('No se pudo generar el PDF. Recargá la página e intentá de nuevo.')
      return
    }
    const name =
      'calculo-' +
      [head.vendedor, head.tt]
        .filter((x) => !blank(x))
        .map(slug)
        .join('-') +
      '.pdf'
    descargar(buf, name)
    setMsg('PDF generado.')
  }

  const showEur = s.moneda === 'EUR' || (s.useConv && s.otraMoneda === 'EUR')
  const today = new Date().toLocaleDateString('es-AR')
  const titleBits =
    [head.vendedor, head.tt].filter((x) => !blank(x)).join(' · ') || 'Sin vendedor'

  return (
    <>
      <style>{CSS}</style>
      <div className="wrap">
        <div className="top">
          <h1>Calculadora Interbaires para sacar FOB </h1>
          <p>Interbaires depósito 12003 Ezeiza{s.moneda !== 'USD' ? ' · Flete en ' + s.moneda : ''}</p>
        </div>

        <section className="card" aria-label="Encabezado">
          <span className="lbl">Estado de la operación</span>
          <Seg
            label="Estado de la operación"
            value={s.novedad}
            onChange={(v) => edit('novedad', v)}
            opts={[
              ['sin', 'SIN NOVEDAD PI04 / TRM4'],
              ['con', 'CON NOVEDAD PI04'],
            ]}
          />
          <div className="head-grid">
            <div className="field">
              <label htmlFor="vendedor">Vendedor</label>
              <input
                id="vendedor"
                type="text"
                placeholder="Nombre del vendedor"
                value={head.vendedor}
                onChange={(e) => setHead({ ...head, vendedor: e.target.value })}
              />
            </div>
            <div className="field">
              <label htmlFor="tt">TT / EMBARQUE</label>
              <input
                id="tt"
                type="text"
                placeholder="Nº de TT o embarque"
                value={head.tt}
                onChange={(e) => setHead({ ...head, tt: e.target.value })}
              />
            </div>
            <div className="field">
              <label htmlFor="cond">Condición de venta</label>
              <select id="cond" value={s.cond} onChange={(e) => edit('cond', e.target.value)}>
                <option value="FOB">FOB</option>
                <option value="DAP">DAP</option>
              </select>
            </div>
            <div className="field">
              <label htmlFor="moneda">Moneda</label>
              <select id="moneda" value={s.moneda} onChange={(e) => setMoneda(e.target.value)}>
                <option>USD</option>
                <option>EUR</option>
                <option>GBP</option>
                <option>CHF</option>
              </select>
            </div>
          </div>
        </section>

        <div className="grid">
          <div className="col">
            <section className="card" aria-label="Datos de entrada">
              <h2>Datos de entrada</h2>
              <Field
                id="ref"
                label="VALOR TOTAL FACTURAS"
                value={s.ref}
                onChange={(v) => edit('ref', v)}
                hint={
                  s.cond === 'FOB'
                    ? 'Condición FOB: el valor de facturas es el FOB.'
                    : 'Condición DAP: sin gastos posteriores, el cliente asume los costos desde el ingreso al puerto o aeropuerto.'
                }
                placeholder="0,00"
              />
              <div className="sep"></div>
              <Field
                id="flete"
                label="Flete internacional (USD)"
                value={s.useConv ? fr(num(s.montoOtra) * num(s.tc)) : s.flete}
                disabled={s.useConv}
                onChange={(v) => edit('flete', v)}
                placeholder="0,00"
                hint={s.useConv ? 'Calculado desde la otra moneda.' : ''}
              />
              <label className="chk">
                <input
                  type="checkbox"
                  id="useConv"
                  checked={s.useConv}
                  onChange={(e) => edit('useConv', e.target.checked)}
                />
                Flete en otra moneda (monto x T/C)
              </label>
              {s.useConv ? (
                <>
                  <div className="row2">
                    <div className="field">
                      <label htmlFor="otra">Moneda del flete</label>
                      <select id="otra" value={s.otraMoneda} onChange={(e) => edit('otraMoneda', e.target.value)}>
                        <option>EUR</option>
                        <option>GBP</option>
                        <option>CHF</option>
                      </select>
                    </div>
                    <Field
                      id="montoOtra"
                      label={'Monto en ' + s.otraMoneda}
                      value={s.montoOtra}
                      onChange={(v) => edit('montoOtra', v)}
                      placeholder="0,00"
                    />
                  </div>
                  <Field
                    id="tc"
                    label={'T/C (USD por 1 ' + s.otraMoneda + ')'}
                    value={s.tc}
                    onChange={(v) => edit('tc', v)}
                    placeholder="1,000000"
                  />
                </>
              ) : null}
              {showEur ? (
                <div className="cotiz">
                  Cotización del euro y tipo de pase del {today}:{' '}
                  <a href={SIF_URL} target="_blank" rel="noopener noreferrer">
                    consultar en SIF
                  </a>
                  .{s.useConv ? ' Cargá el valor en el campo T/C.' : ''}
                </div>
              ) : null}
              <div className="sep"></div>
              <Field
                id="pct"
                label="Seguro (% sobre CFR)"
                value={s.pct}
                onChange={(v) => edit('pct', v)}
                placeholder="1"
                hint="Por defecto 1% (0,01)."
              />
            </section>

            {con ? (
              <section className="card" aria-label="Ajustes al valor en aduana">
                <h2>Ajustes al valor en aduana</h2>
                <Field
                  id="nc"
                  label="Nota de crédito (ajuste a deducir en el valor en aduana)"
                  value={s.nc}
                  onChange={(v) => edit('nc', v)}
                  placeholder="0,00"
                />
                <Field
                  id="nd"
                  label="Nota de débito (ajuste a incluir en el valor en aduana)"
                  value={s.nd}
                  onChange={(v) => edit('nd', v)}
                  placeholder="0,00"
                />
              </section>
            ) : null}
          </div>

          <div className="col">
            <section className="card" aria-label="Resultado">
              <div className="cardhead">
                <h2>Resultado · {titleBits}</h2>
                {statusPill}
              </div>
              <div className="alerts" role="status">
                {al.length ? (
                  al.map((a, i) => (
                    <div key={i} className={'alert ' + a.l}>
                      <b>{a.h}.</b>
                      <span>{a.t}</span>
                    </div>
                  ))
                ) : (
                  <div className="alert good">
                    <b>Sin alertas.</b>
                    <span>FOB positivo y datos completos.</span>
                  </div>
                )}
              </div>
              <div className="sheet">
                {rows.map((r) => {
                  const bad = r.main && !incomplete && r.v <= 0
                  return (
                    <div key={r.k} className={'srow' + (r.main ? ' main' : '') + (bad ? ' bad' : '')}>
                      <span className="k">{r.k}</span>
                      <span className="f">{r.f}</span>
                      <span className="v">{incomplete ? '-' : f2(r.v)}</span>
                    </div>
                  )
                })}
              </div>
            </section>

            {con ? (
              <section className="card" aria-label="Valor en aduana final">
                <div className="cardhead">
                  <h2>Valor en aduana final</h2>
                  <span className="pill warn">PI04</span>
                </div>
                <div className="sheet">
                  <div className="srow">
                    <span className="k">CIF</span>
                    <span className="f">Primer cálculo</span>
                    <span className="v">{incomplete ? '-' : f2(c.cif)}</span>
                  </div>
                  <div className="srow">
                    <span className="k">+ Nota de débito</span>
                    <span className="f">Ajuste a incluir</span>
                    <span className="v">{incomplete ? '-' : f2(c.nd)}</span>
                  </div>
                  <div className="srow">
                    <span className="k">- Nota de crédito</span>
                    <span className="f">Ajuste a deducir</span>
                    <span className="v">{incomplete ? '-' : f2(c.nc)}</span>
                  </div>
                  <div className={'srow main' + (!incomplete && c.va <= 0 ? ' bad' : '')}>
                    <span className="k">VALOR EN ADUANA</span>
                    <span className="f">CIF + ND - NC</span>
                    <span className="v">{incomplete ? '-' : f2(c.va)}</span>
                  </div>
                </div>
              </section>
            ) : null}

            <section className="card" aria-label="Exportar">
              <h2>Exportar</h2>
              <div className="row2" style={{ marginBottom: '12px' }}>
                <div>
                  <span className="lbl">Decimales</span>
                  <Seg
                    label="Decimales"
                    value={dec}
                    onChange={setDec}
                    opts={[
                      ['2', '2'],
                      ['4', '4'],
                      ['full', 'Todos'],
                    ]}
                  />
                </div>
                <div>
                  <span className="lbl">Separador decimal</span>
                  <Seg
                    label="Separador decimal"
                    value={sepK}
                    onChange={setSepK}
                    opts={[
                      ['coma', 'Coma'],
                      ['punto', 'Punto'],
                    ]}
                  />
                </div>
              </div>
              <label className="chk">
                <input
                  type="checkbox"
                  id="withHead"
                  checked={withHead}
                  onChange={(e) => setWithHead(e.target.checked)}
                />
                Incluir encabezados en la fila copiada
              </label>
              <label htmlFor="tsv">Fila para Sheets ({heads.join(', ')})</label>
              <textarea id="tsv" ref={tsvRef} readOnly rows={withHead ? 2 : 1} value={tsv}></textarea>
              <div className="acts" style={{ marginTop: '10px' }}>
                <button type="button" className="btn primary" onClick={copyTsv}>
                  Copiar fila para Sheets (TSV)
                </button>
                <button type="button" className="btn" onClick={savePdf}>
                  Descargar reporte PDF
                </button>
              </div>
              <div className="live" role="status" aria-live="polite">
                {msg}
              </div>
            </section>
          </div>
        </div>
      </div>
    </>
  )
}
