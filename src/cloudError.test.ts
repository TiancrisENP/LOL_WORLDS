import { describe, expect, it } from 'vitest'
import { isCloudBlockedError } from './cloudError'

describe('cloud blocked errors', () => {
  it('treats adblock and offline transport as blocked', () => {
    expect(isCloudBlockedError({ code: 'unavailable' })).toBe(true)
    expect(isCloudBlockedError(new TypeError('Failed to fetch'))).toBe(true)
    expect(isCloudBlockedError(new Error('net::ERR_BLOCKED_BY_CLIENT'))).toBe(true)
    expect(isCloudBlockedError(new Error('Failed to get document because the client is offline.'))).toBe(true)
  })

  it('does not treat auth or rules errors as a blocker', () => {
    expect(isCloudBlockedError({ code: 'permission-denied' })).toBe(false)
    expect(isCloudBlockedError({ code: 'unauthenticated' })).toBe(false)
    expect(isCloudBlockedError({ code: 'auth/popup-closed-by-user' })).toBe(false)
  })
})
