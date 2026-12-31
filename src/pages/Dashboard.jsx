import { useEffect, useState } from 'react'
import { Book, Brain, ChartNoAxesColumn, ChevronRight, CircleAlert, Flame, Layers, Timer, TrendingUp, Trophy } from 'lucide-react'
import { dueCards, streaks, totals, useStore } from '../store.jsx'
import { MODULES, SUBJECTS } from '../data.js'
import { Bar, Page, Tile } from '../ui.jsx'

function Countdown() {
  const { s: { countdown: c } } = useStore()
  const [now, setNow] = useState(Date.now())
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t) }, [])
  const left = new Date(c.date) - now
  const parts = [['Days', 864e5, 1e9], ['Hours', 36e5, 24], ['Minutes', 6e4, 60], ['Seconds', 1e3, 60]]
  return (
    <section className="rise relative rounded-[20px] border border-teal-500/35 bg-gradient-to-br from-teal-500/15 via-teal-500/[.07] to-transparent p-5" style={{ animationDelay: '60ms' }}>
      <div className="flex items-start gap-3">
        <Tile icon={Timer} size={36} r={18} className="mt-0.5" />
        <div><h2 className="text-base font-bold leading-5">{c.title}</h2><p className="text-xs text-muted">{c.sub}</p></div>
      </div>
      {left > 0
        ? <div className="mt-5 grid grid-cols-4 gap-3">{parts.map(([n, u, m]) => <div key={n} className="rounded-xl border border-teal-500/25 bg-teal-500/10 py-3 text-center"><div className="text-2xl font-bold tabular-nums text-primary">{Math.floor(left / u) % m}</div><div className="text-[11px] text-muted">{n}</div></div>)}</div>
        : <p className="mt-4 text-center text-sm font-bold text-primary">Time's up 🎯</p>}
    </section>
  )
}

const Stat = ({ label, icon, tone = 'teal', i, children }) => (
  <div className={`rise card flex h-[163px] flex-col p-6 transition hover:border-primary/50 ${tone === 'red' ? 'bg-gradient-to-r from-card/60 to-red-500/[.03]' : ''}`} style={{ animationDelay: `${120 + i * 60}ms` }}>
    <div className="flex items-start justify-between"><span className="mt-2 text-xs font-bold uppercase tracking-[.08em] text-muted">{label}</span><Tile icon={icon} size={36} r={11} k={0.45} tone={tone} /></div>
    {children}
  </div>
)

export default function Dashboard() {
  const { s } = useStore()
  const t = totals(s)
  const { cur, best } = streaks(s.days)
  const due = Math.min(20, dueCards(s).length)
  const m = MODULES[0]
  const count = (id) => ({ subs: id === 'b' ? SUBJECTS.length : 0, lecs: id === 'b' ? s.lectures.length : 0 })
  return (
    <Page className="space-y-10 pt-[38px]">
      <div className="rise"><h1 className="h1">Mission Control</h1><p className="mt-2 text-lg text-muted">Your study progress at a glance. Stay sharp.</p></div>
      <div className="grid gap-5 lg:grid-cols-2">
        <section className="topline rise group relative overflow-hidden rounded-[20px] border border-emerald-500/30 bg-gradient-to-br from-emerald-500/[.06] to-transparent p-5 transition hover:border-emerald-400/60 lg:h-[270px]">
          <a href="#/module/b" className="flex items-center gap-4 border-b border-line/60 pb-[15px]">
            <Tile icon={m.icon} size={40} r={12} tone="indigo" />
            <span className="min-w-0 flex-1">
              <span className="inline-block rounded-full border border-emerald-500/35 bg-emerald-500/15 -mt-[3px] px-2 py-0.5 text-xs font-medium leading-4 text-emerald-400">⭐ Current Module</span>
              <span className="mt-1 block text-base font-bold leading-[22px] transition group-hover:text-emerald-400">{m.name}</span>
              <span className="block truncate text-xs text-muted sm:max-w-[455px]">{m.desc}</span>
            </span>
            <ChevronRight size={18} className="text-emerald-400 opacity-0 transition group-hover:opacity-100" />
          </a>
          <p className="mb-2 mt-3.5 text-[10px] font-bold uppercase tracking-[.12em] text-emerald-500/80">Subjects</p>
          <div className="flex flex-wrap gap-2">{SUBJECTS.map((x) => <a key={x.id} href={`#/subject/${x.id}`} className="rounded-xl border border-emerald-500/25 bg-emerald-500/[.08] px-3 py-1 text-xs font-medium leading-5 text-emerald-400/70 transition hover:border-emerald-400/60 hover:text-emerald-300">{x.name}</a>)}</div>
        </section>
        <Countdown />
      </div>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Overall progress" icon={TrendingUp} i={0}><div className="mt-2 text-4xl font-bold">{t.overall}%</div><Bar v={t.overall} className="mt-5" /></Stat>
        <Stat label="Lectures" icon={Book} i={1}><div className="mt-2 text-4xl font-bold">{t.opened} <span className="text-xl font-normal text-muted">/ {t.lectures}</span></div><p className="mt-3 text-xs text-muted">Viewed</p></Stat>
        <Stat label="Flashcards" icon={Brain} i={2}><div className="mt-2 text-4xl font-bold">{t.done}</div><p className="mt-3 text-xs text-muted">Completed</p></Stat>
        <Stat label="Mistakes" icon={CircleAlert} tone="red" i={3}><div className="mt-2 text-4xl font-bold">{t.mistakes}</div><p className="mt-3 text-xs text-muted">To review</p></Stat>
      </div>
      <div className="rise grid gap-4 lg:grid-cols-[1fr_266px_277px]" style={{ animationDelay: '300ms' }}>
        <a href="#/greenhouse" className="flex h-[97px] items-center gap-4 rounded-[20px] border border-orange-500/50 bg-gradient-to-r from-orange-500/10 to-orange-500/[.03] px-5 transition hover:border-orange-400">
          <span className="flex size-14 shrink-0 flex-col items-center justify-center rounded-2xl border border-orange-500/40 bg-orange-500/20 text-orange-400"><Flame size={22} /><b className="text-sm leading-4">{cur}</b></span>
          <span className="flex-1"><b className="block text-[15px] leading-5">{cur > 1 ? `${cur} days in a row 🔥` : `Day ${cur} — keep it up 🔥`}</b><span className="block text-xs leading-5 text-muted">Longest streak: {best} days</span></span><ChevronRight size={17} className="text-muted" />
        </a>
        {[['badges', 'Your Badges', 'View all achievements', Trophy, 'teal'], ['analytics', 'My Analytics', 'Mastery and weak spots', ChartNoAxesColumn, 'green']].map(([k, a, b, I, tone]) => (
          <a key={k} href={`#/${k}`} className={`flex h-[97px] items-center gap-4 rounded-[20px] border bg-gradient-to-br to-transparent px-5 transition hover:border-primary/60 ${tone === 'teal' ? 'border-teal-500/30 from-teal-500/10' : 'border-emerald-500/25 from-emerald-500/10'}`}>
            <Tile icon={I} size={56} r={16} k={0.42} tone={tone} /><span className="flex-1"><b className="block text-[15px] leading-5">{a}</b><span className="block whitespace-nowrap text-xs leading-5 text-muted">{b}</span></span><ChevronRight size={17} className="text-muted" />
          </a>
        ))}
      </div>
      <div className="!mb-0">
        <a href="#/review" className="rise flex min-h-[90px] flex-wrap items-center gap-4 rounded-[20px] border border-teal-500/30 bg-gradient-to-r from-teal-500/15 to-transparent px-5 py-4 transition hover:border-primary/60" style={{ animationDelay: '360ms' }}>
          <Tile icon={Flame} size={48} r={14} k={0.42} />
          <span className="flex-1"><b className="block text-base leading-6">{due ? `${due} cards due for review today` : 'No cards due today'}</b><span className="block text-sm leading-5 text-muted">Daily review with spaced repetition (SM-2) — don't skip it</span></span>
          <span className="btn rounded-[10px] bg-primary px-3 py-1.5 text-[13px] text-onprimary"><Brain size={15} />Start Review</span><ChevronRight size={18} className="text-muted" />
        </a>
        <div className="flex items-center gap-3"><Tile icon={Layers} size={40} r={12} /><div><h2 className="text-2xl font-bold leading-8 tracking-tight text-brand">Curriculum</h2><p className="text-sm leading-5 text-muted">Your medical modules</p></div></div>
        <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {MODULES.map((x, i) => (
            <a key={x.id} href={`#/module/${x.id}`} className={`rise group relative overflow-hidden rounded-[20px] border p-6 transition ${x.current ? 'topline border-emerald-500/30 bg-gradient-to-br from-emerald-500/10 to-transparent' : 'border-line/40 bg-card/50 hover:border-primary/40'}`} style={{ animationDelay: `${i * 70}ms` }}>
              <div className="flex gap-3"><Tile icon={x.icon} tone={x.tone} />
                <div className="flex-1">{x.current && <span className="-mt-0.5 mb-1.5 inline-block rounded-full border border-emerald-500/35 bg-emerald-500/15 px-2 py-0.5 text-xs font-medium leading-4 text-emerald-400">⭐ Current</span>}<h3 className="text-xl font-bold leading-[25px] tracking-tight transition group-hover:text-primary">{x.name}</h3></div>
                <ChevronRight size={17} className="text-primary opacity-0 transition group-hover:opacity-100" /></div>
              <p className="mt-2.5 line-clamp-2 text-sm leading-[22px] text-muted">{x.desc}</p>
              <p className="mt-6 flex items-center gap-6 text-xs text-muted">
                <span className="flex items-center gap-2"><Layers size={16} className="text-teal-500" /><b className="text-[15px] font-medium text-fg/80">{count(x.id).subs}</b> Subjects</span>
                <span className="flex items-center gap-2"><Book size={16} className="text-teal-500" /><b className="text-[15px] font-medium text-fg/80">{count(x.id).lecs}</b> Lectures</span>
              </p>
            </a>
          ))}
        </div>
      </div>
    </Page>
  )
}
