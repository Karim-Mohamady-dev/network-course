export const LESSON_IDS = [
  'topology',
  'ip',
  'dhcp',
  'dns',
  'port',
  'firewall',
  'nat',
  'subnet-intro',
  'cidr',
  'subnetting',
  'vlsm',
  'osi',
] as const

export type LessonId = (typeof LESSON_IDS)[number]

export const LESSON_ICONS: Record<LessonId, string> = {
  topology: 'ShareNetwork',
  ip: 'MapPin',
  dhcp: 'ArrowsLeftRight',
  dns: 'BookOpen',
  port: 'Door',
  firewall: 'ShieldCheck',
  nat: 'ArrowsLeftRight',
  'subnet-intro': 'GridFour',
  cidr: 'Calculator',
  subnetting: 'Star',
  vlsm: 'SplitHorizontal',
  osi: 'Stack',
}

export const PROGRESS_KEY = 'network-course-progress'

export interface Progress {
  completed: string[]
}

export function loadProgress(): Progress {
  try {
    const raw = localStorage.getItem(PROGRESS_KEY)
    if (!raw) return { completed: [] }
    const parsed = JSON.parse(raw) as Progress
    if (Array.isArray(parsed.completed)) {
      return { completed: parsed.completed.filter((id) => (LESSON_IDS as readonly string[]).includes(id)) }
    }
    return { completed: [] }
  } catch {
    return { completed: [] }
  }
}

export function saveProgress(p: Progress) {
  try {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(p))
  } catch {
    // ignore
  }
}

export function isUnlocked(id: LessonId, completed: string[]): boolean {
  const idx = LESSON_IDS.indexOf(id)
  if (idx === 0) return true
  return completed.includes(LESSON_IDS[idx - 1])
}
