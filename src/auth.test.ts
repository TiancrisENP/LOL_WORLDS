import { describe, expect, it } from 'vitest'
import { hasPermanentAccount, isExistingAccountAuthError, shouldOfferSignedOutActions } from './auth'

describe('auth session', () => {
  it('does not treat a loading session as signed out', () => {
    expect(shouldOfferSignedOutActions(false, null)).toBe(false)
    expect(shouldOfferSignedOutActions(true, null)).toBe(true)
    expect(shouldOfferSignedOutActions(true, { uid: 'g', isAnonymous: false })).toBe(false)
  })

  it('never replaces a Google account with guest', () => {
    expect(hasPermanentAccount(null)).toBe(false)
    expect(hasPermanentAccount({ isAnonymous: true })).toBe(false)
    expect(hasPermanentAccount({ isAnonymous: false })).toBe(true)
  })

  it('detects an existing Google or email account', () => {
    expect(isExistingAccountAuthError({ code: 'auth/credential-already-in-use' })).toBe(true)
    expect(isExistingAccountAuthError({ code: 'auth/email-already-in-use' })).toBe(true)
    expect(isExistingAccountAuthError({ code: 'auth/popup-closed-by-user' })).toBe(false)
  })
})
