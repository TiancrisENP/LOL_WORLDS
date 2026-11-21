import { useEffect, useState } from 'react'
import {
  getCachedPlayerImage,
  prefetchPlayerPortraits,
  subscribePlayerImages,
} from './wiki'

export function usePlayerImage(name: string, year?: number, teamShort?: string) {
  const [src, setSrc] = useState<string | null>(() => getCachedPlayerImage(name, year))
  const [broken, setBroken] = useState(false)

  useEffect(() => {
    setBroken(false)
    setSrc(getCachedPlayerImage(name, year))
    const unsub = subscribePlayerImages(() => {
      setSrc(getCachedPlayerImage(name, year))
    })
    void prefetchPlayerPortraits([{ name, year, teamShort }])
    return unsub
  }, [name, year, teamShort])

  return {
    src: broken ? null : src,
    onError: () => setBroken(true),
  }
}
