import '@testing-library/jest-dom/vitest'
import { vi } from 'vitest'

vi.mock('../wiki', () => ({
  prefetchPlayerImages: vi.fn(async () => {}),
  prefetchPlayerPortraits: vi.fn(async () => {}),
  prefetchTeamLogos: vi.fn(async () => {}),
  getCachedPlayerImage: () => null,
  getCachedTeamLogo: () => null,
  subscribePlayerImages: () => () => {},
  subscribeTeamLogos: () => () => {},
}))
