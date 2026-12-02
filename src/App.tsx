import { useEffect, useMemo, useRef, useState } from 'react'
import { Menu, X, Volume2, VolumeX, CalendarPlus, Share2, Navigation, ChevronLeft, ChevronRight } from 'lucide-react'
import { PROGRAM } from './data/program'
import { EVENT, mapsDirections } from './data/event'
import { CATEGORIES } from './data/participants'
import { PALETTE, DRESS, DRESS_TIP } from './data/colorPalette'
import { IMAGES, byRole, src, srcSet } from './data/imageManifest'
import Admin from './components/Admin'
import { useCountdown, useReveal } from './hooks/useCountdown'

const NAV = [['celebration', 'The Celebration'], ['location', 'Location'], ['dress', 'Dress Code'], ['program', 'Program'], ['traditions', 'Traditions'], ['gallery', 'Gallery'], ['rsvp', 'RSVP']]
const pad = (n: number) => String(n).padStart(2, '0')

function Pic({ id, sizes = '(max-width:480px) 100vw, 480px', eager = false, className }: { id: string; sizes?: string; eager?: boolean; className?: string }) {
  const im = IMAGES.find((i) => i.id === id)!
  return <img className={className} src={src(id)} srcSet={srcSet(id)} sizes={sizes} width={im.w} height={im.h} alt={im.alt} loading={eager ? 'eager' : 'lazy'} decoding="async" {...(eager ? { fetchPriority: 'high' as const } : {})} />
}

function useMusic(started: number) {
  const ref = useRef<HTMLAudioElement | null>(null), fade = useRef(0), want = useRef(false), [on, setOn] = useState(false)
  const play = () => {
    if (!ref.current) ref.current = Object.assign(new Audio(EVENT.musicSrc), { loop: true, volume: 0 })
    const a = ref.current
    a.play().then(() => {
      want.current = true; setOn(true); clearInterval(fade.current)
      fade.current = window.setInterval(() => { a.volume = Math.min(0.6, a.volume + 0.03); if (a.volume >= 0.6) clearInterval(fade.current) }, 120)
    }).catch(() => {})
  }
  const pause = () => { want.current = false; setOn(false); clearInterval(fade.current); ref.current?.pause() }
  useEffect(() => { if (started) play() }, [started])
  useEffect(() => {
    const v = () => { const a = ref.current; if (!a) return; if (document.hidden) a.pause(); else if (want.current) a.play().catch(() => {}) }
    document.addEventListener('visibilitychange', v); return () => document.removeEventListener('visibilitychange', v)
  }, [])
  return { on, toggle: () => (on ? pause() : play()) }
}

function Cover({ onOpen, gone }: { onOpen: () => void; gone: boolean }) {
  const petals = useMemo(() => Array.from({ length: 10 }, (_, i) => ({ l: (i * 37) % 100, d: 9 + (i % 5) * 2, t: -(i * 1.3) })), [])
  return (
    <div className={`cover ${gone ? 'gone' : ''}`} role="dialog" aria-label="Invitation cover">
      <Pic id={byRole('cover')[0].id} sizes="100vw" eager className="bg" />
      {petals.map((p, i) => <span key={i} className="petal" style={{ left: `${p.l}%`, animationDuration: `${p.d}s`, animationDelay: `${p.t}s` }} />)}
      <div className="in">
        <div className="sm">A special invitation awaits you</div>
        <h1>{EVENT.celebrant}</h1>
        <div className="sm">18th Birthday Celebration</div>
        <button className="btn" onClick={onOpen}>Open Invitation</button>
        <div className="hint">Best enjoyed with sound on</div>
      </div>
    </div>
  )
}

function Countdown() {
  const c = useCountdown(EVENT.isoStart)
  return (
    <section className="cd" aria-label="Countdown">
      <Pic id="hand-in-hair-bokeh" className="cdbg" sizes="480px" />
      <div className="sm">{c.done ? 'The celebration has begun' : 'Counting down to the debut'}</div>
      {c.done ? <h2 style={{ fontSize: 34, marginTop: 14 }}>Tonight we celebrate eighteen beautiful years.</h2> : (
        <div className="g" role="timer">{([['d', 'Days'], ['h', 'Hours'], ['m', 'Min'], ['s', 'Sec']] as const).map(([k, l]) => <div key={k}><b>{pad(c[k])}</b><span>{l}</span></div>)}</div>
      )}
      <p style={{ fontSize: 12, opacity: .7, margin: '14px 0 0' }}>{EVENT.dateLabel} · {EVENT.timeLabel} · Philippine Time</p>
    </section>
  )
}

function Venue() {
  return (
    <>
      <div className="card"><b>Venue</b><span>{EVENT.address}</span>{EVENT.landmark && <span style={{ display: 'block', marginTop: 8 }}>{EVENT.landmark}</span>}</div>
      <a className="btn" href={mapsDirections()} target="_blank" rel="noopener noreferrer"><Navigation size={18} />Get directions</a>
      <p className="note"><b>Reminder:</b> The actual location is <b>Zone 3 Pigtao, Nangcaon, Opol, Misamis Oriental</b>. This place is not labeled on Google Maps, so Get directions will take you to the road going to Nangcaon. Please find your way from there.</p>
    </>
  )
}

function Traditions() {
  const [i, setI] = useState(0), [b, setB] = useState(0)
  const c = CATEGORIES[i], list = c.lists[Math.min(b, c.lists.length - 1)]
  return (
    <>
      <div className="tabs" role="tablist">{CATEGORIES.map((x, k) => <button key={x.id} role="tab" aria-selected={i === k} className="tab" onClick={() => { setI(k); setB(0) }}>{x.title}</button>)}</div>
      <div key={c.id + b} className={`panel t-${c.id}`} role="tabpanel">
        <h3>{c.title}</h3><p className="bl">{c.blurb}</p>
        {c.lists.length > 1 && <div className="sub">{c.lists.map((l, k) => <button key={k} aria-pressed={b === k} onClick={() => setB(k)}>{l.label}</button>)}</div>}
        <ol className="names">{list.names.map((n, k) => <li key={k}><i>{k + 1}</i><span>{n}</span></li>)}</ol>
      </div>
    </>
  )
}

function Gallery() {
  const g = IMAGES, [o, setO] = useState<number | null>(null), [all, setAll] = useState(false), sx = useRef(0)
  const go = (d: number) => setO((v) => (v === null ? v : (v + d + g.length) % g.length))
  useEffect(() => { if (o === null) return; const k = (e: KeyboardEvent) => { if (e.key === 'Escape') setO(null); if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1) }; addEventListener('keydown', k); return () => removeEventListener('keydown', k) }, [o])
  return (
    <>
      <div className="gal">{g.slice(0, all ? g.length : 10).map((im, k) => <button key={im.id} className={`fr rvi ${im.w > im.h ? 'gw' : 'g' + (k % 4)}`} onClick={() => setO(k)} aria-label={`Open: ${im.alt}`}><div className="fi" style={{ aspectRatio: `${im.w}/${im.h}` }}><Pic id={im.id} sizes="(max-width:480px) 70vw, 340px" /></div></button>)}</div>
      {!all && g.length > 10 && <button className="btn ghost" style={{ marginTop: 18 }} onClick={() => setAll(true)}>See all {g.length} photos</button>}
      {o !== null && (
        <div className="lb" role="dialog" aria-modal="true" onTouchStart={(e) => { sx.current = e.touches[0].clientX }} onTouchEnd={(e) => { const d = e.changedTouches[0].clientX - sx.current; if (Math.abs(d) > 40) go(d < 0 ? 1 : -1) }}>
          <img src={src(g[o].id, 1400)} alt={g[o].alt} />
          <button style={{ top: 'calc(env(safe-area-inset-top,0px) + 12px)', right: 12 }} onClick={() => setO(null)} aria-label="Close"><X /></button>
          <button style={{ left: 8 }} onClick={() => go(-1)} aria-label="Previous"><ChevronLeft /></button>
          <button style={{ right: 8 }} onClick={() => go(1)} aria-label="Next"><ChevronRight /></button>
        </div>
      )}
    </>
  )
}

function Rsvp() {
  const [st, setSt] = useState<'idle' | 'sending' | 'ok' | 'err'>('idle'), [yes, setYes] = useState(true), [nm, setNm] = useState('')
  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault(); const f = new FormData(e.currentTarget); setNm(String(f.get('name') || '')); setSt('sending')
    try {
      const r = await fetch('/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(f as unknown as Record<string, string>).toString() })
      if (!r.ok) throw new Error(String(r.status)); setSt('ok')
    } catch { setSt('err') }
  }
  if (st === 'ok') return <div className="card"><b>{yes ? 'Thank you' : 'We will miss you'}, {nm}.</b><span>{yes ? 'Your RSVP is saved. We can’t wait to celebrate with you.' : 'Your response is saved. Thank you for letting us know.'}</span></div>
  return (
    <form className="fm" name="rsvp" method="POST" data-netlify="true" netlify-honeypot="bot-field" onSubmit={submit}>
      <input type="hidden" name="form-name" value="rsvp" />
      <p hidden><label>Don’t fill this out <input name="bot-field" /></label></p>
      <label>Full name<input name="name" required autoComplete="name" /></label>
      <div className="ch">
        <label><input type="radio" name="attendance" value="Yes, I'll be there" checked={yes} onChange={() => setYes(true)} />Yes, I’ll be there</label>
        <label><input type="radio" name="attendance" value="Sorry, I can't attend" checked={!yes} onChange={() => setYes(false)} />Sorry, I can’t attend</label>
      </div>
      <label>Message for Clynjane (optional)<textarea name="message" rows={3} /></label>
      <button className="btn" disabled={st === 'sending'}>{st === 'sending' ? 'Sending…' : 'Send RSVP'}</button>
      <div className="status" role="status" aria-live="polite">{st === 'err' && 'Your RSVP was not saved. This works once the site is deployed on Netlify with Forms enabled. Please try again later.'}</div>
    </form>
  )
}

function Actions() {
  const [note, setNote] = useState(''), [open, setOpen] = useState(false)
  const url = location.href.split('#')[0], u = encodeURIComponent(url)
  const cal = () => {
    const s = new Date(EVENT.isoStart), e = new Date(+s + 4 * 36e5), z = (d: Date) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')
    const body = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Clyne Debut//EN', 'BEGIN:VEVENT', 'UID:clyne-debut-2027@invitation', `DTSTAMP:${z(new Date())}`, `DTSTART:${z(s)}`, `DTEND:${z(e)}`, 'SUMMARY:Clynjane Faith Puasan 18th Birthday Debut', `LOCATION:${EVENT.address}`, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n')
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([body], { type: 'text/calendar' })); a.download = 'clyne-debut.ics'; a.click()
  }
  const copy = async () => {
    try { await navigator.clipboard.writeText(url) } catch {
      const t = document.createElement('textarea'); t.value = url; t.style.position = 'fixed'; t.style.opacity = '0'; document.body.appendChild(t); t.select(); try { document.execCommand('copy') } catch { /* ignore */ } t.remove()
    }
    setNote('Link copied')
  }
  const links: [string, string][] = [['Facebook', `https://www.facebook.com/sharer/sharer.php?u=${u}`], ['Messenger', `fb-messenger://share/?link=${u}`]]
  return (
    <div style={{ display: 'grid', gap: 10, marginTop: 18 }}>
      <button className="btn" onClick={cal}><CalendarPlus size={18} />Add to my calendar</button>
      <button className="btn ghost" onClick={() => setOpen(!open)} aria-expanded={open}><Share2 size={18} />Share invitation</button>
      {open && <div className="shr">{links.map(([n, h]) => <a key={n} href={h} target="_blank" rel="noopener noreferrer">{n}</a>)}<button onClick={copy}>Copy link</button></div>}
      {note && <p role="status" style={{ textAlign: 'center', fontSize: 13, margin: 0 }}>{note}</p>}
    </div>
  )
}

function Bloom({ c, c2, n, rose, className = '' }: { c: string; c2: string; n: number; rose?: boolean; className?: string }) {
  const a = Array.from({ length: n }, (_, i) => (i * 360) / n)
  return (
    <svg className={`bloom ${className}`} viewBox="-50 -50 100 100" aria-hidden="true">
      {a.map((r) => <ellipse key={r} rx="11" ry="24" cy="-21" fill={c} opacity=".92" transform={`rotate(${r})`} />)}
      {rose && a.map((r) => <ellipse key={'i' + r} rx="8" ry="15" cy="-11" fill={c2} transform={`rotate(${r + 180 / n})`} />)}
      <circle r="7" fill={c2} /><circle r="3" fill="#fff" opacity=".6" />
    </svg>
  )
}
const BLOOMS: Record<string, [string, string, number, boolean][]> = {
  ladies: [['#f08ca4', '#ffd1dc', 6, false], ['#f79a7d', '#ffe5d4', 5, false], ['#f6b8c4', '#fbd9c0', 6, false], ['#fbbe92', '#fff1e8', 5, false]],
  gentlemen: [['#b0102c', '#e05a70', 7, true], ['#722F37', '#c8102e', 7, true], ['#c8102e', '#ff7a8a', 7, true], ['#9b111e', '#d9435a', 7, true]],
}

function Petals() {
  const ps = useMemo(() => Array.from({ length: 18 }, (_, i) => ({ l: (i * 53) % 100, s: 9 + (i % 4) * 4, d: 14 + ((i * 7) % 12), t: -((i * 2.3) % 20), sw: 20 + (i % 5) * 14, c: ['#f6b8c4', '#fbd0b8', '#f08ca4', '#ffd7e0', '#e8a0a8', '#f5c2a0'][i % 6] })), [])
  return <div className="fp" aria-hidden="true">{ps.map((p, i) => <span key={i} className="pt" style={{ left: `${p.l}%`, width: p.s, height: p.s * 1.3, background: p.c, animationDuration: `${p.d}s`, animationDelay: `${p.t}s`, '--sw': `${p.sw}px` } as React.CSSProperties} />)}</div>
}

function Progress() {
  const r = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const f = () => { const h = document.documentElement; if (r.current) r.current.style.transform = `scaleX(${h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight)})` }
    addEventListener('scroll', f, { passive: true }); f(); return () => removeEventListener('scroll', f)
  }, [])
  return <div className="prog" aria-hidden="true"><div ref={r} /></div>
}

/** Tap or click anywhere to release a small burst of petals. */
function useTapBurst() {
  useEffect(() => {
    const cols = ['#f6b8c4', '#fbd0b8', '#f08ca4', '#c9a063']
    const f = (e: MouseEvent) => {
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
      for (let i = 0; i < 8; i++) {
        const el = document.createElement('span'), a = (Math.PI * 2 * i) / 8 + Math.random() * 0.5, d = 36 + Math.random() * 34
        el.className = 'bst'; el.style.cssText = `left:${e.clientX}px;top:${e.clientY}px;background:${cols[i % 4]};--dx:${Math.cos(a) * d}px;--dy:${Math.sin(a) * d - 20}px`
        document.body.appendChild(el); setTimeout(() => el.remove(), 900)
      }
    }
    addEventListener('click', f); return () => removeEventListener('click', f)
  }, [])
}

function DressCode() {
  return (
    <>
      <div className="garland" aria-hidden="true">{[0, 1, 2, 3, 4].map((k) => <Bloom key={k} c={k % 2 ? '#f79a7d' : '#f08ca4'} c2={k % 2 ? '#ffe5d4' : '#ffd1dc'} n={k % 2 ? 5 : 6} />)}</div>
      {DRESS.map((d) => (
        <div key={d.id} className={`dcp dc-${d.id}`}>
          {BLOOMS[d.id].map(([c, c2, n, rose], k) => <Bloom key={k} c={c} c2={c2} n={n} rose={rose} className={`b${k}`} />)}
          {d.id === 'ladies' && <Pic id="tiara-tree-lean" className="ph" sizes="120px" />}
          <h3>{d.title}</h3><p className="bl">{d.note}</p>
          {PALETTE.filter((g) => d.groups.includes(g.group)).map((g) => <div key={g.group}><div className="pg">{g.group}</div><div className="sw">{g.shades.map((s) => <div key={s.name}><i style={{ background: s.hex }} /><p>{s.name}</p></div>)}</div></div>)}
        </div>
      ))}
      <p className="note">{DRESS_TIP}</p>
    </>
  )
}

function Program() {
  return <ol className="tl">{PROGRAM.map((p) => <li key={p.t} className="stp"><b>{p.t}</b>{p.d && <span>{p.d}</span>}</li>)}</ol>
}

function Film() {
  return <div className="film" aria-hidden="true"><div className="ft">{[...IMAGES, ...IMAGES].map((im, k) => <img key={k} src={src(im.id, 480)} width={im.w} height={im.h} alt="" loading="lazy" decoding="async" />)}</div></div>
}

function Scrap() {
  const images = byRole('gallery').filter((im) => im.id === 'gallery-jfif-01')
  return (
    <div className="scrap">
      {images.map((im) => (
        <figure key={im.id} className="fr rvi pol">
          <div className="fi" style={{ aspectRatio: `${im.w}/${im.h}` }}>
            <Pic id={im.id} sizes="(max-width:480px) 90vw, 400px" />
          </div>
        </figure>
      ))}
    </div>
  )
}

function Invitation() {
  const [opened, setOpened] = useState(false), [menu, setMenu] = useState(false), [tick, setTick] = useState(0)
  useReveal()
  const hero = byRole('hero')[0], [m1, m2] = byRole('moment')
  const music = useMusic(tick)
  useTapBurst()
  const open = () => { setOpened(true); setTick(Date.now()); window.scrollTo(0, 0) }
  useEffect(() => { document.body.style.overflow = opened ? '' : 'hidden' }, [opened])
  return (
    <>
      <Petals /><Progress />
      <Cover onOpen={open} gone={opened} />
      <button className="fab r" onClick={() => setMenu(true)} aria-label="Open menu"><Menu size={22} /></button>
      <nav className={`menu ${menu ? 'open' : ''}`} aria-label="Sections">
        <img className="mbg" src={src('debut-hero', 900)} alt="" />
        <button className="fab r" onClick={() => setMenu(false)} aria-label="Close menu"><X size={24} /></button>
        <div className="ml">{NAV.map(([id, l]) => <a key={id} href={`#${id}`} onClick={() => setMenu(false)}>{l}</a>)}</div>
        <button className="mus" onClick={music.toggle} aria-pressed={music.on}>{music.on ? <Volume2 size={18} /> : <VolumeX size={18} />}<span>Violin music: {music.on ? 'On' : 'Off'}</span>{music.on && <span className="eq"><i /><i /><i /></span>}</button>
      </nav>
      <main id="app">
        <header className="hero">
          <Pic id={hero.id} eager sizes="(max-width:480px) 100vw, 480px" />
          <div className="tx">
            <div className="sm">18th Birthday Debut</div>
            <h1>{EVENT.celebrant}</h1>
            <div className="it">Eighteen beautiful years</div>
            <div className="sm" style={{ lineHeight: 2 }}>A celebration of love, dreams &amp; new beginnings<br />{EVENT.dateLabel} · {EVENT.timeLabel}</div>
          </div>
        </header>
        <Countdown />
        <section className="sec"><p className="eye">With grateful hearts</p>
          <div className="msg"><p>With grateful hearts and endless excitement, we invite you to celebrate a beautiful milestone.</p><p>Eighteen years of memories, laughter, dreams, and endless possibilities.</p><p>As Clynjane begins a new chapter, your presence will make this celebration even more meaningful.</p></div>
        </section>
        <section className="ed a"><p className="vt">Eighteen beautiful years</p><figure className="fr rvi"><div className="fi" style={{ aspectRatio: `${m1.w}/${m1.h}` }}><Pic id={m1.id} /></div></figure><p className="cp rv">A celebration of love &amp; dreams</p></section>
        <section id="celebration" className="sec"><p className="eye">Save the date</p><h2 className="h2">The Celebration</h2>
          <div className="card"><b>{EVENT.celebrant}</b><span>18th Birthday Debut</span></div>
          <div className="card"><b>{EVENT.dateLabel}</b><span>{EVENT.timeLabel} · Philippine Time (Asia/Manila)</span></div>
          <div className="card"><b>Venue</b><span>{EVENT.address}</span></div>
          <Actions />
        </section>
        <section id="location" className="sec"><p className="eye">Find us</p><h2 className="h2">Location</h2><Venue /></section>
        <section id="dress" className="sec tint"><p className="eye">Dress code</p><h2 className="h2" style={{ fontSize: 34 }}>The Colors of the Celebration</h2><DressCode /></section>
        <section id="program" className="sec"><p className="eye">The evening</p><h2 className="h2">Debut Program</h2><Program /></section>
        <section className="brk"><Pic id="tree-pole-pose" sizes="480px" /><p>Grace, grown from eighteen years</p></section>
        <section id="traditions" className="sec"><p className="eye">Her court of honor</p><h2 className="h2">Traditions</h2><Traditions /></section>
        <Film />
        <section id="gallery" className="sec"><p className="eye">Moments</p><h2 className="h2">Gallery</h2><Gallery /></section>
        <section className="ed b"><p className="vt">New beginnings</p><figure className="fr rvi"><div className="fi" style={{ aspectRatio: `${m2.w}/${m2.h}` }}><Pic id={m2.id} /></div></figure><p className="cp rv">Join us as a new chapter begins</p></section>
        <section className="sec"><p className="eye">Just Clynjane</p><h2 className="h2">Beyond the Tiara</h2><Scrap /></section>
        <section id="rsvp" className="sec"><p className="eye">Kindly reply</p><h2 className="h2">RSVP</h2><figure className="rbn"><Pic id="rock-lean-wide" sizes="480px" /></figure><Rsvp /></section>
        <footer><div className="fbgw"><Pic id="debut-hero" sizes="480px" /></div><p className="sm">With love and gratitude</p><h3>{EVENT.celebrant}</h3><p style={{ opacity: .8 }}>18th Birthday Debut · {EVENT.dateLabel}</p></footer>
      </main>
    </>
  )
}

export default function App() {
  const [admin, setAdmin] = useState(() => location.hash === '#admin')
  useEffect(() => { const h = () => setAdmin(location.hash === '#admin'); addEventListener('hashchange', h); return () => removeEventListener('hashchange', h) }, [])
  return admin ? <Admin /> : <Invitation />
}
