import { useState } from 'react'
import { RefreshCw, LogOut } from 'lucide-react'

interface Item {
  id: string
  name: string
  attendance: string
  message: string
  at: string
}

const yes = (a: string) => a.toLowerCase().startsWith('yes')

export default function Admin() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [credentials, setCredentials] = useState<{ username: string; password: string } | null>(null)
  const [items, setItems] = useState<Item[] | null>(null)
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const [filter, setFilter] = useState<'all' | 'yes' | 'no'>('all')

  const load = async (user: string, pass: string) => {
    setBusy(true)
    setErr('')

    try {
      const response = await fetch('/.netlify/functions/rsvps', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: user, password: pass })
      })

      const data = await response.json().catch(() => ({}))

      if (!response.ok) {
        throw new Error(data.error || 'Could not load RSVP responses.')
      }

      setItems(data.items ?? [])
      setCredentials({ username: user, password: pass })
    } catch (error) {
      setItems(null)
      setCredentials(null)
      setErr(error instanceof Error ? error.message : 'Something went wrong.')
    } finally {
      setBusy(false)
    }
  }

  const logout = () => {
    setItems(null)
    setCredentials(null)
    setUsername('')
    setPassword('')
    setErr('')
  }

  const list = (items ?? []).filter(
    (item) => filter === 'all' || (filter === 'yes') === yes(item.attendance)
  )

  const attending = (items ?? []).filter((item) => yes(item.attendance)).length

  return (
    <div className="adm">
      <h1>Clynjane's RSVP Inbox</h1>

      {!items ? (
        <form onSubmit={(event) => {
          event.preventDefault()
          load(username, password)
        }}>
          <label>
            Username
            <input
              type="text"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              autoComplete="username"
              required
            />
          </label>

          <label>
            Password
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete="current-password"
              required
            />
          </label>

          <button className="btn" type="submit" disabled={busy}>
            {busy ? 'Logging in...' : 'Login'}
          </button>

          {err && <p role="alert" className="ae">{err}</p>}
        </form>
      ) : (
        <>
          <div className="as">
            <div><b>{attending}</b><span>Attending</span></div>
            <div><b>{items.length - attending}</b><span>Can't attend</span></div>
            <div><b>{items.length}</b><span>Total</span></div>
          </div>

          <div className="af">
            {(['all', 'yes', 'no'] as const).map((key) => (
              <button
                key={key}
                aria-pressed={filter === key}
                onClick={() => setFilter(key)}
              >
                {key === 'all' ? 'All' : key === 'yes' ? 'Attending' : "Can't attend"}
              </button>
            ))}

            <button
              onClick={() => credentials && load(credentials.username, credentials.password)}
              aria-label="Refresh"
              disabled={busy}
            >
              <RefreshCw size={16} />
            </button>

            <button onClick={logout} aria-label="Log out">
              <LogOut size={16} />
            </button>
          </div>

          {err && <p role="alert" className="ae">{err}</p>}

          {list.length === 0 && (
            <p style={{ textAlign: 'center' }}>No responses yet.</p>
          )}

          {list.map((item) => (
            <article key={item.id} className="ac">
              <header>
                <strong>{item.name}</strong>
                <span className={yes(item.attendance) ? 'y' : 'n'}>
                  {yes(item.attendance) ? 'Attending' : "Can't attend"}
                </span>
              </header>

              {item.message && <p>"{item.message}"</p>}

              <small>
                {item.at ? new Date(item.at).toLocaleString() : ''}
              </small>
            </article>
          ))}
        </>
      )}
    </div>
  )
}
