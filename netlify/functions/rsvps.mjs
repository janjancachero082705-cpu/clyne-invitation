// Admin login and RSVP retrieval
// Keep NETLIFY_API_TOKEN configured in Netlify environment variables.
const ADMIN_USERNAME = 'Clyn'
const ADMIN_PASSWORD = '12345'

export default async (req) => {
  const json = (data, status = 200) => new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'no-store'
    }
  })

  if (req.method !== 'POST') {
    return json({ error: 'Method not allowed.' }, 405)
  }

  let credentials
  try {
    credentials = await req.json()
  } catch {
    return json({ error: 'Invalid login request.' }, 400)
  }

  if (
    credentials.username !== ADMIN_USERNAME ||
    credentials.password !== ADMIN_PASSWORD
  ) {
    return json({ error: 'Incorrect username or password.' }, 401)
  }

  const { NETLIFY_API_TOKEN } = process.env
  const site = process.env.SITE_ID || process.env.NETLIFY_SITE_ID

  if (!NETLIFY_API_TOKEN || !site) {
    return json({
      error: 'Netlify is not fully configured. The API token and Site ID are still required to retrieve RSVPs.'
    }, 500)
  }

  const api = (path) => fetch(`https://api.netlify.com/api/v1${path}`, {
    headers: { Authorization: `Bearer ${NETLIFY_API_TOKEN}` }
  })

  try {
    const formsResponse = await api(`/sites/${site}/forms`)

    if (!formsResponse.ok) {
      return json({
        error: 'Could not access Netlify Forms. Check the API token and Site ID.'
      }, 502)
    }

    const forms = await formsResponse.json()
    const form = forms.find((entry) => entry.name === 'rsvp')

    if (!form) return json({ items: [] })

    const submissions = []

    for (let page = 1; page <= 10; page++) {
      const response = await api(
        `/forms/${form.id}/submissions?per_page=100&page=${page}`
      )

      if (!response.ok) {
        return json({ error: 'Could not retrieve RSVP submissions from Netlify.' }, 502)
      }

      const rows = await response.json()
      submissions.push(...rows)

      if (rows.length < 100) break
    }

    return json({
      items: submissions.map((submission) => ({
        id: submission.id,
        name: submission.data?.name ?? '',
        attendance: submission.data?.attendance ?? '',
        message: submission.data?.message ?? '',
        at: submission.created_at
      }))
    })
  } catch {
    return json({ error: 'A server error occurred while loading RSVPs.' }, 500)
  }
}
