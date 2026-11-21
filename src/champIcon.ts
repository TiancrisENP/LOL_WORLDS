const DDRAGON = 'https://ddragon.leagueoflegends.com/cdn/14.19.1/img/champion'

const KEY: Record<string, string> = {
  "Kha'Zix": 'Khazix',
  "Kai'Sa": "Kaisa",
  "Kog'Maw": 'KogMaw',
  "Cho'Gath": 'Chogath',
  "Rek'Sai": 'RekSai',
  'Wukong': 'MonkeyKing',
  'LeBlanc': 'Leblanc',
  'Nunu': 'Nunu',
  'Renata': 'Renata',
  'Renata Glasc': 'Renata',
  'Tahm Kench': 'TahmKench',
  'Twisted Fate': 'TwistedFate',
  'Miss Fortune': 'MissFortune',
  'Master Yi': 'MasterYi',
  'Xin Zhao': 'XinZhao',
  'Aurelion Sol': 'AurelionSol',
  'Jarvan IV': 'JarvanIV',
  'Lee Sin': 'LeeSin',
  'Dr. Mundo': 'DrMundo',
  'Ksante': 'KSante',
  "K'Sante": 'KSante',
}

export function champKey(name: string) {
  return KEY[name] ?? name.replace(/['.\s]/g, '')
}

export function champIcon(name: string) {
  return `${DDRAGON}/${champKey(name)}.png`
}
