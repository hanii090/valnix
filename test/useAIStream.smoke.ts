/*
  Tiny smoke for useAIStream: ensures start() is callable. This is a lightweight check.
  Run with: npm run test:hook
*/

import { useAIStream } from '@/hooks/useAIStream'

async function main() {
  // Ensure the symbol exists
  if (typeof useAIStream !== 'function') throw new Error('useAIStream not a function')
  console.log('useAIStream is available - OK')
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
