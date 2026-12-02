import { useCallback, useEffect, useState, useSyncExternalStore } from 'react'
import { getCachedPlayerImage, prefetchPlayerPortraits, subscribePlayerImage } from './wiki'

export function usePlayerImage(name: string, year?: number, teamShort?: string) {
  const subscribe = useCallback((onStoreChange: () => void) => subscribePlayerImage(name, year, onStoreChange), [name, year])
  const getSnapshot = useCallback(() => getCachedPlayerImage(name, year), [name, year])
  const src = useSyncExternalStore(subscribe, getSnapshot, getSnapshot)
  const [broken, setBroken] = useState(false)

  useEffect(() => {
    setBroken(false)
    void prefetchPlayerPortraits([{ name, year, teamShort }])
  }, [name, year, teamShort])

  return {
    src: broken ? null : src,
    onError: () => setBroken(true),
  }
}
