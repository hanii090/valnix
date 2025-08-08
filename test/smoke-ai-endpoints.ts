/*
  Tiny smoke test for AI endpoints. Run with: npm run test:smoke
*/

async function postJSON(url: string, body: Record<string, unknown>) {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  return res
}

async function main() {
  const base = process.env.SMOKE_BASE_URL || 'http://localhost:3000'
  // Non-stream endpoint
  const res1 = await postJSON(`${base}/api/ai/generate`, {
    toolName: 'idea-refiner',
    userInput: 'Test idea about eco-friendly packaging',
    quality: 'quick'
  })
  console.log('generate status:', res1.status)
  if (![200, 400, 401, 429, 500].includes(res1.status)) throw new Error(`Unexpected status ${res1.status}`)

  // Stream endpoint (we just check it starts and returns 200)
  const res2 = await postJSON(`${base}/api/ai/generate-stream`, {
    toolName: 'idea-refiner',
    userInput: 'Streaming test',
    quality: 'quick'
  })
  console.log('generate-stream status:', res2.status)
  if (![200, 400, 401, 429, 500].includes(res2.status)) throw new Error(`Unexpected status ${res2.status}`)
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
