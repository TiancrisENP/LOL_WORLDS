let blocked = false
const listeners = new Set<() => void>()

export function isCloudBlockedError(e: unknown) {
  const code = typeof e === 'object' && e && 'code' in e ? String((e as { code: string }).code) : ''
  if (code === 'permission-denied' || code === 'unauthenticated') return false
  if (code === 'unavailable' || code === 'deadline-exceeded' || code === 'internal') return true
  const msg = e instanceof Error ? `${e.name} ${e.message}` : String(e)
  return /ERR_BLOCKED_BY_CLIENT|Failed to fetch|NetworkError|Load failed|client is offline|The request was blocked|QUIC_PROTOCOL_ERROR/i.test(
    msg,
  )
}

export function isCloudBlocked() {
  return blocked
}

export function noteCloudFailure(e: unknown) {
  if (!isCloudBlockedError(e) || blocked) return
  blocked = true
  for (const listener of listeners) listener()
}

export function subscribeCloudBlocked(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}
