import { DDRAGON_VERSION, champKeyOf } from './champs'

export function champKey(name: string) {
  return champKeyOf(name)
}

export function champIcon(name: string) {
  return `https://ddragon.leagueoflegends.com/cdn/${DDRAGON_VERSION}/img/champion/${champKey(name)}.png`
}
