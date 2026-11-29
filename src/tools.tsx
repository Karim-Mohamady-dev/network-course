import { useMemo, useState } from 'react'
import { Calculator, Check, Lightbulb, X } from '@phosphor-icons/react'
import { calculateSubnet, solveSteps } from './subnet.ts'
import type { QuizQuestion } from './i18n.ts'

type T = (path: string) => string

function Card({ label, value, tone, sub }: { label: string; value: string; tone: 'gold' | 'red' | 'teal' | 'plain'; sub?: string }) {
  const toneCls =
    tone === 'gold'
      ? 'border-amber-400/60 bg-amber-400/10 text-amber-300'
      : tone === 'red'
        ? 'border-red-500/60 bg-red-500/10 text-red-300'
        : tone === 'teal'
          ? 'border-teal-400/60 bg-teal-400/10 text-teal-300'
          : 'border-[#3d1a1a] bg-[#221010] text-[#fff7e8]'
  return (
    <div className={`rounded-2xl border p-4 ${toneCls}`}>
      <div className="text-xs font-bold uppercase tracking-wide opacity-80">{label}</div>
      <div className="mt-1 font-mono text-xl font-extrabold break-all sm:text-2xl" dir="ltr">
        {value}
      </div>
      {sub && <div className="mt-1 text-xs opacity-80">{sub}</div>}
    </div>
  )
}

export function SubnetCalculator({ t }: { t: T }) {
  const [ip, setIp] = useState('192.168.1.130')
  const [cidr, setCidr] = useState(26)
  const res = useMemo(() => calculateSubnet(ip, cidr), [ip, cidr])
  const [error, setError] = useState(false)
  const run = () => setError(!calculateSubnet(ip, cidr))

  return (
    <div className="rounded-3xl border border-[#3d1a1a] bg-[#1c0a0a] p-5 sm:p-6">
      <div className="flex items-center gap-3">
        <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-400 text-[#1a0505]">
          <Calculator size={24} weight="bold" />
        </span>
        <div>
          <h3 className="text-lg font-black text-[#fff7e8]">{t('tools.calcTitle')}</h3>
          <p className="text-sm text-[#c9a9a9]">{t('tools.calcHint')}</p>
        </div>
      </div>

      <div className="mt-5 grid gap-4 sm:grid-cols-[1fr_220px]">
        <label className="block">
          <span className="text-sm font-bold text-[#ffd34d]">{t('tools.ipLabel')}</span>
          <input
            value={ip}
            onChange={(e) => setIp(e.target.value)}
            dir="ltr"
            inputMode="decimal"
            className="mt-1 w-full rounded-xl border border-[#3d1a1a] bg-[#0d0505] px-4 py-3 font-mono text-lg font-bold text-[#fff7e8] outline-none focus:border-amber-400"
            placeholder="192.168.1.130"
          />
        </label>
        <label className="block">
          <span className="text-sm font-bold text-[#ffd34d]">
            {t('tools.cidrLabel')} <span className="font-mono text-xl text-amber-400">/{cidr}</span>
          </span>
          <input
            type="range"
            min={0}
            max={32}
            value={cidr}
            onChange={(e) => setCidr(Number(e.target.value))}
            className="mt-3 w-full"
          />
          <span className="text-xs text-[#c9a9a9]">/0 — /32</span>
        </label>
      </div>
      <button
        onClick={run}
        className="mt-4 rounded-full bg-amber-400 px-6 py-2.5 font-black text-[#1a0505] transition hover:bg-[#ffd34d]"
      >
        {t('tools.calculate')}
      </button>
      {error && <p className="mt-3 rounded-xl bg-red-500/10 px-4 py-2 text-sm font-bold text-red-300">{t('tools.invalid')}</p>}

      {res && (
        <div className="fade-up mt-6">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <Card label={t('tools.networkId')} value={res.network} tone="gold" sub={t('tools.networkName')} />
            <Card label={t('tools.broadcast')} value={res.broadcast} tone="red" sub={t('tools.broadcastNote')} />
            <Card
              label={t('tools.usableRange')}
              value={res.firstUsable && res.lastUsable ? `${res.firstUsable} → ${res.lastUsable}` : '—'}
              tone="teal"
              sub={t('tools.usableNote')}
            />
            <Card label={t('tools.usableHosts')} value={String(res.usableHosts)} tone="plain" />
            <Card label={t('tools.totalAddresses')} value={String(res.totalAddresses)} tone="plain" />
            <Card label={t('tools.mask')} value={res.mask} tone="plain" />
          </div>

          <div className="mt-5">
            <div className="mb-2 flex flex-wrap items-baseline gap-3">
              <span className="text-sm font-black text-[#ffd34d]">{t('tools.numberLine')}</span>
              <span className="text-sm text-[#c9a9a9]">
                {t('tools.magicNumber')}: <span className="font-mono text-lg font-black text-amber-400">{res.magicNumber}</span>
              </span>
            </div>
            <div className="flex w-full gap-1 overflow-hidden rounded-xl" dir="ltr">
              {res.subnetStarts.map((s) => {
                const isOwn = s === res.ownSubnetStart
                return (
                  <div
                    key={s}
                    className={`relative min-w-0 flex-1 rounded-lg px-1 py-3 text-center font-mono text-xs font-black sm:text-sm ${
                      isOwn ? 'bg-amber-400 text-[#1a0505] pulse-gold' : 'bg-[#2a1010] text-[#c9a9a9]'
                    }`}
                    style={{ flexGrow: res.magicNumber }}
                    title={`${s}`}
                  >
                    {res.subnetStarts.length <= 16 ? s : ''}
                    {isOwn && <span className="absolute -top-2 left-1/2 -translate-x-1/2 rounded-full bg-red-500 px-2 py-0.5 text-[10px] text-white">●</span>}
                  </div>
                )
              })}
            </div>
            <p className="mt-2 text-xs text-[#c9a9a9]">
              <span className="text-red-400">●</span> {t('tools.yourSubnet')}: {res.network} — {res.broadcast}
            </p>
          </div>
        </div>
      )}
    </div>
  )
}

export function StepSolver({ t }: { t: T }) {
  const [ip, setIp] = useState('192.168.1.191')
  const [cidr, setCidr] = useState(26)
  const [step, setStep] = useState(0)
  const res = useMemo(() => calculateSubnet(ip, cidr), [ip, cidr])
  const steps = useMemo(() => solveSteps(ip, cidr), [ip, cidr])
  const valid = !!res && !!steps

  const reset = () => setStep(0)
  const next = () => setStep((s) => Math.min(3, s + 1))

  return (
    <div className="rounded-3xl border border-[#3d1a1a] bg-[#1c0a0a] p-5 sm:p-6">
      <div className="flex items-center gap-3">
        <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-red-500 text-white">
          <Lightbulb size={24} weight="bold" />
        </span>
        <div>
          <h3 className="text-lg font-black text-[#fff7e8]">{t('tools.solverTitle')}</h3>
          <p className="text-sm text-[#c9a9a9]">{t('tools.solverHint')}</p>
        </div>
      </div>

      <div className="mt-5 grid gap-4 sm:grid-cols-[1fr_180px]">
        <label className="block">
          <span className="text-sm font-bold text-[#ffd34d]">{t('tools.ipLabel')}</span>
          <input
            value={ip}
            onChange={(e) => {
              setIp(e.target.value)
              reset()
            }}
            dir="ltr"
            className="mt-1 w-full rounded-xl border border-[#3d1a1a] bg-[#0d0505] px-4 py-3 font-mono text-lg font-bold text-[#fff7e8] outline-none focus:border-amber-400"
          />
        </label>
        <label className="block">
          <span className="text-sm font-bold text-[#ffd34d]">
            {t('tools.cidrLabel')} <span className="font-mono text-xl text-amber-400">/{cidr}</span>
          </span>
          <input
            type="range"
            min={0}
            max={32}
            value={cidr}
            onChange={(e) => {
              setCidr(Number(e.target.value))
              reset()
            }}
            className="mt-3 w-full"
          />
        </label>
      </div>

      {!valid && <p className="mt-3 rounded-xl bg-red-500/10 px-4 py-2 text-sm font-bold text-red-300">{t('tools.invalid')}</p>}

      {valid && steps && res && (
        <div className="mt-5 space-y-3">
          {step >= 1 && (
            <div className="fade-up rounded-2xl border border-amber-400/50 bg-amber-400/10 p-4">
              <div className="font-black text-amber-300">{t('tools.step1')}</div>
              <p className="mt-1 text-sm text-[#fff7e8]">{t('tools.step1b')}</p>
              <p className="mt-2 font-mono text-lg font-black text-amber-400" dir="ltr">
                256 − {steps.maskOctet} = {steps.magicNumber}
              </p>
            </div>
          )}
          {step >= 2 && (
            <div className="fade-up rounded-2xl border border-amber-400/50 bg-amber-400/10 p-4">
              <div className="font-black text-amber-300">{t('tools.step2')}</div>
              <p className="mt-1 text-sm text-[#fff7e8]">{t('tools.step2b')}</p>
              <p className="mt-2 font-mono text-lg font-black text-amber-400" dir="ltr">
                {steps.hostOctet} → {steps.networkOctet} &nbsp;⇒&nbsp; Network ID: {res.network}
              </p>
            </div>
          )}
          {step >= 3 && (
            <div className="fade-up rounded-2xl border border-red-500/60 bg-red-500/10 p-4">
              <div className="font-black text-red-300">{t('tools.step3')}</div>
              <p className="mt-1 text-sm text-[#fff7e8]">{t('tools.step3b')}</p>
              <p className="mt-2 font-mono text-lg font-black text-red-300" dir="ltr">
                {steps.nextSubnetOctet} − 1 = {steps.broadcastOctet} &nbsp;⇒&nbsp; Broadcast: {res.broadcast}
              </p>
              <p className="mt-3 rounded-xl bg-[#0d0505] px-4 py-2 text-sm font-bold text-[#fff7e8]">
                {t('tools.result')}: {res.network} · {res.broadcast} · {res.firstUsable} → {res.lastUsable} ({res.usableHosts})
              </p>
              {(ip === res.broadcast || ip === res.network) && (
                <p className="mt-2 rounded-xl bg-red-500 px-4 py-2 text-sm font-black text-white">
                  ⚠ {ip} — {ip === res.broadcast ? t('tools.broadcastNote') : t('tools.networkName')}
                </p>
              )}
            </div>
          )}
          <div className="flex gap-3">
            <button
              onClick={next}
              disabled={step >= 3}
              className="rounded-full bg-amber-400 px-6 py-2.5 font-black text-[#1a0505] transition hover:bg-[#ffd34d] disabled:opacity-40"
            >
              {t('tools.nextStep')} ({step}/3)
            </button>
            <button
              onClick={reset}
              className="rounded-full border border-[#3d1a1a] px-6 py-2.5 font-black text-[#fff7e8] transition hover:border-amber-400"
            >
              {t('tools.restart')}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export function Quiz({ questions, t, onPass }: { questions: QuizQuestion[]; t: T; onPass: () => void }) {
  const [idx, setIdx] = useState(0)
  const [selected, setSelected] = useState<number | null>(null)
  const [checked, setChecked] = useState(false)
  const [score, setScore] = useState(0)
  const [finished, setFinished] = useState(false)
  const total = questions.length
  const q = questions[idx]
  const passed = total > 0 && score / total >= 0.7

  const check = () => {
    if (selected === null) return
    setChecked(true)
    if (selected === q.answer) setScore((s) => s + 1)
  }
  const next = () => {
    if (idx + 1 >= total) {
      setFinished(true)
      const finalScore = score
      if (finalScore / total >= 0.7) onPass()
    } else {
      setIdx((i) => i + 1)
      setSelected(null)
      setChecked(false)
    }
  }
  const retry = () => {
    setIdx(0)
    setSelected(null)
    setChecked(false)
    setScore(0)
    setFinished(false)
  }

  if (total === 0) return null

  if (finished) {
    return (
      <div className="rounded-3xl border border-[#3d1a1a] bg-[#1c0a0a] p-6 text-center">
        <div className="text-5xl font-black text-amber-400" dir="ltr">
          {score}/{total}
        </div>
        <p className="mt-2 text-lg font-black text-[#fff7e8]">{passed ? t('tools.passed') : t('tools.failed')}</p>
        {passed && <p className="mt-1 text-sm font-bold text-teal-300">{t('tools.unlocked')}</p>}
        <button
          onClick={retry}
          className="mt-4 rounded-full border border-[#3d1a1a] px-6 py-2.5 font-black text-[#fff7e8] transition hover:border-amber-400"
        >
          {t('tools.retry')}
        </button>
      </div>
    )
  }

  return (
    <div className="rounded-3xl border border-[#3d1a1a] bg-[#1c0a0a] p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-lg font-black text-[#fff7e8]">{t('tools.quizTitle')}</h3>
        <span className="rounded-full bg-[#0d0505] px-3 py-1 text-sm font-bold text-amber-300" dir="ltr">
          {t('tools.questionOf')} {idx + 1} {t('tools.of')} {total}
        </span>
      </div>
      <p className="mt-1 text-sm text-[#c9a9a9]">{t('tools.quizHint')}</p>
      <div className="mt-2 h-2 overflow-hidden rounded-full bg-[#0d0505]">
        <div className="bar-fill h-full rounded-full bg-red-500" style={{ width: `${((idx + (checked ? 1 : 0)) / total) * 100}%` }} />
      </div>

      <p className="mt-5 text-lg font-black leading-relaxed text-[#fff7e8]">{q.q}</p>
      <div className="mt-4 space-y-2">
        {q.options.map((opt, i) => {
          const isSel = selected === i
          const isAns = q.answer === i
          let cls = 'border-[#3d1a1a] bg-[#0d0505] hover:border-amber-400'
          if (checked && isAns) cls = 'border-teal-400 bg-teal-400/15 text-teal-200'
          else if (checked && isSel && !isAns) cls = 'border-red-500 bg-red-500/15 text-red-200'
          else if (isSel) cls = 'border-amber-400 bg-amber-400/15 text-amber-200'
          return (
            <button
              key={i}
              onClick={() => !checked && setSelected(i)}
              className={`flex w-full items-center gap-3 rounded-2xl border px-4 py-3 text-start font-bold transition ${cls}`}
            >
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-black/30 font-mono text-sm">{String.fromCharCode(65 + i)}</span>
              <span>{opt}</span>
              {checked && isAns && <Check size={20} weight="bold" className="ms-auto text-teal-300" />}
              {checked && isSel && !isAns && <X size={20} weight="bold" className="ms-auto text-red-300" />}
            </button>
          )
        })}
      </div>

      {checked && (
        <div className={`fade-up mt-4 rounded-2xl p-4 text-sm font-bold ${selected === q.answer ? 'bg-teal-400/10 text-teal-200' : 'bg-red-500/10 text-red-200'}`}>
          {selected === q.answer ? t('tools.correct') : t('tools.wrong')} — {q.why}
        </div>
      )}

      <div className="mt-4 flex gap-3">
        {!checked ? (
          <button
            onClick={check}
            disabled={selected === null}
            className="rounded-full bg-amber-400 px-6 py-2.5 font-black text-[#1a0505] transition hover:bg-[#ffd34d] disabled:opacity-40"
          >
            {t('tools.check')}
          </button>
        ) : (
          <button onClick={next} className="rounded-full bg-amber-400 px-6 py-2.5 font-black text-[#1a0505] transition hover:bg-[#ffd34d]">
            {idx + 1 >= total ? t('tools.seeResult') : t('tools.nextQ')}
          </button>
        )}
      </div>
    </div>
  )
}
