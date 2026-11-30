import { useState, useEffect } from 'react'
import './App.css'

const TEACHERS = ['Borisjuk', 'Krčmařík', 'Socha']
const GROUPS = [1, 2, 3]
const ADMIN_PASSWORD = '3637'
const STORAGE_KEY = 'praxe-rotace-state'

// default: week0 assignments group->teacher index into TEACHERS
const DEFAULT_STATE = {
  // assignment for week 0: group index -> teacher index
  base: { 1: 1, 2: 0, 3: 2 }, // G1 Krčmařík, G2 Borisjuk, G3 Socha
  direction: -1, // -1 = index decreases each week, +1 = increases
  anchorMonday: '2026-11-30', // Monday of week 0
  currentOverride: null, // {weekIndex, assignment:{1,2,3}}
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return { ...DEFAULT_STATE, ...JSON.parse(raw) }
  } catch {}
  return { ...DEFAULT_STATE }
}

function saveState(s) { localStorage.setItem(STORAGE_KEY, JSON.stringify(s)) }

function weekIndexFor(date, anchor) {
  const a = new Date(anchor + 'T00:00:00')
  const d = new Date(date + 'T00:00:00')
  const diff = Math.floor((d - a) / (7 * 86400000))
  return diff
}

function assignmentForWeek(state, wi) {
  if (state.currentOverride && state.currentOverride.weekIndex === wi) {
    return state.currentOverride.assignment
  }
  const out = {}
  for (const g of GROUPS) {
    let idx = state.base[g] + state.direction * wi
    idx = ((idx % 3) + 3) % 3
    out[g] = TEACHERS[idx]
  }
  return out
}

function mondayOf(dateStr) {
  const d = new Date(dateStr + 'T00:00:00')
  const day = d.getDay() // 0 sun
  const diff = (day === 0 ? -6 : 1 - day)
  const m = new Date(d); m.setDate(d.getDate() + diff)
  return m.toISOString().slice(0, 10)
}

export default function App() {
  const [state, setState] = useState(loadState)
  const [today, setToday] = useState(new Date().toISOString().slice(0, 10))
  const [admin, setAdmin] = useState(false)
  const [pw, setPw] = useState('')
  const [pwErr, setPwErr] = useState('')
  const [editMode, setEditMode] = useState(false)
  const [draft, setDraft] = useState(null)

  useEffect(() => { saveState(state) }, [state])

  const wi = weekIndexFor(today, state.anchorMonday)
  const cur = assignmentForWeek(state, wi)

  function login(e) {
    e.preventDefault()
    if (pw === ADMIN_PASSWORD) { setAdmin(true); setPwErr('') }
    else setPwErr('Špatné heslo')
  }

  function startEdit() {
    setDraft({ base: { ...state.base }, direction: state.direction, anchorMonday: state.anchorMonday })
    setEditMode(true)
  }
  function saveEdit() {
    setState(s => ({ ...s, ...draft }))
    setEditMode(false)
    setDraft(null)
  }

  const weeks = [wi - 1, wi, wi + 1, wi + 2]

  return (
    <div className="app">
      <header>
        <h1>Praxe — rotace skupin</h1>
        <p className="sub">Aktuální stav: kdo kam jde tento týden</p>
      </header>

      <main>
        <section className="card current">
          <h2>Tento týden ({today})</h2>
          <div className="grid">
            {GROUPS.map(g => (
              <div key={g} className="group">
                <div className="glabel">Skupina {g}</div>
                <div className="teacher">{cur[g]}</div>
              </div>
            ))}
          </div>
        </section>

        <section className="card">
          <h2>Přehled týdnů</h2>
          <table>
            <thead><tr><th>Týden (pondělí)</th>{GROUPS.map(g=>(<th key={g}>Skupina {g}</th>))}</tr></thead>
            <tbody>
              {weeks.map(w => {
                const monday = new Date(new Date(state.anchorMonday+'T00:00:00').getTime() + w*7*86400000).toISOString().slice(0,10)
                const a = assignmentForWeek(state, w)
                return (
                  <tr key={w} className={w===wi?'now':''}>
                    <td>{monday}{w===wi?' (nyní)':''}</td>
                    {GROUPS.map(g=>(<td key={g}>{a[g]}</td>))}
                  </tr>
                )
              })}
            </tbody>
          </table>
        </section>

        <section className="card adminbox">
          {!admin ? (
            <form onSubmit={login} className="login">
              <h3>Administrace</h3>
              <input type="password" placeholder="Heslo" value={pw} onChange={e=>setPw(e.target.value)} />
              <button type="submit">Přihlásit</button>
              {pwErr && <div className="err">{pwErr}</div>}
            </form>
          ) : (
            <div>
              <div className="adminbar">
                <h3>Administrace</h3>
                <button onClick={()=>setAdmin(false)}>Odhlásit</button>
              </div>
              {!editMode ? (
                <div className="admininfo">
                  <p>Kotva (pondělí 1. týdne): <b>{state.anchorMonday}</b></p>
                  <p>Směr rotace: <b>{state.direction===-1?'doleva (index -1)':'doprava (index +1)'}</b></p>
                  <p>Základní přiřazení týden 0: {GROUPS.map(g=>`S${g}→${TEACHERS[state.base[g]]}`).join(', ')}</p>
                  <button onClick={startEdit}>Upravit kruh</button>
                </div>
              ) : (
                <div className="editform">
                  <label>Kotva (pondělí): <input type="date" value={draft.anchorMonday} onChange={e=>setDraft(d=>({...d,anchorMonday:e.target.value}))} /></label>
                  <label>Směr: <select value={draft.direction} onChange={e=>setDraft(d=>({...d,direction:Number(e.target.value)}))}>
                    <option value={-1}>doleva (-1)</option>
                    <option value={1}>doprava (+1)</option>
                  </select></label>
                  <div className="basegrid">
                    {GROUPS.map(g=>(
                      <label key={g}>Skupina {g} (týden 0):
                        <select value={draft.base[g]} onChange={e=>setDraft(d=>({...d,base:{...d.base,[g]:Number(e.target.value)}}))}>
                          {TEACHERS.map((t,i)=>(<option key={i} value={i}>{t}</option>))}
                        </select>
                      </label>
                    ))}
                  </div>
                  <div className="btns">
                    <button onClick={saveEdit}>Uložit</button>
                    <button onClick={()=>{setEditMode(false);setDraft(null)}}>Zrušit</button>
                  </div>
                </div>
              )}
            </div>
          )}
        </section>
      </main>
    </div>
  )
}
