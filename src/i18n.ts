import en from '../locales/en/common.json'
import ar from '../locales/ar/common.json'

export type Lang = 'en' | 'ar'
export const dicts = { en, ar } as const
export type Dict = typeof en

export function getByPath(obj: unknown, path: string): unknown {
  return path.split('.').reduce<unknown>((acc, key) => {
    if (acc && typeof acc === 'object') return (acc as Record<string, unknown>)[key]
    return undefined
  }, obj)
}

export function useDict(lang: Lang): { t: (path: string) => string; raw: (path: string) => unknown; dict: Dict } {
  const dict = dicts[lang] as unknown as Dict
  const t = (path: string) => {
    const v = getByPath(dict, path)
    return typeof v === 'string' ? v : path
  }
  const raw = (path: string) => getByPath(dict, path)
  return { t, raw, dict }
}

export function detectLang(): Lang {
  try {
    const saved = localStorage.getItem('network-course-lang')
    if (saved === 'ar' || saved === 'en') return saved
  } catch {
    // storage unavailable, fall through
  }
  return 'ar'
}

export function saveLang(lang: Lang) {
  try {
    localStorage.setItem('network-course-lang', lang)
  } catch {
    // ignore
  }
}

export interface LessonSection {
  h: string
  b: string
}
export interface LessonContent {
  title: string
  short: string
  minutes: string
  intro: string
  sections: LessonSection[]
  example: { h: string; b: string }
  tip: string
  tryIt: string
}
export interface QuizQuestion {
  q: string
  options: string[]
  answer: number
  why: string
}
export interface OsiLayer {
  n: string
  job: string
  ex: string
}
export interface PortInfo {
  p: string
  s: string
  d: string
}
export interface DoraStep {
  who: string
  msg: string
}
export interface DnsStep {
  n: string
  d: string
}
export interface NatDevice {
  name: string
  ip: string
}
export interface VlsmDept {
  name: string
  need: number
}
export interface TopoType {
  id: string
  name: string
  desc: string
}

export function asLesson(v: unknown): LessonContent {
  return v as LessonContent
}
export function asQuiz(v: unknown): QuizQuestion[] {
  return Array.isArray(v) ? (v as QuizQuestion[]) : []
}
export function asArray<T>(v: unknown): T[] {
  return Array.isArray(v) ? (v as T[]) : []
}
