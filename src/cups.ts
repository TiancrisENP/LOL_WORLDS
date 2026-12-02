export function cupImage(name: string) {
  if (name === 'Worlds') return '/cup-msi.png'
  if (name === 'MSI') return '/cup-worlds.jpg'
  if (name.startsWith('LCK')) return '/cup-lck.png'
  if (name.startsWith('LPL')) return '/cup-lpl.png'
  if (name.startsWith('LEC')) return '/cup-lec.png'
  if (name.startsWith('LCS')) return '/cup-lcs.jpg'
  if (name.startsWith('CBLOL')) return '/cup-cblol.jpg'
  if (name.startsWith('LLA')) return '/cup-lla.png'
  if (name.startsWith('PCS')) return '/cup-pcs.webp'
  if (name.startsWith('VCS')) return '/cup-vcs.jpg'
  if (name.startsWith('LJL')) return '/cup-ljl.jpg'
  return '/cup-split.jpg'
}

export function cupKindClass(name: string) {
  if (name === 'Worlds') return 'worlds'
  if (name === 'MSI') return 'msi'
  if (name.startsWith('LCK')) return 'lck'
  if (name.startsWith('LPL')) return 'lpl'
  if (name.startsWith('LEC')) return 'lec'
  if (name.startsWith('LCS')) return 'lcs'
  if (name.startsWith('CBLOL')) return 'cblol'
  if (name.startsWith('LLA')) return 'lla'
  if (name.startsWith('PCS')) return 'pcs'
  if (name.startsWith('VCS')) return 'vcs'
  if (name.startsWith('LJL')) return 'ljl'
  return 'split'
}
