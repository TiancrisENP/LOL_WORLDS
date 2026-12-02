import { useCallback, useEffect, useState, useSyncExternalStore } from 'react'
import { getCachedTeamLogo, prefetchTeamLogos, subscribeTeamLogo } from './wiki'

export function useTeamLogo(name: string, short: string, year?: number) {
  const subscribe = useCallback((onStoreChange: () => void) => subscribeTeamLogo(name, year, onStoreChange), [name, year])
  const getSnapshot = useCallback(() => getCachedTeamLogo(name, year), [name, year])
  const src = useSyncExternalStore(subscribe, getSnapshot, getSnapshot)
  const [broken, setBroken] = useState(false)

  useEffect(() => {
    setBroken(false)
    void prefetchTeamLogos([{ name, short, year }])
  }, [name, short, year])

  return {
    src: broken ? null : src,
    onError: () => setBroken(true),
  }
}
