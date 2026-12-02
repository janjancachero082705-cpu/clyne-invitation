import { useEffect, useState } from 'react'
export function useCountdown(iso: string) {
  const target = Date.parse(iso)
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t) }, [])
  const ms = Math.max(0, target - now)
  return { done: target - now <= 0, d: Math.floor(ms / 864e5), h: Math.floor(ms / 36e5) % 24, m: Math.floor(ms / 6e4) % 60, s: Math.floor(ms / 1e3) % 60 }
}
const SEL = '.sec>.eye,.sec>.h2,.msg p,.card,.pg,.sw>div,.tabs,.panel,.names li,.fm>*,.map,.sec>.btn,.sec>div>.btn,.cd .sm,.cd .g>div,.cd p,footer>*,.rvi,.stp,.dcp,.brk p,.rbn'
/** Fades/slides elements in when they enter the viewport and out again when they leave (both directions). */
export function useReveal() {
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return; const io = new IntersectionObserver((es) => es.forEach((e) => e.target.classList.toggle('in', e.isIntersecting)), { threshold: 0.1, rootMargin: '0px 0px -6% 0px' })
    const seen = new WeakSet<Element>()
    const scan = () => document.querySelectorAll<HTMLElement>(SEL).forEach((el) => {
      if (seen.has(el)) return
      seen.add(el); el.classList.add('rv')
      const p = el.parentElement
      if (p) {
        const i = Array.prototype.indexOf.call(p.children, el)
        el.style.setProperty('--d', `${(i % 6) * 70}ms`)
        if (el.matches('.names li,.msg p')) el.style.setProperty('--x', i % 2 ? '26px' : '-26px')
      }
      io.observe(el)
    })
    scan()
    const mo = new MutationObserver(scan)
    mo.observe(document.body, { childList: true, subtree: true })
    return () => { io.disconnect(); mo.disconnect() }
  }, [])
}
