export const CATEGORY_OPTIONS = [
  { label: 'Web & Full-Stack', slug: 'web-full-stack', icon: 'lucide:globe' },
  { label: 'Games & Engine', slug: 'games-engine', icon: 'lucide:gamepad-2' },
  { label: 'Mobile & AI', slug: 'mobile-ai', icon: 'lucide:smartphone' },
  { label: 'Web3 & Blockchain', slug: 'web3-blockchain', icon: 'lucide:blocks' },
  { label: 'Game Jam & Hackathon', slug: 'game-jam-hackathon', icon: 'lucide:trophy' },
] as const

export const PROJECT_CATEGORIES = [
  'Web & Full-Stack',
  'Games & Engine',
  'Mobile & AI',
  'Web3 & Blockchain',
  'Game Jam & Hackathon',
] as const

export type ProjectCategory = (typeof CATEGORY_OPTIONS)[number]['label']

export const CATEGORY_ICON_MAP: Record<string, string> = Object.fromEntries(
  CATEGORY_OPTIONS.map((option) => [option.label, option.icon]),
)
