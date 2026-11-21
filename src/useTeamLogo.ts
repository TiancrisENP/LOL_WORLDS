import { useEffect, useState } from 'react'
import { getCachedTeamLogo, prefetchTeamLogos, subscribeTeamLogos } from './wiki'

export function useTeamLogo(name: string, short: string, year?: number) {
  const [src, setSrc] = useState<string | null>(() => getCachedTeamLogo(name, year))
  const [broken, setBroken] = useState(false)

  useEffect(() => {
    setBroken(false)
    setSrc(getCachedTeamLogo(name, year))
    const unsub = subscribeTeamLogos(() => {
      setSrc(getCachedTeamLogo(name, year))
    })
    void prefetchTeamLogos([{ name, short, year }])
    return unsub
  }, [name, short, year])

  return {
    src: broken ? null : src,
    onError: () => setBroken(true),
  }
}
