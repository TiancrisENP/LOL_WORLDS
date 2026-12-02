export function cupImage(name: string) {
  if (name === 'Worlds') return '/cup-worlds.jpg'
  if (name === 'MSI') return '/cup-msi.png'
  if (name.startsWith('LCK')) return '/cup-lck.png'
  if (name.startsWith('LPL')) return '/cup-lpl.png'
  if (name.startsWith('LEC')) return '/cup-lec.png'
  if (name.startsWith('LCS')) return '/cup-lcs.jpg'
  return '/cup-split.jpg'
}

export function cupKindClass(name: string) {
  if (name === 'Worlds') return 'worlds'
  if (name === 'MSI') return 'msi'
  if (name.startsWith('LCK')) return 'lck'
  if (name.startsWith('LPL')) return 'lpl'
  if (name.startsWith('LEC')) return 'lec'
  if (name.startsWith('LCS')) return 'lcs'
  return 'split'
}
