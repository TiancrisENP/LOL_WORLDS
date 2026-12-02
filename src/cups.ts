export function cupImage(name: string) {
  if (name === 'Worlds') return '/cup-msi.png'
  if (name === 'MSI') return '/cup-worlds.jpg'
  if (name.startsWith('LCK')) return '/cup-lck.png'
  if (name.startsWith('LPL')) return '/cup-lpl.png'
  if (name.startsWith('LEC')) return '/cup-lec.png'
  if (name.startsWith('LCS') || name.startsWith('CBLOL') || name.startsWith('LLA')) return '/cup-lcs.jpg'
  if (name.startsWith('PCS') || name.startsWith('VCS') || name.startsWith('LJL')) return '/cup-split.jpg'
  return '/cup-split.jpg'
}

export function cupKindClass(name: string) {
  if (name === 'Worlds') return 'worlds'
  if (name === 'MSI') return 'msi'
  if (name.startsWith('LCK')) return 'lck'
  if (name.startsWith('LPL')) return 'lpl'
  if (name.startsWith('LEC')) return 'lec'
  if (name.startsWith('LCS') || name.startsWith('CBLOL') || name.startsWith('LLA')) return 'lcs'
  if (name.startsWith('PCS') || name.startsWith('VCS') || name.startsWith('LJL')) return 'split'
  return 'split'
}
