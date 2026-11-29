import { useMemo, useState, type ReactNode } from 'react'
import { ArrowsLeftRight, CaretRight, Check, Globe, Lock, Play, ShieldCheck, WifiHigh } from '@phosphor-icons/react'
import { maskOctets, parseIp } from './subnet.ts'
import type { DnsStep, DoraStep, NatDevice, OsiLayer, PortInfo, TopoType, VlsmDept } from './i18n.ts'

type T = (path: string) => string

function WidgetShell({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="rounded-3xl border border-[#3d1a1a] bg-[#1c0a0a] p-5 sm:p-6">
      <h3 className="text-lg font-black text-[#fff7e8]">{title}</h3>
      <div className="mt-4">{children}</div>
    </div>
  )
}

/* ---------- Topology SVG diagrams ---------- */
function TopoSvg({ kind }: { kind: string }) {
  const node = (x: number, y: number, label: string, gold = true) => (
    <g key={label}>
      <circle cx={x} cy={y} r={16} fill={gold ? '#f5b301' : '#e11d2e'} />
      <text x={x} y={y + 5} textAnchor="middle" fontSize={13} fontWeight={900} fill="#1a0505">
        {label}
      </text>
    </g>
  )
  const line = (x1: number, y1: number, x2: number, y2: number) => (
    <line key={`${x1}-${y1}-${x2}-${y2}`} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#c9a9a9" strokeWidth={2.5} />
  )
  const center = { x: 200, y: 110 }
  const sats = [
    { x: 80, y: 45 },
    { x: 320, y: 45 },
    { x: 80, y: 185 },
    { x: 320, y: 185 },
  ]
  return (
    <svg viewBox="0 0 400 240" className="h-56 w-full">
      {kind === 'star' && (
        <>
          {sats.map((s) => line(center.x, center.y, s.x, s.y))}
          <rect x={center.x - 20} y={center.y - 20} width={40} height={40} rx={10} fill="#e11d2e" />
          <text x={center.x} y={center.y + 5} textAnchor="middle" fontSize={13} fontWeight={900} fill="#fff">
            SW
          </text>
          {sats.map((s, i) => node(s.x, s.y, `PC${i + 1}`))}
        </>
      )}
      {kind === 'bus' && (
        <>
          {line(30, 120, 370, 120)}
          {[70, 150, 230, 310].map((x, i) => (
            <g key={i}>
              {line(x, 120, x, 70)}
              {node(x, 55, `PC${i + 1}`)}
            </g>
          ))}
        </>
      )}
      {kind === 'ring' && (
        <>
          <circle cx={200} cy={120} r={80} fill="none" stroke="#c9a9a9" strokeWidth={2.5} />
          {[
            { x: 200, y: 40 },
            { x: 269, y: 120 },
            { x: 200, y: 200 },
            { x: 131, y: 120 },
          ].map((p, i) => node(p.x, p.y, `PC${i + 1}`))}
        </>
      )}
      {kind === 'mesh' && (
        <>
          {sats.flatMap((a, i) => sats.slice(i + 1).map((b) => line(a.x, a.y, b.x, b.y)))}
          {sats.map((s, i) => node(s.x, s.y, `PC${i + 1}`))}
          {node(200, 115, 'PC5', false)}
        </>
      )}
    </svg>
  )
}

export function TopologyWidget({ types, t }: { types: TopoType[]; t: T }) {
  const [sel, setSel] = useState(types[0]?.id ?? 'star')
  const cur = types.find((x) => x.id === sel) ?? types[0]
  return (
    <WidgetShell title={t('lessons.topology.tryIt')}>
      <div className="flex flex-wrap gap-2">
        {types.map((ty) => (
          <button
            key={ty.id}
            onClick={() => setSel(ty.id)}
            className={`rounded-full px-4 py-2 text-sm font-black transition ${
              sel === ty.id ? 'bg-amber-400 text-[#1a0505]' : 'border border-[#3d1a1a] text-[#fff7e8] hover:border-amber-400'
            }`}
          >
            {ty.name}
          </button>
        ))}
      </div>
      <div className="fade-up mt-4 rounded-2xl bg-[#0d0505] p-2" key={sel}>
        <TopoSvg kind={sel} />
      </div>
      <p className="mt-3 text-sm font-bold leading-relaxed text-[#fff7e8]">{cur?.desc}</p>
    </WidgetShell>
  )
}

/* ---------- IP anatomy ---------- */
export function IpAnatomy({ t }: { t: T }) {
  const [ip, setIp] = useState('192.168.1.10')
  const oct = parseIp(ip)
  const first = oct ? oct[0] : null
  const cls = first === null ? '—' : first >= 1 && first <= 126 ? 'A' : first >= 128 && first <= 191 ? 'B' : first >= 192 && first <= 223 ? 'C' : '—'
  const isPrivate = !!oct && (oct[0] === 10 || (oct[0] === 172 && oct[1] >= 16 && oct[1] <= 31) || (oct[0] === 192 && oct[1] === 168))
  return (
    <WidgetShell title={t('lessons.ip.tryIt')}>
      <input
        value={ip}
        onChange={(e) => setIp(e.target.value)}
        dir="ltr"
        className="w-full rounded-xl border border-[#3d1a1a] bg-[#0d0505] px-4 py-3 font-mono text-lg font-bold text-[#fff7e8] outline-none focus:border-amber-400"
        placeholder="192.168.1.10"
      />
      {oct ? (
        <div className="mt-4">
          <div className="flex gap-2" dir="ltr">
            {oct.map((o, i) => (
              <div
                key={i}
                className={`flex-1 rounded-2xl border px-2 py-4 text-center font-mono text-2xl font-black ${
                  i < 3 ? 'border-amber-400/60 bg-amber-400/10 text-amber-300' : 'border-teal-400/60 bg-teal-400/10 text-teal-300'
                }`}
              >
                {o}
              </div>
            ))}
          </div>
          <div className="mt-2 flex gap-2 text-center text-xs font-bold" dir="ltr">
            <span className="flex-1 text-amber-300">{t('tools.networkPart')} (×3)</span>
            <span className="flex-1 text-teal-300">{t('tools.hostPart')}</span>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <span className="rounded-full bg-[#0d0505] px-4 py-2 text-sm font-bold text-[#fff7e8]">
              {t('tools.class')}: <span className="font-mono text-amber-400">{cls}</span>
            </span>
            <span className="rounded-full bg-[#0d0505] px-4 py-2 text-sm font-bold text-[#fff7e8]">
              {t('tools.type')}: <span className={isPrivate ? 'text-teal-300' : 'text-amber-300'}>{isPrivate ? t('tools.private') : t('tools.public')}</span>
            </span>
          </div>
        </div>
      ) : (
        <p className="mt-3 text-sm font-bold text-red-300">{t('tools.invalid')}</p>
      )}
    </WidgetShell>
  )
}

/* ---------- DORA ---------- */
export function DoraWidget({ steps, t }: { steps: DoraStep[]; t: T }) {
  const [step, setStep] = useState(0)
  const labels = ['Discover', 'Offer', 'Request', 'Acknowledge']
  return (
    <WidgetShell title={t('lessons.dhcp.tryIt')}>
      <div className="space-y-3">
        {steps.slice(0, step).map((s, i) => (
          <div key={i} className={`fade-up flex ${s.who.includes('Server') || s.who === 'Server' ? 'justify-start' : 'justify-end'}`}>
            <div
              className={`max-w-[85%] rounded-2xl px-4 py-3 ${
                i % 2 === 1 ? 'rounded-tr-sm bg-red-500/20 text-red-100' : 'rounded-tl-sm bg-amber-400/15 text-amber-100'
              }`}
            >
              <div className="text-xs font-black opacity-70">
                {s.who} · {labels[i]}
              </div>
              <p className="mt-1 text-sm font-bold leading-relaxed">{s.msg}</p>
            </div>
          </div>
        ))}
        {step === 0 && <p className="text-sm text-[#c9a9a9]">…</p>}
      </div>
      <div className="mt-4 flex gap-3">
        <button
          onClick={() => setStep((s) => Math.min(4, s + 1))}
          disabled={step >= 4}
          className="rounded-full bg-amber-400 px-6 py-2.5 font-black text-[#1a0505] transition hover:bg-[#ffd34d] disabled:opacity-40"
        >
          {t('tools.nextStep')} ({step}/4)
        </button>
        <button
          onClick={() => setStep(0)}
          className="rounded-full border border-[#3d1a1a] px-6 py-2.5 font-black text-[#fff7e8] transition hover:border-amber-400"
        >
          {t('tools.restart')}
        </button>
      </div>
      {step >= 4 && (
        <p className="fade-up mt-3 flex items-center gap-2 rounded-xl bg-teal-400/10 px-4 py-2 text-sm font-bold text-teal-200">
          <Check size={18} weight="bold" /> 192.168.1.25 — {t('tools.allocated')}
        </p>
      )}
    </WidgetShell>
  )
}

/* ---------- DNS lookup ---------- */
export function DnsWidget({ steps, t }: { steps: DnsStep[]; t: T }) {
  const [domain, setDomain] = useState('google.com')
  const [step, setStep] = useState(0)
  const known: Record<string, string> = {
    'google.com': '142.250.185.78',
    'facebook.com': '157.240.1.35',
    'youtube.com': '142.250.185.78',
    'wikipedia.org': '208.80.154.224',
  }
  const ip = useMemo(() => {
    const d = domain.trim().toLowerCase()
    if (known[d]) return known[d]
    let h = 7
    for (const ch of d) h = (h * 31 + ch.charCodeAt(0)) % 223
    return `93.184.${h}.${(h * 7) % 250 + 1}`
  }, [domain])
  return (
    <WidgetShell title={t('lessons.dns.tryIt')}>
      <div className="flex flex-col gap-3 sm:flex-row">
        <input
          value={domain}
          onChange={(e) => {
            setDomain(e.target.value)
            setStep(0)
          }}
          dir="ltr"
          className="flex-1 rounded-xl border border-[#3d1a1a] bg-[#0d0505] px-4 py-3 font-mono text-lg font-bold text-[#fff7e8] outline-none focus:border-amber-400"
          placeholder="google.com"
        />
        <button
          onClick={() => setStep((s) => Math.min(4, s + 1))}
          className="flex items-center justify-center gap-2 rounded-full bg-amber-400 px-6 py-3 font-black text-[#1a0505] transition hover:bg-[#ffd34d]"
        >
          <Globe size={18} weight="bold" /> {t('tools.lookup')}
        </button>
      </div>
      <div className="mt-5 space-y-2">
        {steps.slice(0, step).map((s, i) => (
          <div key={i} className="fade-up flex items-start gap-3 rounded-2xl border border-[#3d1a1a] bg-[#0d0505] p-3">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-amber-400 font-mono text-sm font-black text-[#1a0505]">{i + 1}</span>
            <div>
              <div className="font-black text-amber-300">{s.n}</div>
              <p className="text-sm text-[#fff7e8]">{s.d}</p>
            </div>
          </div>
        ))}
      </div>
      {step >= 4 && (
        <p className="fade-up mt-4 rounded-2xl bg-teal-400/10 px-4 py-3 text-center font-mono text-xl font-black text-teal-300" dir="ltr">
          {domain.trim().toLowerCase()} = {ip}
        </p>
      )}
    </WidgetShell>
  )
}

/* ---------- Ports ---------- */
export function PortsWidget({ ports, t }: { ports: PortInfo[]; t: T }) {
  const [sel, setSel] = useState(ports[1] ?? ports[0])
  return (
    <WidgetShell title={t('lessons.port.tryIt')}>
      <div className="flex flex-wrap gap-2">
        {ports.map((p) => (
          <button
            key={p.p}
            onClick={() => setSel(p)}
            className={`rounded-full px-4 py-2 font-mono text-sm font-black transition ${
              sel?.p === p.p ? 'bg-amber-400 text-[#1a0505]' : 'border border-[#3d1a1a] text-[#fff7e8] hover:border-amber-400'
            }`}
          >
            {p.p}
          </button>
        ))}
      </div>
      {sel && (
        <div className="fade-up mt-4 rounded-2xl bg-[#0d0505] p-4" key={sel.p}>
          <div className="text-lg font-black text-amber-300">
            <span className="font-mono">{sel.p}</span> — {sel.s}
          </div>
          <p className="mt-1 text-sm font-bold text-[#fff7e8]">{sel.d}</p>
        </div>
      )}
    </WidgetShell>
  )
}

/* ---------- Firewall tester ---------- */
export function FirewallWidget({ t }: { t: T }) {
  const [proto, setProto] = useState('TCP')
  const [port, setPort] = useState('443')
  const [src, setSrc] = useState<'internal' | 'external'>('external')
  const [verdict, setVerdict] = useState<null | { ok: boolean; rule: string }>(null)
  const test = () => {
    if (port === '23') return setVerdict({ ok: false, rule: 'Block 23 (Telnet — unencrypted)' })
    if (port === '3389' && src === 'external') return setVerdict({ ok: false, rule: 'Block 3389 from outside' })
    if (port === '22' && src === 'external') return setVerdict({ ok: false, rule: 'Block 22 (SSH) from outside' })
    if (['80', '443', '53'].includes(port)) return setVerdict({ ok: true, rule: `Allow ${port} (${proto})` })
    if (port === '22' || port === '3389') return setVerdict({ ok: true, rule: `Allow ${port} from inside` })
    return setVerdict({ ok: false, rule: 'Default Deny — no rule matches' })
  }
  return (
    <WidgetShell title={t('lessons.firewall.tryIt')}>
      <div className="grid gap-3 sm:grid-cols-3">
        <label className="block">
          <span className="text-sm font-bold text-[#ffd34d]">{t('tools.protocol')}</span>
          <select value={proto} onChange={(e) => setProto(e.target.value)} className="mt-1 w-full rounded-xl border border-[#3d1a1a] bg-[#0d0505] px-3 py-2.5 font-bold text-[#fff7e8] outline-none">
            <option>TCP</option>
            <option>UDP</option>
          </select>
        </label>
        <label className="block">
          <span className="text-sm font-bold text-[#ffd34d]">{t('tools.destPort')}</span>
          <select value={port} onChange={(e) => setPort(e.target.value)} className="mt-1 w-full rounded-xl border border-[#3d1a1a] bg-[#0d0505] px-3 py-2.5 font-mono font-bold text-[#fff7e8] outline-none">
            {['80', '443', '53', '22', '23', '25', '3389'].map((p) => (
              <option key={p} value={p}>{p}</option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="text-sm font-bold text-[#ffd34d]">{t('tools.source')}</span>
          <select value={src} onChange={(e) => setSrc(e.target.value as 'internal' | 'external')} className="mt-1 w-full rounded-xl border border-[#3d1a1a] bg-[#0d0505] px-3 py-2.5 font-bold text-[#fff7e8] outline-none">
            <option value="external">{t('tools.external')}</option>
            <option value="internal">{t('tools.internal')}</option>
          </select>
        </label>
      </div>
      <button
        onClick={test}
        className="mt-4 flex items-center gap-2 rounded-full bg-red-500 px-6 py-2.5 font-black text-white transition hover:bg-red-400"
      >
        <ShieldCheck size={18} weight="bold" /> {t('tools.testPacket')}
      </button>
      {verdict && (
        <div className={`fade-up mt-4 rounded-2xl p-4 font-black ${verdict.ok ? 'bg-teal-400/10 text-teal-200' : 'bg-red-500/15 text-red-200'}`}>
          {verdict.ok ? t('tools.allowed') : t('tools.denied')}
          <div className="mt-1 font-mono text-sm font-bold opacity-80" dir="ltr">{verdict.rule}</div>
        </div>
      )}
    </WidgetShell>
  )
}

/* ---------- NAT table ---------- */
export function NatWidget({ devices, t }: { devices: NatDevice[]; t: T }) {
  const [rows, setRows] = useState<{ dev: NatDevice; pubPort: number }[]>([])
  const [returned, setReturned] = useState(false)
  const publicIp = '197.45.210.8'
  const send = () => {
    const next = devices[rows.length % devices.length]
    setRows((r) => [...r, { dev: next, pubPort: 50000 + r.length * 7 }])
    setReturned(false)
  }
  return (
    <WidgetShell title={t('lessons.nat.tryIt')}>
      <p className="text-sm font-bold text-[#c9a9a9]">
        {t('tools.publicIp')}: <span className="font-mono text-amber-300" dir="ltr">{publicIp}</span>
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        <button onClick={send} className="flex items-center gap-2 rounded-full bg-amber-400 px-5 py-2.5 font-black text-[#1a0505] transition hover:bg-[#ffd34d]">
          <WifiHigh size={18} weight="bold" /> {t('tools.sendRequest')}
        </button>
        <button
          onClick={() => rows.length > 0 && setReturned(true)}
          disabled={rows.length === 0}
          className="flex items-center gap-2 rounded-full border border-[#3d1a1a] px-5 py-2.5 font-black text-[#fff7e8] transition hover:border-amber-400 disabled:opacity-40"
        >
          <ArrowsLeftRight size={18} weight="bold" /> {t('tools.replyReturns')}
        </button>
        <button
          onClick={() => {
            setRows([])
            setReturned(false)
          }}
          className="rounded-full border border-[#3d1a1a] px-5 py-2.5 font-black text-[#fff7e8] transition hover:border-amber-400"
        >
          {t('tools.clearNat')}
        </button>
      </div>
      {rows.length > 0 && (
        <div className="mt-4 overflow-x-auto rounded-2xl border border-[#3d1a1a]">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-[#0d0505] text-start text-amber-300">
                <th className="px-3 py-2 text-start">{t('tools.device')}</th>
                <th className="px-3 py-2 text-start" dir="ltr">{t('tools.privateIp')}</th>
                <th className="px-3 py-2 text-start" dir="ltr">{t('tools.publicIp')}</th>
                <th className="px-3 py-2 text-start" dir="ltr">{t('tools.publicPort')}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r, i) => (
                <tr key={i} className={`border-t border-[#3d1a1a] ${returned && i === rows.length - 1 ? 'bg-teal-400/15' : ''}`}>
                  <td className="px-3 py-2 font-bold">{r.dev.name}</td>
                  <td className="px-3 py-2 font-mono" dir="ltr">{r.dev.ip}</td>
                  <td className="px-3 py-2 font-mono" dir="ltr">{publicIp}</td>
                  <td className="px-3 py-2 font-mono font-black text-amber-300" dir="ltr">{r.pubPort}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {returned && rows.length > 0 && (
        <p className="fade-up mt-3 rounded-xl bg-teal-400/10 px-4 py-2 text-sm font-bold text-teal-200">
          ✓ {t('tools.replyReturns')} → {rows[rows.length - 1].dev.name} ({rows[rows.length - 1].dev.ip})
        </p>
      )}
    </WidgetShell>
  )
}

/* ---------- Split slider ---------- */
export function SplitSlider({ t }: { t: T }) {
  const [n, setN] = useState(4)
  const size = 256 / n
  const hosts = size - 2
  return (
    <WidgetShell title={t('lessons.subnet-intro.tryIt')}>
      <label className="block text-sm font-bold text-[#ffd34d]">
        {t('tools.subnetsCount')}: <span className="font-mono text-2xl text-amber-400">{n}</span>
      </label>
      <input type="range" min={1} max={8} value={n} onChange={(e) => setN(Number(e.target.value))} className="mt-2 w-full" />
      <div className="mt-3 flex gap-1" dir="ltr">
        {Array.from({ length: n }).map((_, i) => (
          <div key={i} className="flex-1 rounded-lg border border-amber-400/50 bg-amber-400/10 px-1 py-3 text-center">
            <div className="font-mono text-xs font-black text-amber-300">. {i * size} – {i * size + size - 1}</div>
            <div className="mt-1 text-[11px] font-bold text-[#c9a9a9]">{hosts} hosts</div>
          </div>
        ))}
      </div>
      <p className="mt-3 text-sm font-bold text-[#fff7e8]">
        {t('tools.hostsEach')}: <span className="font-mono text-amber-400">{hosts}</span> · {t('tools.broadcastDomains')}: <span className="font-mono text-amber-400">{n}</span>
      </p>
    </WidgetShell>
  )
}

/* ---------- CIDR slider ---------- */
export function CidrSlider({ t }: { t: T }) {
  const [cidr, setCidr] = useState(26)
  const total = Math.pow(2, 32 - cidr)
  const usable = total - 2
  const mask = maskOctets(cidr).join('.')
  return (
    <WidgetShell title={t('lessons.cidr.tryIt')}>
      <label className="block text-sm font-bold text-[#ffd34d]">
        CIDR: <span className="font-mono text-2xl text-amber-400">/{cidr}</span>
      </label>
      <input type="range" min={16} max={30} value={cidr} onChange={(e) => setCidr(Number(e.target.value))} className="mt-2 w-full" />
      <div className="mt-4 grid grid-cols-3 gap-3 text-center">
        <div className="rounded-2xl border border-[#3d1a1a] bg-[#0d0505] p-3">
          <div className="text-xs font-bold text-[#c9a9a9]">{t('tools.mask')}</div>
          <div className="mt-1 font-mono text-sm font-black text-amber-300" dir="ltr">{mask}</div>
        </div>
        <div className="rounded-2xl border border-[#3d1a1a] bg-[#0d0505] p-3">
          <div className="text-xs font-bold text-[#c9a9a9]">{t('tools.totalAddresses')}</div>
          <div className="mt-1 font-mono text-2xl font-black text-[#fff7e8]">{total}</div>
        </div>
        <div className="rounded-2xl border border-amber-400/50 bg-amber-400/10 p-3">
          <div className="text-xs font-bold text-[#c9a9a9]">{t('tools.usableHosts')}</div>
          <div className="mt-1 font-mono text-2xl font-black text-amber-400">{usable}</div>
        </div>
      </div>
    </WidgetShell>
  )
}

/* ---------- VLSM allocator ---------- */
export function VlsmWidget({ depts, t }: { depts: VlsmDept[]; t: T }) {
  const [done, setDone] = useState(false)
  const alloc = useMemo(() => {
    const sorted = [...depts].sort((a, b) => b.need - a.need)
    let pointer = 0
    return sorted.map((d) => {
      let h = 1
      while (Math.pow(2, h) - 2 < d.need) h++
      const block = Math.pow(2, h)
      const start = pointer
      const end = pointer + block - 1
      pointer = end + 1
      return { ...d, cidr: 32 - h, start, end, usable: block - 2 }
    })
  }, [depts])
  const remaining = 256 - (alloc.length ? alloc[alloc.length - 1].end + 1 : 0)
  return (
    <WidgetShell title={t('lessons.vlsm.tryIt')}>
      <p className="text-sm font-bold text-[#c9a9a9]" dir="ltr">
        192.168.1.0/24 — {depts.map((d) => `${d.name}: ${d.need}`).join(' · ')}
      </p>
      <button onClick={() => setDone(true)} className="mt-3 flex items-center gap-2 rounded-full bg-amber-400 px-6 py-2.5 font-black text-[#1a0505] transition hover:bg-[#ffd34d]">
        <Play size={18} weight="bold" /> {t('tools.allocate')}
      </button>
      {done && (
        <div className="fade-up mt-4 space-y-2">
          {alloc.map((a) => (
            <div key={a.name} className="flex flex-wrap items-center gap-3 rounded-2xl border border-[#3d1a1a] bg-[#0d0505] px-4 py-3">
              <span className="font-black text-[#fff7e8]">{a.name}</span>
              <span className="text-sm text-[#c9a9a9]">
                {t('tools.needs')} {a.need} {t('tools.hosts')}
              </span>
              <span className="rounded-full bg-amber-400 px-3 py-1 font-mono text-sm font-black text-[#1a0505]">/{a.cidr}</span>
              <span className="font-mono text-sm font-bold text-teal-300" dir="ltr">
                192.168.1.{a.start} → 192.168.1.{a.end}
              </span>
              <span className="text-sm text-[#c9a9a9]">({a.usable} usable)</span>
            </div>
          ))}
          <p className="rounded-xl bg-teal-400/10 px-4 py-2 text-sm font-bold text-teal-200">
            {t('tools.waste')}: <span className="font-mono">192.168.1.{256 - remaining} → 192.168.1.255</span> ({remaining} {t('tools.hosts')})
          </p>
        </div>
      )}
    </WidgetShell>
  )
}

/* ---------- OSI stack ---------- */
export function OsiWidget({ layers, t }: { layers: OsiLayer[]; t: T }) {
  const [sel, setSel] = useState(3)
  const cur = layers[sel]
  return (
    <WidgetShell title={t('lessons.osi.tryIt')}>
      <div className="space-y-1.5">
        {layers.map((l, i) => (
          <button
            key={i}
            onClick={() => setSel(i)}
            className={`flex w-full items-center gap-3 rounded-xl border px-4 py-2.5 text-start font-bold transition ${
              sel === i ? 'border-amber-400 bg-amber-400/15 text-amber-200' : 'border-[#3d1a1a] bg-[#0d0505] text-[#fff7e8] hover:border-amber-400'
            }`}
          >
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-black/30 font-mono text-sm font-black">{7 - i}</span>
            <span>{l.n}</span>
            <CaretRight size={16} className="ms-auto" />
          </button>
        ))}
      </div>
      {cur && (
        <div className="fade-up mt-4 rounded-2xl bg-[#0d0505] p-4" key={sel}>
          <div className="font-black text-amber-300">{cur.n}</div>
          <p className="mt-1 text-sm font-bold text-[#fff7e8]">{cur.job}</p>
          <p className="mt-2 font-mono text-sm font-bold text-teal-300" dir="ltr">{cur.ex}</p>
        </div>
      )}
      <p className="mt-3 flex items-center gap-2 text-xs font-bold text-[#c9a9a9]">
        <Lock size={14} /> {t('lessons.osi.tip')}
      </p>
    </WidgetShell>
  )
}
