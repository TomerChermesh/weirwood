export interface NavItem {
  to: string
  label: string
}

export const NAV_ITEMS: NavItem[] = [
  { to: '/timeline', label: 'Timeline' },
  { to: '/map', label: 'Map' },
  { to: '/houses', label: 'Houses' },
  { to: '/characters', label: 'Characters' },
  { to: '/dragons', label: 'Dragons' },
  { to: '/swords', label: 'Swords' },
  { to: '/about', label: 'About' },
]
