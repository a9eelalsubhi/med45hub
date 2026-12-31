import { useEffect, useMemo, useState } from 'react'
import { Award, CalendarDays, ChevronLeft, ChevronRight, Clock3, Coins, Contrast, Flame, Leaf, LockKeyhole, Moon, Pause, Play, RotateCcw, Skull, Sparkles, Star, Sun, Target, TreePine, Zap } from 'lucide-react'
import { DAY, dayKey, streaks, uid, useStore } from '../store.jsx'
import { MISSIONS, SHOP, TREES } from '../data.js'
import { Bar, Modal, Page, Tile } from '../ui.jsx'

const AREAS = 9
const PLOTS = [[39.4, 81.7], [62.4, 81.7], [17.3, 86.3], [84.5, 86.3]]
const MODES = {
  day: { sky: 'linear-gradient(105deg,#8fdaf8 0%,#66c8f5 45%,#4db2da 74%,#48a4ba 100%)', orb: '#d5e8cf', glow: 'rgba(220,235,150,.75)', hill: '#235f69', g: ['#5f7f47', '#25694f', '#12423c'], icon: Sun, name: 'Day' },
  dusk: { sky: 'linear-gradient(175deg,#3d3f78 0%,#c4695f 62%,#eda15f 100%)', orb: '#ffd9a0', glow: 'rgba(255,160,90,.65)', hill: '#4a3f5c', g: ['#6b6a34', '#38573f', '#263d3f'], icon: Contrast, name: 'Dusk' },
  night: { sky: 'linear-gradient(175deg,#050a1c 0%,#101d40 60%,#1c3155 100%)', orb: '#e6ecf5', glow: 'rgba(150,180,230,.25)', hill: '#142238', g: ['#1f3c33', '#16302f', '#0f2229'], icon: Moon, name: 'Night' },
}
const HUES = { starter: ['#4fae6a', '#2f7f4d'], seedling: ['#8fd06a', '#5c9c3e'], willow: ['#86b86e', '#567f4a'], crystal: ['#8fe3f2', '#4ea6cf'], legendary: ['#b79bf5', '#7a5bd0'], golden: ['#f3cd5b', '#c8922a'], dead: ['#8a7a68', '#5f5346'] }

function Tree({ kind, dead, size = 92 }) {
  const [a, b] = HUES[dead ? 'dead' : kind] || HUES.starter
  return (
    <svg viewBox="0 0 100 120" width={size} height={size * 1.2} aria-hidden className="overflow-visible">
      <ellipse cx="50" cy="114" rx="26" ry="5" fill="rgba(0,0,0,.25)" />
      <path d="M46 114 L48 66 L52 66 L55 114Z" fill="#6b4a33" />
      {dead ? <path d="M50 78 L30 56 M50 70 L70 48 M50 66 L48 38" stroke="#6b4a33" strokeWidth="4" fill="none" strokeLinecap="round" />
        : kind === 'willow' ? <><ellipse cx="50" cy="46" rx="34" ry="26" fill={a} />{[20, 32, 44, 56, 68, 80].map((x, i) => <path key={x} d={`M${x} 48 q${i % 2 ? 4 : -4} 22 0 ${34 + (i % 3) * 6}`} stroke={b} strokeWidth="6" fill="none" strokeLinecap="round" />)}</>
          : kind === 'crystal' ? <><path d="M50 8 L78 52 L50 92 L22 52Z" fill={a} /><path d="M50 8 L50 92 L22 52Z" fill={b} /></>
            : kind === 'seedling' ? <><path d="M50 74 C24 72 22 52 26 44 C44 44 52 56 50 74Z" fill={a} /><path d="M50 66 C76 64 78 44 74 36 C56 36 48 48 50 66Z" fill={b} /></>
              : <><path d="M50 6 L74 44 H26Z" fill={a} /><path d="M50 28 L80 70 H20Z" fill={b} /><path d="M50 50 L86 94 H14Z" fill={a} /></>}
    </svg>
  )
}

const PRESETS = [['classic', 'Classic', 25, 5], ['deep', 'Deep Work', 50, 10], ['custom', 'Custom', 30, 5]]
const panel = 'rounded-[20px] border border-emerald-300/15 bg-[#10242a]/60 [[data-theme=light]_&]:bg-emerald-50/70 [[data-theme=light]_&]:border-emerald-700/20'

function Timer({ plot }) {
  const { s, set, touch } = useStore()
  const g = s.garden
  const [preset, setPreset] = useState('classic')
  const [custom, setCustom] = useState([30, 5])
  const [, tick] = useState(0)
  const p = PRESETS.find((x) => x[0] === preset)
  const [fm, bm] = preset === 'custom' ? custom : [p[2], p[3]]
  const run = g.run // {phase, total, endsAt, left, tree, plot, brk}
  const left = run ? (run.endsAt ? Math.max(0, run.endsAt - Date.now()) : run.left) : fm * 6e4
  const total = run ? run.total : fm * 6e4
  const going = !!run?.endsAt
  const G = (fn) => set((x) => ({ garden: { ...x.garden, ...fn(x.garden) } }))
  useEffect(() => { if (!going) return; const t = setInterval(() => tick((n) => n + 1), 500); return () => clearInterval(t) }, [going])
  useEffect(() => {
    if (!going || left > 0) return
    const mins = Math.round(run.total / 6e4)
    if (run.phase === 'focus') {
      G((x) => (x.run?.phase === 'focus' ? { sessions: [...x.sessions, { id: uid(), at: Date.now(), min: mins, tree: x.run.tree, ok: true, plot: x.run.plot }], coins: x.coins + mins, run: { phase: 'break', total: x.run.brk * 6e4, endsAt: Date.now() + x.run.brk * 6e4 } } : {}))
      touch()
    } else G(() => ({ run: null }))
  })
  useEffect(() => { if (!going) return; const old = document.title; document.title = `${Math.floor(left / 6e4)}:${String(Math.floor(left / 1e3) % 60).padStart(2, '0')} · Med45Hub`; return () => { document.title = old } })
  const start = () => G((x) => (x.run ? { run: { ...x.run, endsAt: Date.now() + x.run.left } } : { run: { phase: 'focus', total, endsAt: Date.now() + total, tree: g.tree, plot, brk: bm } }))
  const pause = () => G((x) => ({ run: { ...x.run, left: Math.max(0, x.run.endsAt - Date.now()), endsAt: null } }))
  const quit = () => {
    if (run.phase === 'break') { G(() => ({ run: null })); return }
    if (!confirm('End this session early? The tree will wither and no coins are awarded.')) return
    G((x) => ({ sessions: [...x.sessions, { id: uid(), at: Date.now(), min: Math.floor((x.run.total - left) / 6e4), tree: x.run.tree, ok: false, plot: x.run.plot }], run: null }))
  }
  const frac = run ? 1 - left / total : 0
  const sec = Math.ceil(left / 1e3)
  const label = run?.phase === 'break' ? 'BREAK' : 'FOCUS'
  const ok = unlocked(g)
  return (
    <section className={`${panel} p-6`}>
      <div className="flex items-start justify-between"><div><h2 className="text-xl font-bold leading-7 tracking-tight">Plant a new tree</h2><p className="text-sm leading-7 text-muted">Choose your rhythm, then protect your focus.</p></div><Tile icon={Clock3} size={48} r={14} tone="mint" /></div>
      <div className="mt-6 flex flex-wrap gap-2">{PRESETS.map(([k, n, a, b]) => <button key={k} disabled={!!run} aria-pressed={preset === k} onClick={() => setPreset(k)} className={`btn rounded-xl border px-4 py-2 ${preset === k ? 'border-transparent bg-primary text-onprimary' : 'border-line hover:border-primary/50'}`}>{n}{k !== 'custom' && <span className="ml-1 opacity-60">{a}/{b}</span>}</button>)}</div>
      {preset === 'custom' && !run && <div className="mt-4 flex flex-wrap gap-4 text-sm">{[['Focus minutes', 0, 180], ['Break minutes', 1, 60]].map(([n, i, max]) => <label key={n} className="flex items-center gap-2 text-muted">{n}<input type="number" min="1" max={max} className="field w-20 px-3 py-1.5 text-fg" value={custom[i]} onChange={(e) => setCustom(custom.map((v, j) => (j === i ? Math.max(1, Math.min(max, +e.target.value || 1)) : v)))} /></label>)}</div>}
      <div className="mb-3 mt-[25px] flex items-center justify-between border-t border-line/30 pt-6"><h3 className="text-sm font-bold">Choose what to plant</h3><span className="hidden text-xs text-muted sm:block">Your choice grows after completion</span></div>
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">{TREES.map((t) => {
        const open = ok.has(t.id)
        const on = g.tree === t.id
        return <button key={t.id} disabled={!open || !!run} aria-pressed={on} onClick={() => G(() => ({ tree: t.id }))} className={`min-h-[108px] rounded-2xl border p-3 text-left transition ${on ? 'border-emerald-300 bg-emerald-500/25' : open ? 'border-line hover:border-emerald-400/60' : 'border-transparent bg-[#2a1f1c]/40 opacity-50'}`}><span className="mb-1.5 mt-1 flex items-center justify-between"><TreePine size={19} /><b className="text-xs">{open ? 'Available' : 'Locked'}</b></span><b className="block text-sm leading-6">{t.name}</b><span className="block text-[10.8px] leading-4 text-fg/75">{open ? t.hint || 'Ready to plant.' : 'Complete missions or buy it in the shop.'}</span></button>
      })}</div>
      <div className="mx-auto mt-[54px] flex max-w-[352px] items-center justify-between rounded-full border border-line bg-white/[.03] px-3 py-1.5 text-[11.5px]"><span className="flex items-center gap-2 text-fg/80"><i className={`size-2 rounded-full ${going ? 'bg-emerald-400' : 'bg-slate-400/70'}`} />{!run ? 'Ready when you are' : going ? (run.phase === 'focus' ? 'Stay with it' : 'Take a breath') : 'Paused'}</span><b className="text-[10px] tracking-[.1em] text-emerald-200">{label}</b></div>
      <div className="relative mx-auto mt-8 size-[226px]">
        <svg viewBox="0 0 226 226" className="-rotate-90"><circle cx="113" cy="113" r="107" fill="none" stroke="rgb(var(--line))" strokeWidth="10" />{run && <circle cx="113" cy="113" r="107" fill="none" stroke="#4ade80" strokeWidth="10" strokeLinecap="round" strokeDasharray={672.3} strokeDashoffset={672.3 * (1 - frac)} />}</svg>
        <div role="timer" className="absolute inset-0 flex flex-col items-center justify-center pb-2"><b className="text-5xl tabular-nums tracking-tight">{String(Math.floor(sec / 60)).padStart(2, '0')}:{String(sec % 60).padStart(2, '0')}</b><b className="mt-1 text-xs tracking-[.2em] text-emerald-300">{label}</b></div>
      </div>
      <div className="mt-5 text-center text-5xl leading-[60px]" aria-hidden>{frac < 0.5 ? '🌱' : frac < 0.95 ? '🌿' : '🌳'}</div>
      <Bar v={frac * 100} color="#4ade80" className="mx-auto mt-6 !h-1.5 max-w-[382px]" />
      <div className="mt-5 flex flex-wrap justify-center gap-3">
        <button onClick={going ? pause : start} className="btn h-[46px] rounded-2xl bg-emerald-400 px-8 font-bold text-emerald-950 hover:bg-emerald-300">{going ? <><Pause size={16} />Pause</> : <><Play size={16} />{run ? 'Resume' : 'Start focus'}</>}</button>
        <button disabled={!run} onClick={() => confirm('Reset this session?') && G(() => ({ run: null }))} className="btn h-[46px] rounded-2xl border border-emerald-200/20 bg-emerald-200/10 px-8 font-bold hover:bg-emerald-200/20 disabled:!opacity-100"><RotateCcw size={16} />Reset</button>
        <button disabled={!run} onClick={quit} className="btn h-[46px] rounded-2xl px-8 text-orange-300 hover:bg-orange-300/10 disabled:!opacity-80"><Skull size={16} />End early</button>
      </div>
    </section>
  )
}

const unlocked = (g) => new Set(['starter', ...MISSIONS.filter((m) => g.claimed[m.id]).map((m) => m.tree), ...Object.keys(g.bought)])

export default function Greenhouse() {
  const { s, set } = useStore()
  const g = s.garden
  const [area, setArea] = useState(0)
  const [plot, setPlot] = useState(null)
  const [hist, setHist] = useState(false)
  const G = (o) => set((x) => ({ garden: { ...x.garden, ...(typeof o === 'function' ? o(x.garden) : o) } }))
  const done = g.sessions.filter((x) => x.ok)
  const mins = done.reduce((a, x) => a + x.min, 0)
  const today = done.filter((x) => dayKey(x.at) === dayKey()).reduce((a, x) => a + x.min, 0)
  const fs = streaks([...new Set(done.map((x) => dayKey(x.at)))]).cur
  // Each finished or ended session takes its chosen plot if free, else the next free one.
  const map = useMemo(() => { const m = {}; for (const x of g.sessions) { let p = x.plot; if (p == null || m[p]) for (p = 0; m[p]; p++); m[p] = x } return m }, [g.sessions])
  let free = 0
  while (map[free]) free++
  const target = plot != null && !map[plot] ? plot : free
  const open = Math.floor(done.length / 4) + 1
  const M = MODES[g.mode]
  const here = PLOTS.map((_, i) => map[area * 4 + i])
  const alive = here.filter((x) => x?.ok).length
  const have = { sessions: done.length, minutes: mins }
  const goal = Math.floor(done.length / 5) * 5 + 5
  const week = [...Array(7)].map((_, i) => { const d = new Date(); const off = (d.getDay() + 1) % 7; return new Date(d - (off - i) * DAY) })
  const minsOn = (d) => done.filter((x) => dayKey(x.at) === dayKey(d)).reduce((a, x) => a + x.min, 0)
  return (
    <Page className="space-y-7 pt-10">
      <section className={`${panel} rise relative overflow-hidden rounded-[32px] bg-gradient-to-br from-transparent to-emerald-400/10 p-9 lg:h-[245px] lg:pt-[45px]`}>
        <svg aria-hidden className="absolute inset-y-0 right-0 h-full opacity-20" viewBox="0 0 400 245" fill="none" stroke="#a7f3d0"><circle cx="160" cy="315" r="150" /><circle cx="205" cy="-10" r="200" /></svg>
        <p className="eyebrow relative text-xs tracking-[.24em] !text-emerald-300"><Sparkles size={16} />The focus sanctuary</p>
        <h1 className="relative mt-3 font-serif text-4xl font-bold tracking-tight sm:text-6xl">Grow something <span className="text-emerald-300">lasting.</span></h1>
        <p className="relative mt-3 max-w-[600px] text-base leading-[26px] text-fg/80">A quiet corner for deep work. Every finished session takes root in your personal garden.</p>
        <div className="absolute right-9 top-[62px] hidden size-[120px] flex-col items-center justify-center rounded-full border border-emerald-200/25 bg-[#14322f] text-center text-white [[data-theme=light]_&]:border-emerald-700/25 [[data-theme=light]_&]:bg-emerald-100 shadow-[0_0_50px_rgba(110,231,183,.18)] lg:flex"><Leaf size={42} strokeWidth={1.7} className="text-emerald-200" /><b className="mt-1 text-[11px] text-emerald-100 leading-4 tracking-[.14em]">FOCUS<br />FIRST</b></div>
        <div className="relative mt-5 flex gap-3 lg:absolute lg:bottom-5 lg:right-9 lg:mt-0">{[[TreePine, `${done.length} trees planted`, 'text-emerald-300'], [Flame, `${fs} day streak`, 'text-amber-300']].map(([I, t, c]) => <span key={t} className="flex items-center gap-2 rounded-full bg-black/20 px-3 py-1.5 text-[11.5px] text-fg/80"><I size={15} className={c} />{t}</span>)}</div>
      </section>

      <section className="rise overflow-hidden rounded-[32px] border border-emerald-200/20 bg-[#0d1a1e]" style={{ animationDelay: '80ms' }}>
        <div className="sky relative h-[556px] overflow-hidden text-white" style={{ background: M.sky }}>
          <div aria-hidden className="absolute size-[260px] rounded-full" style={{ left: '66%', top: -60, background: `radial-gradient(circle, ${M.glow}, transparent 70%)` }} />
          <div aria-hidden className="absolute right-[86px] top-[27px] size-[144px] rounded-full" style={{ background: M.orb }} />
          <div aria-hidden className="absolute h-[218px] w-[170%]" style={{ left: '-5%', top: 234, borderRadius: '50%', background: M.hill }} />
          <div aria-hidden className="absolute h-[60px] w-[70%] rounded-[50%] bg-black/30" style={{ left: '-25%', top: 305 }} />
          <div aria-hidden className="absolute inset-x-0 bottom-0 top-[312px]" style={{ background: `radial-gradient(ellipse 30% 70% at 20% 30%, ${M.g[0]}, transparent), linear-gradient(100deg, ${M.g[1]}, ${M.g[2]})` }}>
            <div className="absolute inset-0" style={{ clipPath: 'polygon(48% 0, 53.1% 0, 65.2% 100%, 36.4% 100%)', background: 'linear-gradient(90deg,#5b6c55,#7a806c 38%,#4f6656)' }} />
            <div className="absolute h-8 w-[19%] rounded-[50%] border border-cyan-200/50 bg-cyan-300/40" style={{ left: '72%', bottom: 13, transform: 'rotate(-5deg)' }} />
          </div>
          <div className="absolute left-[29px] top-7"><p className="eyebrow text-[11px] !text-emerald-300"><Sparkles size={13} />Garden view</p><h2 className="mt-2 font-serif text-3xl font-bold leading-9">Your focus garden</h2><p className="mt-1 text-sm text-white/75">{done.length ? `${done.length} ${done.length === 1 ? 'tree is' : 'trees are'} growing · complete a session to plant the next one` : 'Your first seed is waiting · complete a session to plant the next one'}</p></div>
          <span className="absolute right-7 top-7 hidden items-center gap-2 rounded-full bg-slate-700/35 px-3.5 py-2 text-xs text-white/80 sm:flex"><Sparkles size={14} className="text-amber-300" />Every session leaves a mark</span>
          <div className="absolute right-[18px] top-[157px] flex rounded-full bg-[#25464c]/90 p-1">{Object.entries(MODES).map(([k, m]) => <button key={k} aria-label={m.name} aria-pressed={g.mode === k} onClick={() => G({ mode: k })} className={`flex size-[31px] items-center justify-center rounded-full ${g.mode === k ? 'bg-white/20' : 'text-white/60 hover:text-white'}`}><m.icon size={14} className={k === 'dusk' ? '[&_path]:fill-current' : ''} /></button>)}</div>
          <div className="absolute right-[18px] top-[200px] flex h-[43px] w-[163px] items-center justify-between rounded-2xl bg-[#10292c] px-3 text-xs"><button aria-label="Previous area" disabled={!area} onClick={() => setArea(area - 1)} className="p-1 disabled:opacity-30"><ChevronLeft size={16} /></button><b>Area {area + 1} <span className="font-normal text-white/60">/ {AREAS}</span></b><button aria-label="Next area" disabled={area === AREAS - 1} onClick={() => setArea(area + 1)} className="p-1 disabled:opacity-30"><ChevronRight size={16} /></button></div>
          <b className="absolute left-10 top-[346px] text-[11px] tracking-[.14em]">AREA {area + 1}</b>
          {PLOTS.map(([x, y], i) => {
            const n = area * 4 + i
            const t = here[i]
            return (
              <div key={n} className="absolute" style={{ left: `${x}%`, top: `${y}%` }}>
                {t ? <div title={`${TREES.find((q) => q.id === t.tree)?.name}, ${t.min} min${t.ok ? '' : ' (withered)'}`} className="absolute bottom-0 -translate-x-1/2"><Tree kind={t.tree} dead={!t.ok} /></div>
                  : <button aria-label={`Plant in plot ${i + 1} of area ${area + 1}`} disabled={area >= open || !!g.run} onClick={() => setPlot(n)} className={`absolute flex h-[18px] w-[34px] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-[50%] border border-dashed text-sm leading-none before:absolute before:-inset-3 ${target === n && plot != null ? 'border-amber-300 bg-amber-300/25' : 'border-white/45 hover:border-white'}`}>+</button>}
              </div>
            )
          })}
          {g.bought.fern && <svg aria-hidden viewBox="0 0 60 40" className="absolute bottom-10 left-[6%] w-20">{[-26, -16, -6, 6, 16, 26].map((x) => <path key={x} d={`M30 40 Q${30 + x / 2} ${12 + Math.abs(x) / 3} ${30 + x} ${10 + Math.abs(x) / 1.4}`} stroke="#8fd07a" strokeWidth="3" fill="none" strokeLinecap="round" />)}</svg>}
          {g.bought.orchid && <svg aria-hidden viewBox="0 0 40 60" className="absolute bottom-10 left-[70%] w-12"><path d="M20 60 Q18 38 22 18" stroke="#5f9b54" strokeWidth="3" fill="none" />{[0, 72, 144, 216, 288].map((r) => <ellipse key={r} cx="22" cy="9" rx="5" ry="8" fill="#6f9bff" transform={`rotate(${r} 22 17)`} />)}<circle cx="22" cy="17" r="4" fill="#f3e08a" /></svg>}
          <span className="absolute bottom-4 left-4 flex items-center gap-1.5 text-[11.5px] text-white/85"><Leaf size={14} className="text-emerald-300" />{alive}/4 plots alive</span>
          {open < AREAS && <span className="absolute bottom-4 right-4 text-[11.5px] text-amber-100/90">Area {open + 1} unlocks after {open * 4} trees</span>}
        </div>
        <p className="flex h-[41px] items-center gap-2 px-7 text-xs text-white/70"><i className="size-2 rounded-full bg-amber-300" />{done.length ? 'Start a focus session — your next tree will grow in the highlighted plot.' : 'Start a focus session — your first tree will grow in the highlighted plot.'}</p>
      </section>

      <div className="grid items-start gap-6 lg:grid-cols-[1.05fr_.95fr]">
        <Timer plot={target} />
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">{[["Today's focus", `${today} min`, 'text-emerald-300', 'mint'], ['Focus streak', `${fs} days`, 'text-cyan-200', 'sky'], ['Living trees', done.length, 'text-lime-300', 'lime'], ['Withered', g.sessions.length - done.length, 'text-orange-200', 'orange']].map(([n, v, c, tone]) => <div key={n} className={`${panel} h-[149px] p-5`}><Tile icon={Leaf} size={36} r={18} k={0.45} tone={tone} /><p className="mt-4 text-xs font-bold uppercase tracking-[.05em] text-muted">{n}</p><b className={`mt-1 block text-3xl leading-9 ${c} [[data-theme=light]_&]:text-emerald-700`}>{v}</b></div>)}</div>
          <div className="rounded-[20px] border border-sky-300/20 bg-sky-500/[.06] p-6"><div className="flex items-center justify-between"><h3 className="flex items-center gap-2 text-sm font-bold tracking-tight"><CalendarDays size={16} className="text-cyan-300" />Recent focus days</h3><button onClick={() => setHist(true)} className="btn-s px-3">View full history</button></div>
            <div className="-mx-1 mt-4 grid grid-cols-7 text-center text-[11px] text-muted">{week.map((d) => { const n = minsOn(d); return <div key={d} title={`${n} min`}>{d.toLocaleDateString('en', { weekday: 'short' })}<span className={`mx-auto mt-2 flex size-8 items-center justify-center rounded-full border text-[11px] ${n ? 'border-emerald-400 bg-emerald-400/25 font-bold text-emerald-300' : 'border-line bg-white/5'}`}>{n || <i className="size-[5px] rounded-full bg-muted" />}</span></div> })}</div></div>
          <div className={`${panel} flex items-center gap-4 p-5`}><Tile icon={Sparkles} size={48} r={14} tone="amber" /><div><h3 className="font-bold">Small sessions, big forest</h3><p className="mt-1.5 text-sm text-muted">Stay consistent and watch your quiet effort become a living landscape.</p></div></div>
        </div>
      </div>

      <div className="grid gap-x-6 gap-y-7 lg:grid-cols-[1.1fr_.9fr]">
        <section className={`${panel} p-6`}><h2 className="flex items-center gap-2 text-lg font-bold tracking-tight"><Target size={20} className="text-amber-300" />Today’s mission</h2>
          <div className="mt-2.5 flex items-center justify-between gap-4"><div><b className="text-base">Build a 50-minute focus habit</b><p className="mt-0.5 text-sm text-muted">{today >= 50 ? 'Done for today. Come back tomorrow.' : `${50 - today} minutes left to complete today’s mission.`}</p></div><b className="flex size-14 items-center justify-center rounded-full border-4 border-amber-200/30 text-sm text-amber-200">{Math.min(100, today * 2)}%</b></div>
          <Bar v={today * 2} color="#fcd34d" className="mt-5" /><p className="mt-5 flex gap-2 text-xs text-muted"><span className="rounded-full bg-white/5 px-3 py-1.5">Reward: new garden growth</span><span className="rounded-full bg-white/5 px-3 py-1.5">Resets every day</span></p></section>
        <section className="rounded-[20px] border border-sky-300/20 bg-sky-500/10 p-6"><h2 className="flex items-center gap-2 text-lg font-bold tracking-tight"><Award size={20} className="text-cyan-300" />Next growth milestone</h2>
          <div className="mt-3 flex items-center justify-between"><div><b className="text-3xl text-cyan-200 [[data-theme=light]_&]:text-cyan-700">{done.length}<span className="text-base text-muted">/{goal}</span></b><p className="mt-1 text-sm text-muted">{goal - done.length} more trees to unlock a bigger canopy.</p></div><Zap size={34} className="text-teal-300" /></div>
          <Bar v={(done.length % 5) * 20} color="#67e8f9" className="mt-5" /><p className="mt-4 text-xs text-muted">Milestones are based on completed focus sessions.</p></section>
        <section className="rounded-[20px] border border-amber-200/20 bg-gradient-to-br from-yellow-400/[.12] to-lime-300/[.05] p-6"><h2 className="flex items-center gap-2 text-lg font-bold tracking-tight"><Coins size={20} className="text-amber-300" />How to earn coins</h2>
          <p className="mt-3.5 rounded-2xl border border-amber-200/20 bg-amber-200/5 px-3 py-3 text-sm"><b className="text-amber-200 [[data-theme=light]_&]:text-amber-700">1 focus minute = 1 coin.</b> Coins are awarded when you complete the session.</p><p className="mt-3.5 text-sm text-muted">Finish longer sessions to earn more coins. Ending a session early does not award coins.</p><p className="mt-3 text-sm text-muted">You can also claim the coin rewards shown on completed missions. Mission requirements and tree unlock conditions stay unchanged.</p></section>
        <section className={`${panel} p-6`}><div className="flex items-center justify-between"><h2 className="flex items-center gap-2 text-lg font-bold tracking-tight"><Target size={20} className="text-emerald-300" />Mission board</h2><b className="flex items-center gap-2 rounded-full border border-amber-200/25 bg-amber-200/10 px-3 py-2 text-xs text-amber-200 [[data-theme=light]_&]:text-amber-700"><Coins size={15} />{g.coins}</b></div>
          <div className="mt-4 space-y-3">{MISSIONS.map((m) => {
            const v = Math.min(m.goal, have[m.of])
            const hot = m.lvl === 'IMPOSSIBLE'
            const claim = v >= m.goal && !g.claimed[m.id]
            return (
              <div key={m.id} className={`flex min-h-[99px] gap-3 rounded-[20px] border p-3 ${hot ? 'border-violet-300/30 bg-violet-500/10' : 'border-line/80 bg-white/[.02]'}`}><Tile icon={hot ? Star : Leaf} size={38} r={12} tone={hot ? 'violet' : 'mint'} />
                <div className="min-w-0 flex-1"><p className="flex flex-wrap items-center gap-2"><b>{m.name}</b><span className={`rounded-full px-2 py-0.5 text-[9px] font-bold tracking-[.1em] ${hot ? 'bg-violet-400/25' : 'bg-white/10 text-fg/70'}`}>{m.lvl}</span></p><p className="mt-1 text-xs text-muted">{m.hint} · {TREES.find((t) => t.id === m.tree).name}</p><div className="mt-2.5 flex items-center gap-3"><Bar v={v / m.goal * 100} color={hot ? '#a78bfa' : '#4ade80'} className="!h-1.5 flex-1" /><span className="text-xs text-muted">{v}/{m.goal}</span></div></div>
                {claim ? <button onClick={() => G((x) => ({ claimed: { ...x.claimed, [m.id]: Date.now() }, coins: x.coins + m.coins }))} className="btn-p h-8 px-3 text-xs">Claim {m.coins}</button> : g.claimed[m.id] ? <span className="text-xs text-emerald-400">Claimed</span> : <LockKeyhole size={16} className="mt-1 text-muted" />}
              </div>
            )
          })}</div></section>
        <section className={`${panel} p-6`}><div className="mb-4 flex items-center justify-between"><h2 className="flex items-center gap-2 text-lg font-bold tracking-tight"><TreePine size={20} className="text-emerald-300" />Garden shop</h2><span className="text-xs text-muted">Spend your focus coins</span></div>
          <div className="space-y-3">{SHOP.map((x) => { const own = g.bought[x.id]; return <div key={x.id} className="flex items-center gap-3 rounded-2xl border border-line/80 p-3"><Tile icon={TreePine} size={38} r={12} tone="mint" /><div className="flex-1"><b className="text-sm">{x.name}</b><p className="text-xs text-muted">{x.hint}</p></div><button disabled={own || g.coins < x.price} onClick={() => G((q) => ({ coins: q.coins - x.price, bought: { ...q.bought, [x.id]: Date.now() } }))} className="btn-s"><Coins size={13} />{own ? 'Owned' : x.price}</button></div> })}</div></section>
      </div>
      {hist && <Modal w="max-w-xl" title="Focus history" sub={`${done.length} finished, ${g.sessions.length - done.length} ended early`} onClose={() => setHist(false)}>{g.sessions.length ? <ul className="space-y-2">{[...g.sessions].reverse().map((x) => <li key={x.id} className="flex justify-between rounded-xl border border-line px-4 py-2 text-sm"><span>{new Date(x.at).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' })}</span><span className={x.ok ? 'text-emerald-400' : 'text-orange-300'}>{x.min} min {x.ok ? '' : '· withered'}</span></li>)}</ul> : <p className="py-10 text-center text-muted">No sessions yet.</p>}</Modal>}
    </Page>
  )
}
