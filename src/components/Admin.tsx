import { useEffect, useState } from 'react'
import { RefreshCw, LogOut } from 'lucide-react'

interface Item { id: string; name: string; attendance: string; message: string; at: string }
const yes = (a: string) => a.toLowerCase().startsWith('yes')

export default function Admin() {
  const [code, setCode] = useState(() => sessionStorage.getItem('pc') ?? ''), [input, setInput] = useState('')
  const [items, setItems] = useState<Item[] | null>(null), [err, setErr] = useState(''), [busy, setBusy] = useState(false), [f, setF] = useState<'all' | 'yes' | 'no'>('all')
  const load = async (pc: string) => {
    setBusy(true); setErr('')
    try {
      const r = await fetch('/.netlify/functions/rsvps', { headers: { 'x-passcode': pc } })
      const d = await r.json().catch(() => ({}))
      if (!r.ok) throw new Error(d.error || 'Could not load. This page works only on the deployed Netlify site.')
      setItems(d.items); sessionStorage.setItem('pc', pc); setCode(pc)
    } catch (e) { setErr((e as Error).message); setItems(null); sessionStorage.removeItem('pc'); setCode('') }
    setBusy(false)
  }
  useEffect(() => { if (code) load(code) }, [])
  const list = (items ?? []).filter((i) => f === 'all' || (f === 'yes') === yes(i.attendance))
  const nYes = (items ?? []).filter((i) => yes(i.attendance)).length
  return (
    <div className="adm">
      <h1>Clynjane’s RSVP Inbox</h1>
      {!items ? (
        <form onSubmit={(e) => { e.preventDefault(); load(input) }}>
          <label>Passcode<input type="password" value={input} onChange={(e) => setInput(e.target.value)} autoFocus /></label>
          <button className="btn" disabled={busy}>{busy ? 'Checking…' : 'View responses'}</button>
          <p role="alert" className="ae">{err}</p>
        </form>
      ) : (
        <>
          <div className="as"><div><b>{nYes}</b><span>Attending</span></div><div><b>{items.length - nYes}</b><span>Can’t attend</span></div><div><b>{items.length}</b><span>Total</span></div></div>
          <div className="af">{(['all', 'yes', 'no'] as const).map((k) => <button key={k} aria-pressed={f === k} onClick={() => setF(k)}>{k === 'all' ? 'All' : k === 'yes' ? 'Attending' : 'Can’t attend'}</button>)}
            <button onClick={() => load(code)} aria-label="Refresh"><RefreshCw size={16} /></button>
            <button onClick={() => { sessionStorage.removeItem('pc'); setItems(null); setCode('') }} aria-label="Log out"><LogOut size={16} /></button></div>
          {list.length === 0 && <p style={{ textAlign: 'center' }}>No responses yet.</p>}
          {list.map((i) => (
            <article key={i.id} className="ac">
              <header><strong>{i.name}</strong><span className={yes(i.attendance) ? 'y' : 'n'}>{yes(i.attendance) ? 'Attending' : 'Can’t attend'}</span></header>
              {i.message && <p>“{i.message}”</p>}
              <small>{new Date(i.at).toLocaleString('en-PH', { timeZone: 'Asia/Manila', dateStyle: 'medium', timeStyle: 'short' })}</small>
            </article>
          ))}
        </>
      )}
    </div>
  )
}
