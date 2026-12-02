import { vi } from 'vitest'
import { emptyCareer } from '../career'
import type { CareerStats, RunRecord } from '../types'

type StubUser = {
  uid: string
  isAnonymous: boolean
  displayName: string
  email: string
  photoURL: string | null
  providerData: { providerId: string }[]
}

const signedIn: StubUser = {
  uid: 'uid-a',
  isAnonymous: false,
  displayName: 'Tester',
  email: 'tester@example.com',
  photoURL: null,
  providerData: [{ providerId: 'password' }],
}

export const authStub = {
  configured: true,
  ready: true,
  user: signedIn as StubUser | null,
  career: emptyCareer() as CareerStats,
  runs: [] as RunRecord[],
  error: null as string | null,
  cloudBlocked: false,
  signInGuest: vi.fn(async () => {}),
  signInGoogle: vi.fn(async () => {}),
  signInEmail: vi.fn(async () => {}),
  registerEmail: vi.fn(async () => {}),
  resetPassword: vi.fn(async () => true),
  signOutUser: vi.fn(async () => {}),
  recordRun: vi.fn(async () => {}),
  refresh: vi.fn(async () => {}),
}

export function resetAuthStub() {
  authStub.configured = true
  authStub.ready = true
  authStub.user = { ...signedIn }
  authStub.career = emptyCareer()
  authStub.runs = []
  authStub.error = null
  authStub.cloudBlocked = false
}
