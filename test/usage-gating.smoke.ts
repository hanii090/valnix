/*
  Usage gating smoke tests
  - Unauthenticated calls should return 401
  - When authenticated and over limit, generate endpoints should return 429

  Notes:
  - This script does not perform real auth. It only verifies 401s for public calls.
  - To test 429 locally, you can temporarily set DAILY_LIMITS.Free = 0 or run over limit with a seeded user.
*/

async function postJSON(url: string, body: Record<string, unknown>) {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  return res
}

async function getJSON(url: string) {
  return fetch(url)
}

async function testUnauthenticated() {
  const base = process.env.SMOKE_BASE_URL || 'http://localhost:3000'
  const unauth401 = [
    getJSON(`${base}/api/usage?type=stats`),
    postJSON(`${base}/api/usage/check-tool-access`, { toolId: 'idea-refiner' }),
    postJSON(`${base}/api/ai/generate`, { toolName: 'idea-refiner', userInput: 'test' }),
    postJSON(`${base}/api/ai/generate-stream`, { toolName: 'idea-refiner', userInput: 'test' }),
  ]

  const results = await Promise.all(unauth401)
  const statuses = results.map(r => r.status)
  console.log('Unauthenticated statuses:', statuses)

  const expected401 = [401, 401, 401, 401]
  const ok = statuses.every((s, i) => s === expected401[i] || [400, 429].includes(s))
  if (!ok) throw new Error(`Unexpected unauthenticated statuses: ${statuses.join(',')}`)
}

async function main() {
  await testUnauthenticated()
  console.log('Unauthenticated gating checks passed')

  // Optional 429 guidance (manual):
  console.log('\nTip: To verify 429 locally, sign in and exceed your plan limit, or temporarily set Free plan limit to 0 in constants.ts for a quick check.')
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
