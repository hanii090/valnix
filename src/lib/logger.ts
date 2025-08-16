// Lightweight logger (expandable)
const level = process.env.NODE_ENV === 'production' ? 'info' : 'debug'

function log(kind: 'debug'|'info'|'warn'|'error', ...args: unknown[]) {
  if (kind === 'debug' && level !== 'debug') return
  // eslint-disable-next-line no-console
  console[kind === 'debug' ? 'log' : kind](...['[VALNIX]', kind.toUpperCase()+':', ...args])
}

export const logger = {
  debug: (...a: unknown[]) => log('debug', ...a),
  info: (...a: unknown[]) => log('info', ...a),
  warn: (...a: unknown[]) => log('warn', ...a),
  error: (...a: unknown[]) => log('error', ...a)
}
