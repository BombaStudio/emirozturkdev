const baseUrl = (process.env.BASE_URL || 'http://127.0.0.1:3000').replace(/\/$/, '')

async function fetchPage(route) {
  const res = await fetch(`${baseUrl}${route}`, { redirect: 'manual' })
  const text = await res.text()
  return { status: res.status, text, headers: res.headers }
}

function assert(cond, msg) {
  if (!cond) throw new Error(`FAIL: ${msg}`)
  console.log(`PASS: ${msg}`)
}

async function run() {
  // 1. Removed routes must return 404
  for (const deadRoute of ['/resume', '/keystatic']) {
    const res = await fetchPage(deadRoute)
    assert(res.status === 404, `${deadRoute} returns 404 (got ${res.status})`)
  }

  // 2. Core routes must return 200 OK
  const home = await fetchPage('/')
  assert(home.status === 200, '/ returns 200')
  assert(home.text.includes('lang="en"'), '/ uses lang="en"')
  assert(home.text.includes('Emir Öztürk'), '/ includes Emir Öztürk')
  assert(home.text.includes('EA|Network'), '/ includes EA|Network')
  assert(home.text.includes('Fizy Game'), '/ includes Fizy Game')
  assert(home.text.includes('EDUJI'), '/ includes EDUJI')
  assert(home.text.includes('Nov 2025 – Jul 2026'), '/ includes EDUJI completed date range')
  assert(home.text.includes('10.3390/applnano7040037'), '/ includes Applied Nano DOI')
  assert(home.text.includes('application/ld+json'), '/ includes JSON-LD structured data')
  assert(home.text.includes('rel="canonical"'), '/ includes canonical link')
  assert(!home.text.includes('Midnight Overdrive'), '/ does not contain Midnight Overdrive')
  assert(!home.text.toLowerCase().includes('keystatic'), '/ does not contain keystatic')
  assert(!/class="[^"]*\bdark:[^"]*"/.test(home.text), '/ has no dark: Tailwind classes')

  const projects = await fetchPage('/projects')
  assert(projects.status === 200, '/projects returns 200')
  assert(projects.text.includes('Overdrive'), '/projects lists Overdrive')
  assert(projects.text.includes('Christmas Robbers'), '/projects lists Christmas Robbers')
  assert(projects.text.includes('HEXHAVEN'), '/projects lists HEXHAVEN')
  assert(projects.text.includes('Games &amp; Engine'), '/projects uses English category label')
  assert(projects.text.indexOf('Overdrive') < projects.text.indexOf('Ethuzzle'), 'Overdrive appears before Ethuzzle')

  const overdrive = await fetchPage('/projects/overdrive')
  assert(overdrive.status === 200, '/projects/overdrive returns 200')
  assert(overdrive.text.includes('playgama.ai/play/owlrw2lhdywzkc'), '/projects/overdrive links to Playgama')

  const ethuzzle = await fetchPage('/projects/ethuzzle')
  assert(ethuzzle.status === 200, '/projects/ethuzzle returns 200')
  assert(ethuzzle.text.includes('/ethuzzle.png'), '/projects/ethuzzle includes cover image')

  const academic = await fetchPage('/academic/applied-nano-md-simulations')
  assert(academic.status === 200, '/academic/applied-nano-md-simulations returns 200')
  assert(academic.text.includes('ScholarlyArticle'), '/academic page includes ScholarlyArticle JSON-LD')
  assert(academic.text.includes('TÜBİTAK TRUBA'), '/academic page includes TÜBİTAK TRUBA')

  const contact = await fetchPage('/contact')
  assert(contact.status === 200, '/contact returns 200')
  assert(contact.text.includes('emirozturk788@gmail.com'), '/contact includes email')

  const sitemap = await fetchPage('/sitemap.xml')
  assert(sitemap.status === 200, '/sitemap.xml returns 200')
  assert(sitemap.text.includes('/projects/overdrive'), '/sitemap.xml includes project URLs')
  assert(sitemap.text.includes('/academic/applied-nano-md-simulations'), '/sitemap.xml includes academic URL')

  const robots = await fetchPage('/robots.txt')
  assert(robots.status === 200, '/robots.txt returns 200')
  assert(robots.text.includes('Disallow: /_studio'), '/robots.txt disallows /_studio')

  const favicon = await fetchPage('/favicon.svg')
  assert(favicon.status === 200, '/favicon.svg returns 200')

  console.log('\nAll E2E checks passed!')
}

run().catch((err) => {
  console.error(err.message)
  process.exit(1)
})
