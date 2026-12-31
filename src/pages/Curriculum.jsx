import { useState } from 'react'
import { Activity, BookOpen, Brain, ChevronRight, FileQuestion, FileText, FlaskConical, Layers, Trash2 } from 'lucide-react'
import { pct, useStore } from '../store.jsx'
import { MODULES, SUBJECTS } from '../data.js'
import { Back, Empty, Marks, Page, Tile, TypeBadge } from '../ui.jsx'

export const moduleCounts = (s, id) => (id === 'b' ? [SUBJECTS.length, s.lectures.length] : [0, 0])

export const RowCard = ({ href, icon, tone, title, sub, size = 44 }) => (
  <a href={href} className="rise card group flex min-h-[102px] items-center gap-4 p-6 transition hover:border-primary/60">
    <Tile icon={icon} tone={tone} size={size} />
    <span className="flex-1"><span className="block text-xl font-bold leading-7 tracking-tight transition group-hover:text-primary">{title}</span><span className="mt-1 block text-sm text-muted">{sub}</span></span>
    <ChevronRight size={20} className="text-fg/70 transition group-hover:text-primary" />
  </a>
)

export const ModuleGrid = ({ s, href }) => (
  <div className="grid gap-4 md:grid-cols-2">{MODULES.map((m) => { const [a, b] = moduleCounts(s, m.id); return <RowCard size={48} key={m.id} href={href(m.id)} icon={m.icon} tone={m.tone} title={m.name} sub={`${a} subjects · ${b} lectures`} /> })}</div>
)

export function Curriculum() {
  const { s } = useStore()
  return (
    <Page w="max-w-6xl" className="pt-8">
      <p className="eyebrow"><Layers size={16} />Learning path</p>
      <h1 className="h1 mt-2 !tracking-normal">Curriculum</h1>
      <p className="mb-8 mt-2.5 text-base text-muted">Explore your modules, subjects, and lectures.</p>
      <ModuleGrid s={s} href={(id) => `#/module/${id}`} />
    </Page>
  )
}

const KINDS = [
  ['IL', 'IL lectures', BookOpen, 'border-teal-500/25 bg-teal-500/15', 'text-teal-300'],
  ['Lab', 'Lab lectures', FlaskConical, 'border-amber-500/20 bg-amber-500/10', 'text-amber-400'],
  ['TBL', 'TBL lectures', Brain, 'border-violet-500/25 bg-violet-500/15', 'text-violet-300'],
  ['Multi', 'Multidisciplinary', Activity, 'border-sky-500/30 bg-sky-500/15', 'text-sky-300'],
]
export function Module({ args: [id] }) {
  const { s } = useStore()
  const m = MODULES.find((x) => x.id === id) || MODULES[0]
  const subs = SUBJECTS.filter((x) => x.module === m.id)
  return (
    <Page w="max-w-6xl" className="pt-9">
      <Back to="#/">Back to Dashboard</Back>
      <Tile icon={m.icon} tone={m.tone} size={74} r={16} className="mt-9 flex" />
      <h1 className="h1 mt-6">{m.name}</h1>
      <p className="mt-5 max-w-3xl text-xl leading-8 text-muted">{m.desc}</p>
      <h2 className="mb-6 mt-14 flex items-center gap-3 text-2xl font-bold">Subjects<span className="rounded-full border border-primary/40 bg-primary/15 px-3 py-1 text-sm text-primary">{subs.length}</span></h2>
      {!subs.length && <Empty icon={BookOpen} title="No subjects yet."><p className="mt-1 text-sm text-muted">This module has no lectures so far.</p></Empty>}
      <div className="grid gap-5 lg:grid-cols-2">
        {subs.map((x, i) => {
          const l = s.lectures.filter((q) => q.subject === x.id)
          return (
            <a key={x.id} href={`#/subject/${x.id}`} className="rise group rounded-3xl border border-line/80 bg-card/70 p-6 transition hover:border-primary/50" style={{ animationDelay: `${i * 40}ms` }}>
              <div className="flex items-center gap-3 border-b border-line/60 pb-4"><Tile icon={x.icon} tone={x.tone} size={48} r={14} /><div><h3 className="text-xl font-bold leading-6 tracking-tight transition group-hover:text-primary">{x.name}</h3><p className="mt-1 flex items-center gap-1.5 text-sm text-muted"><BookOpen size={16} className="text-teal-400" />{l.length} total lectures</p></div></div>
              <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
                {KINDS.map(([k, label, I, box, ic]) => <div key={k} className={`flex h-[89px] flex-col items-center justify-center rounded-2xl border ${k === 'IL' && x.id !== 'guide' ? 'border-indigo-500/25 bg-indigo-500/15' : box}`}><I size={20} className={k === 'IL' && x.id !== 'guide' ? 'text-indigo-300' : ic} /><b className="mt-0.5 text-lg leading-6">{l.filter((q) => q.type === k).length}</b><span className="text-[11px] font-medium text-muted">{label}</span></div>)}
              </div>
            </a>
          )
        })}
      </div>
    </Page>
  )
}

export const Filters = ({ value, onChange, types }) => ['All', ...types].map((t) => (
  <button key={t} aria-pressed={value === t} onClick={() => onChange(t)} className={`rounded-full border px-4 py-1.5 text-sm font-bold leading-5 transition ${value === t ? 'border-primary/70 bg-primary/25 text-primary' : 'border-line/50 text-muted hover:text-fg'}`}>{t}</button>
))

export function Subject({ args: [id] }) {
  const { s, set } = useStore()
  const sub = SUBJECTS.find((x) => x.id === id) || SUBJECTS[1]
  const all = s.lectures.filter((l) => l.subject === sub.id)
  const types = [...new Set(all.map((l) => l.type))]
  const [f, setF] = useState('All')
  const has = (l, k) => /^anatomy-[123]$/.test(l.id) || s.files[`${l.id}/${k}`]
  const info = (icon, label, on) => { const I = icon; return <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-[3px] text-[11px] font-medium ${on ? 'border-primary/60 bg-primary/15 text-primary' : 'border-line/60 text-fg/75'}`}><I size={13} />{label}</span> }
  return (
    <Page w="max-w-5xl" className="pt-9">
      <Back to={`#/module/${sub.module}`}>Back to Module</Back>
      <h1 className="h1 mt-9">{sub.name}</h1>
      <div className="card mt-9 grid h-[77px] grid-cols-3 items-center text-center">
        {[[pct(all, s, 'study') + '%', 'Studied', 'text-emerald-400'], [pct(all, s, 'mcq') + '%', 'MCQs done', 'text-violet-400'], [all.filter((l) => s.marks[l.id]?.hard).length, '🔥 Hard lectures', 'text-orange-400']].map(([v, n, c]) => <div key={n}><b className={`block text-xl leading-6 ${c}`}>{v}</b><span className="text-xs text-muted">{n}</span></div>)}
      </div>
      <div className="mb-2 mt-4 flex gap-2"><Filters value={f} onChange={setF} types={types} /></div>
      <div className="space-y-4">
        {all.filter((l) => f === 'All' || l.type === f).map((l) => (
          <article key={l.id} className="rise card group relative p-6 transition hover:border-primary/60">
            <div className="flex items-center gap-3 border-b border-line/60 pb-6"><span className="flex size-7 shrink-0 items-center justify-center rounded-lg border border-primary/30 bg-primary/20 text-xs font-bold text-primary">{all.indexOf(l) + 1}</span>
              <h2 className="text-xl font-bold leading-7 tracking-tight transition group-hover:text-primary"><a href={`#/lecture/${l.id}`} className="after:absolute after:inset-0">{l.title}</a></h2><TypeBadge type={l.type} /><ChevronRight size={18} className="ml-auto text-primary opacity-0 transition group-hover:opacity-100" /></div>
            <div className="relative mt-4 flex w-fit flex-wrap items-center gap-2 pb-1">
              <Marks id={l.id} />{info(FileText, 'PDF', has(l, 'pdf'))}{info(BookOpen, 'Summary', has(l, 'summary'))}{info(Brain, (s.cards[l.id] || []).length)}{info(FileQuestion, (s.quiz[l.id] || []).length)}
              {s.user.admin && <button aria-label={`Delete ${l.title}`} className="ml-2 p-1 text-fg/70 hover:text-red-500" onClick={() => confirm(`Delete "${l.title}"? This cannot be undone.`) && set((p) => ({ lectures: p.lectures.filter((q) => q.id !== l.id) }))}><Trash2 size={17} /></button>}
            </div>
          </article>
        ))}
      </div>
    </Page>
  )
}
