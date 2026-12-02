// Host-only endpoint: returns RSVP submissions from the Netlify "rsvp" form.
// Env vars (Netlify → Site configuration → Environment variables):
//   ADMIN_PASSCODE    the passcode Clyne types on /#admin
//   NETLIFY_API_TOKEN a personal access token (User settings → Applications)
//   SITE_ID           provided by Netlify automatically; set manually only if missing
export default async (req) => {
  const json = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } })
  const { ADMIN_PASSCODE, NETLIFY_API_TOKEN } = process.env
  const site = process.env.SITE_ID || process.env.NETLIFY_SITE_ID
  if (!ADMIN_PASSCODE || !NETLIFY_API_TOKEN || !site) return json({ error: 'Server is not configured yet (missing environment variables).' }, 500)
  if (req.headers.get('x-passcode') !== ADMIN_PASSCODE) return json({ error: 'Wrong passcode.' }, 401)
  const api = (p) => fetch(`https://api.netlify.com/api/v1${p}`, { headers: { Authorization: `Bearer ${NETLIFY_API_TOKEN}` } })
  const fr = await api(`/sites/${site}/forms`)
  if (!fr.ok) return json({ error: 'Could not reach Netlify (check the API token).' }, 502)
  const form = (await fr.json()).find((f) => f.name === 'rsvp')
  if (!form) return json({ items: [] })
  const out = []
  for (let page = 1; page <= 10; page++) {
    const r = await api(`/forms/${form.id}/submissions?per_page=100&page=${page}`)
    if (!r.ok) break
    const rows = await r.json()
    out.push(...rows)
    if (rows.length < 100) break
  }
  return json({ items: out.map((s) => ({ id: s.id, name: s.data?.name ?? '', attendance: s.data?.attendance ?? '', message: s.data?.message ?? '', at: s.created_at })) })
}
