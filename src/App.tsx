import { useEffect, useMemo, useState, type ElementType } from 'react'
import {
  ArrowsLeftRight,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Calculator,
  Check,
  Door,
  Globe,
  GraduationCap,
  GridFour,
  Lock,
  MapPin,
  Play,
  ShareNetwork,
  ShieldCheck,
  SplitHorizontal,
  Stack,
  Star,
  Target,
  Trophy,
} from '@phosphor-icons/react'
import { asArray, asLesson, asQuiz, detectLang, saveLang, useDict, type DnsStep, type DoraStep, type Lang, type NatDevice, type OsiLayer, type PortInfo, type TopoType, type VlsmDept } from './i18n.ts'
import { LESSON_IDS, isUnlocked, loadProgress, saveProgress, type LessonId } from './lessons.ts'
import { Quiz, StepSolver, SubnetCalculator } from './tools.tsx'
import { CidrSlider, DnsWidget, DoraWidget, FirewallWidget, IpAnatomy, NatWidget, OsiWidget, PortsWidget, SplitSlider, TopologyWidget, VlsmWidget } from './widgets.tsx'

const ICONS: Record<string, ElementType> = {
  ShareNetwork,
  MapPin,
  ArrowsLeftRight,
  BookOpen,
  Door,
  ShieldCheck,
  GridFour,
  Calculator,
  Star,
  SplitHorizontal,
  Stack,
}

const LESSON_ICONS: Record<LessonId, string> = {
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

type View = { kind: 'home' } | { kind: 'lesson'; id: LessonId }

export default function App() {
  const [lang, setLang] = useState<Lang>(detectLang())
  const { t, raw } = useDict(lang)
  const [view, setView] = useState<View>({ kind: 'home' })
  const [progress, setProgress] = useState(loadProgress())

  useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'
    saveLang(lang)
  }, [lang])

  const completed = progress.completed
  const pct = Math.round((completed.length / LESSON_IDS.length) * 100)
  const nextLesson = LESSON_IDS.find((id) => !completed.includes(id))

  const completeLesson = (id: LessonId) => {
    setProgress((p) => {
      if (p.completed.includes(id)) return p
      const next = { completed: [...p.completed, id] }
      saveProgress(next)
      return next
    })
  }
  const resetProgress = () => {
    const next = { completed: [] }
    saveProgress(next)
    setProgress(next)
    setView({ kind: 'home' })
  }

  const switchLang = (l: Lang) => setLang(l)
  const openLesson = (id: LessonId) => {
    if (isUnlocked(id, completed)) {
      setView({ kind: 'lesson', id })
      window.scrollTo({ top: 0 })
    }
  }

  const lessonData = useMemo(() => {
    const out: Record<string, ReturnType<typeof asLesson>> = {}
    for (const id of LESSON_IDS) out[id] = asLesson(raw(`lessons.${id}`))
    return out
  }, [raw])

  const quizData = useMemo(() => {
    const out: Record<string, ReturnType<typeof asQuiz>> = {}
    for (const id of LESSON_IDS) out[id] = asQuiz(raw(`quiz.${id}`))
    return out
  }, [raw])

  const quizTotal = useMemo(() => Object.values(quizData).reduce((a, q) => a + q.length, 0), [quizData])

  return (
    <div className="min-h-screen bg-[#0d0505] text-[#fff7e8]">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-[#3d1a1a] bg-[#0d0505]/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
          <button
            onClick={() => setView({ kind: 'home' })}
            className="flex items-center gap-2.5"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-400 font-black text-[#1a0505]">
              <GraduationCap size={22} weight="bold" />
            </span>
            <span className="text-start leading-tight">
              <span className="block font-black tracking-wide text-[#fff7e8]">NETWORK SERIES</span>
              <span className="block text-xs font-bold text-amber-300">{t('app.tagline')}</span>
            </span>
          </button>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setView({ kind: 'home' })}
              className="hidden rounded-full border border-[#3d1a1a] px-4 py-2 text-sm font-black text-[#fff7e8] transition hover:border-amber-400 sm:block"
            >
              {t('app.lessons')}
            </button>
            <div className="flex items-center gap-1 rounded-full border border-[#3d1a1a] p-1">
              <Globe size={16} className="ms-2 text-[#c9a9a9]" />
              <button
                onClick={() => switchLang('ar')}
                className={`rounded-full px-3 py-1 text-sm font-black transition ${lang === 'ar' ? 'bg-amber-400 text-[#1a0505]' : 'text-[#fff7e8]'}`}
              >
                عربي
              </button>
              <button
                onClick={() => switchLang('en')}
                className={`rounded-full px-3 py-1 text-sm font-black transition ${lang === 'en' ? 'bg-amber-400 text-[#1a0505]' : 'text-[#fff7e8]'}`}
              >
                EN
              </button>
            </div>
          </div>
        </div>
        {/* Red progress bar */}
        <div className="h-1.5 w-full bg-[#1c0a0a]">
          <div className="bar-fill h-full bg-red-500 transition-all duration-700" style={{ width: `${pct}%` }} />
        </div>
      </header>

      {view.kind === 'home' ? (
        <main className="mx-auto max-w-6xl px-4 pb-16">
          {/* Hero */}
          <section className="fade-up py-10 text-center sm:py-14">
            <span className="inline-flex items-center gap-2 rounded-full border border-amber-400/50 bg-amber-400/10 px-4 py-1.5 text-sm font-black text-amber-300">
              <Target size={16} weight="bold" /> {t('hero.badge')}
            </span>
            <h1 className="mx-auto mt-5 max-w-3xl text-5xl font-black leading-[1.1] sm:text-7xl">
              <span className="text-[#fff7e8]">{t('hero.titleA')}</span>{' '}
              <span className="text-amber-400">{t('hero.titleB')}</span>
            </h1>
            <p className="mx-auto mt-4 max-w-2xl text-lg font-bold leading-relaxed text-[#c9a9a9]">{t('hero.subtitle')}</p>
            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <button
                onClick={() => nextLesson && openLesson(nextLesson)}
                className="flex items-center gap-2 rounded-full bg-red-500 px-8 py-3.5 text-lg font-black text-white shadow-lg shadow-red-500/30 transition hover:bg-red-400"
              >
                <Play size={20} weight="fill" />
                {completed.length === 0 ? t('app.startCourse') : t('app.continueCourse')}
              </button>
              {completed.length > 0 && (
                <button
                  onClick={resetProgress}
                  className="rounded-full border border-[#3d1a1a] px-6 py-3.5 font-black text-[#fff7e8] transition hover:border-red-400"
                >
                  {t('app.resetProgress')}
                </button>
              )}
            </div>
            {/* Stats */}
            <div className="mx-auto mt-10 grid max-w-3xl grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                { n: String(LESSON_IDS.length), l: t('hero.stat1') },
                { n: String(quizTotal), l: t('hero.stat2') },
                { n: '13', l: t('hero.stat3') },
                { n: '0%', l: t('hero.stat4') },
              ].map((s) => (
                <div key={s.l} className="rounded-2xl border border-[#3d1a1a] bg-[#1c0a0a] px-3 py-4">
                  <div className="font-mono text-3xl font-black text-amber-400">{s.n}</div>
                  <div className="mt-1 text-xs font-bold text-[#c9a9a9]">{s.l}</div>
                </div>
              ))}
            </div>

            <figure className="mx-auto mt-10 max-w-4xl overflow-hidden rounded-3xl border border-[#3d1a1a] bg-[#1c0a0a] text-start">
              <img
                src="/photos/hero.jpg"
                alt={t('hero.photoAlt')}
                className="h-56 w-full object-cover sm:h-80"
                loading="lazy"
              />
              <figcaption className="px-4 py-3 text-sm font-bold leading-relaxed text-[#c9a9a9]">
                {t('hero.photoCap')}
              </figcaption>
            </figure>
          </section>

          {/* Progress */}
          <section className="fade-up rounded-3xl border border-[#3d1a1a] bg-[#1c0a0a] p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-black">{t('app.yourProgress')}</h2>
              <span className="font-mono text-xl font-black text-amber-400">
                {completed.length}/{LESSON_IDS.length} · {pct}%
              </span>
            </div>
            <div className="mt-3 h-3 overflow-hidden rounded-full bg-[#0d0505]">
              <div className="bar-fill h-full rounded-full bg-amber-400 transition-all duration-700" style={{ width: `${pct}%` }} />
            </div>
            <p className="mt-2 text-sm font-bold text-[#c9a9a9]">
              {completed.length} {t('app.lessonsDone')}
            </p>
          </section>

          {/* How it works */}
          <section className="mt-10">
            <h2 className="text-2xl font-black">{t('how.title')}</h2>
            <div className="mt-4 grid gap-4 md:grid-cols-3">
              {[
                { h: t('how.s1h'), b: t('how.s1b'), icon: BookOpen },
                { h: t('how.s2h'), b: t('how.s2b'), icon: Calculator },
                { h: t('how.s3h'), b: t('how.s3b'), icon: Trophy },
              ].map((c) => (
                <div key={c.h} className="rounded-3xl border border-[#3d1a1a] bg-[#1c0a0a] p-5">
                  <c.icon size={28} weight="bold" className="text-amber-400" />
                  <h3 className="mt-3 font-black">{c.h}</h3>
                  <p className="mt-1 text-sm font-bold leading-relaxed text-[#c9a9a9]">{c.b}</p>
                </div>
              ))}
            </div>
            <p className="mt-3 text-sm font-bold text-[#c9a9a9]">{t('how.note')}</p>
          </section>

          {/* Lesson list */}
          <section className="mt-10">
            <h2 className="text-2xl font-black">{t('app.lessons')}</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {LESSON_IDS.map((id, i) => {
                const L = lessonData[id]
                const done = completed.includes(id)
                const unlocked = isUnlocked(id, completed)
                const Icon = ICONS[LESSON_ICONS[id]] ?? BookOpen
                const tag = String(raw(`lessonsMeta.${id}.tag`) ?? '')
                return (
                  <button
                    key={id}
                    onClick={() => openLesson(id)}
                    disabled={!unlocked}
                    className={`group flex items-start gap-4 rounded-3xl border p-5 text-start transition ${
                      done
                        ? 'border-teal-400/50 bg-teal-400/5'
                        : unlocked
                          ? 'border-[#3d1a1a] bg-[#1c0a0a] hover:border-amber-400'
                          : 'cursor-not-allowed border-[#3d1a1a] bg-[#140808] opacity-60'
                    }`}
                  >
                    <span
                      className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${
                        done ? 'bg-teal-400 text-[#0d0505]' : id === 'subnetting' ? 'bg-red-500 text-white' : 'bg-amber-400 text-[#1a0505]'
                      }`}
                    >
                      {done ? <Check size={24} weight="bold" /> : <Icon size={24} weight="bold" />}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex flex-wrap items-center gap-2 text-xs font-black text-[#c9a9a9]">
                        <span>
                          {t('app.lessonOf')} {i + 1}
                        </span>
                        <span className="rounded-full bg-[#0d0505] px-2 py-0.5 text-amber-300">{tag}</span>
                        <span>· {L.minutes} {t('app.min')}</span>
                      </span>
                      <span className="mt-1 block font-black leading-snug text-[#fff7e8]">{L.title}</span>
                      <span className="mt-0.5 block text-sm font-bold text-[#c9a9a9]">{L.short}</span>
                      {!unlocked && (
                        <span className="mt-2 flex items-center gap-1.5 text-xs font-black text-red-300">
                          <Lock size={14} weight="bold" /> {t('app.locked')}
                        </span>
                      )}
                      {done && (
                        <span className="mt-2 flex items-center gap-1.5 text-xs font-black text-teal-300">
                          <Check size={14} weight="bold" /> {t('app.completed')}
                        </span>
                      )}
                    </span>
                    {unlocked && !done && <ArrowRight size={20} className="mt-1 shrink-0 text-[#c9a9a9] transition group-hover:text-amber-400 rtl:rotate-180" />}
                  </button>
                )
              })}
            </div>
          </section>

          <footer className="mt-14 border-t border-[#3d1a1a] pt-6 text-center">
            <p className="mx-auto max-w-2xl text-sm font-bold leading-relaxed text-[#c9a9a9]">{t('footer.note')}</p>
            <p className="mt-2 text-xs font-bold text-[#c9a9a9]">{t('footer.rights')}</p>
          </footer>
        </main>
      ) : (
        <LessonView
          id={view.id}
          t={t}
          raw={raw}
          lesson={lessonData[view.id]}
          quiz={quizData[view.id]}
          completed={completed.includes(view.id)}
          onComplete={() => completeLesson(view.id)}
          onHome={() => {
            setView({ kind: 'home' })
            window.scrollTo({ top: 0 })
          }}
          onOpen={(id) => {
            setView({ kind: 'lesson', id })
            window.scrollTo({ top: 0 })
          }}
        />
      )}
    </div>
  )
}

function LessonView({
  id,
  t,
  raw,
  lesson,
  quiz,
  completed,
  onComplete,
  onHome,
  onOpen,
}: {
  id: LessonId
  t: (p: string) => string
  raw: (p: string) => unknown
  lesson: ReturnType<typeof asLesson>
  quiz: ReturnType<typeof asQuiz>
  completed: boolean
  onComplete: () => void
  onHome: () => void
  onOpen: (id: LessonId) => void
}) {
  const idx = LESSON_IDS.indexOf(id)
  const prev = idx > 0 ? LESSON_IDS[idx - 1] : null
  const next = idx < LESSON_IDS.length - 1 ? LESSON_IDS[idx + 1] : null
  const Icon = ICONS[LESSON_ICONS[id]] ?? BookOpen

  const widget = (() => {
    switch (id) {
      case 'topology':
        return <TopologyWidget types={asArray<TopoType>(raw('topoTypes'))} t={t} />
      case 'ip':
        return <IpAnatomy t={t} />
      case 'dhcp':
        return <DoraWidget steps={asArray<DoraStep>(raw('dora'))} t={t} />
      case 'dns':
        return <DnsWidget steps={asArray<DnsStep>(raw('dnsSteps'))} t={t} />
      case 'port':
        return <PortsWidget ports={asArray<PortInfo>(raw('ports'))} t={t} />
      case 'firewall':
        return <FirewallWidget t={t} />
      case 'nat':
        return <NatWidget devices={asArray<NatDevice>(raw('natDevices'))} t={t} />
      case 'subnet-intro':
        return <SplitSlider t={t} />
      case 'cidr':
        return <CidrSlider t={t} />
      case 'subnetting':
        return (
          <div className="space-y-5">
            <SubnetCalculator t={t} />
            <StepSolver t={t} />
          </div>
        )
      case 'vlsm':
        return <VlsmWidget depts={asArray<VlsmDept>(raw('vlsmDepts'))} t={t} />
      case 'osi':
        return <OsiWidget layers={asArray<OsiLayer>(raw('osiLayers'))} t={t} />
      default:
        return null
    }
  })()

  return (
    <main className="mx-auto max-w-4xl px-4 pb-16">
      <div className="fade-up pt-6">
        <button onClick={onHome} className="flex items-center gap-2 rounded-full border border-[#3d1a1a] px-4 py-2 text-sm font-black text-[#fff7e8] transition hover:border-amber-400">
          <ArrowLeft size={16} className="rtl:rotate-180" /> {t('app.back')}
        </button>
        <div className="mt-6 flex items-start gap-4">
          <span className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl ${id === 'subnetting' ? 'bg-red-500 text-white' : 'bg-amber-400 text-[#1a0505]'}`}>
            <Icon size={28} weight="bold" />
          </span>
          <div>
            <div className="text-sm font-black text-amber-300">
              {t('app.lessonOf')} {idx + 1} / {LESSON_IDS.length} · {lesson.minutes} {t('app.min')}
            </div>
            <h1 className="mt-1 text-3xl font-black leading-tight sm:text-4xl">{lesson.title}</h1>
            <p className="mt-1 font-bold text-[#c9a9a9]">{lesson.short}</p>
          </div>
        </div>

        <p className="mt-6 rounded-3xl border border-[#3d1a1a] bg-[#1c0a0a] p-5 text-lg font-bold leading-relaxed">{lesson.intro}</p>

        <div className="mt-8 space-y-6">
          {lesson.sections.map((s, i) => (
            <section key={i}>
              <h2 className="flex items-center gap-3 text-2xl font-black">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-red-500 font-mono text-lg text-white">{i + 1}</span>
                {s.h}
              </h2>
              <p className="mt-3 ps-12 text-base font-bold leading-loose text-[#e8d5d5]">{s.b}</p>
            </section>
          ))}
        </div>

        <div className="mt-8 rounded-3xl border border-amber-400/50 bg-amber-400/10 p-5">
          <h3 className="font-black text-amber-300">{lesson.example.h}</h3>
          <p className="mt-2 font-bold leading-relaxed text-[#fff7e8]">{lesson.example.b}</p>
        </div>

        <div className="mt-4 flex items-start gap-3 rounded-3xl border border-teal-400/40 bg-teal-400/10 p-5">
          <span className="text-2xl">💡</span>
          <p className="font-bold leading-relaxed text-teal-100">{lesson.tip}</p>
        </div>

        <div className="mt-8">
          <h2 className="mb-3 text-xl font-black text-amber-300">🛠 {t('tools.title')}</h2>
          {widget}
        </div>

        <div className="mt-8">
          <Quiz questions={quiz} t={t} onPass={onComplete} />
        </div>

        <div className="mt-8 flex flex-col items-center gap-4">
          <button
            onClick={onComplete}
            className={`flex items-center gap-2 rounded-full px-8 py-3.5 font-black transition ${
              completed ? 'bg-teal-400 text-[#0d0505]' : 'bg-amber-400 text-[#1a0505] hover:bg-[#ffd34d]'
            }`}
          >
            <Check size={20} weight="bold" /> {completed ? t('app.completed') : t('app.markComplete')}
          </button>
          <div className="flex w-full flex-col gap-3 sm:flex-row">
            {prev ? (
              <button
                onClick={() => onOpen(prev)}
                className="flex flex-1 items-center justify-center gap-2 rounded-2xl border border-[#3d1a1a] px-5 py-3 font-black text-[#fff7e8] transition hover:border-amber-400"
              >
                <ArrowLeft size={18} className="rtl:rotate-180" /> {t('app.prevLesson')}
              </button>
            ) : (
              <span className="flex-1" />
            )}
            {next ? (
              <button
                onClick={() => onOpen(next)}
                disabled={!completed}
                className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-red-500 px-5 py-3 font-black text-white transition hover:bg-red-400 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {t('app.nextLesson')} <ArrowRight size={18} className="rtl:rotate-180" />
              </button>
            ) : (
              <button
                onClick={onHome}
                className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-red-500 px-5 py-3 font-black text-white transition hover:bg-red-400"
              >
                <Trophy size={18} weight="bold" /> {t('app.home')}
              </button>
            )}
          </div>
          {next && !completed && <p className="text-sm font-bold text-[#c9a9a9]">{t('app.locked')}</p>}
        </div>
      </div>
    </main>
  )
}
