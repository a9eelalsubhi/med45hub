import { useState } from 'react'
import { BookOpen, ChevronRight, ClipboardCheck, FlaskConical, Filter, Search } from 'lucide-react'
import { pct, useStore } from '../store.jsx'
import { MODULES, SUBJECTS } from '../data.js'
import { Bar, Empty, Marks, Page, TypeBadge } from '../ui.jsx'
import { ModuleGrid, RowCard } from './Curriculum.jsx'

function Row({ l, i }) {
  const { s, set } = useStore()
  const saved = s.notes[l.id] || ''
  const [t, setT] = useState(saved)
  const studied = s.marks[l.id]?.study
  return (
    <article className="rise card relative grid overflow-hidden rounded-[20px] transition hover:border-primary/60 md:grid-cols-[1fr_359px]" style={{ animationDelay: `${Math.min(i, 8) * 40}ms` }}>
      <span aria-hidden className={`absolute inset-y-0 left-0 w-1 ${l.type === 'Lab' ? 'bg-violet-400' : 'bg-emerald-400'}`} />
      <div className="p-7 pb-6 md:min-h-[203px]">
        <div className="flex gap-4"><span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-field text-fg/80">{l.type === 'Lab' ? <FlaskConical size={16} /> : <BookOpen size={16} />}</span>
          <div><h3 className="flex items-center gap-2 text-xl font-bold leading-7 tracking-tight"><a className="hover:text-primary" href={`#/lecture/${l.id}`}>{l.title}</a><TypeBadge type={l.type} green={l.type === 'IL'} /></h3><p className="mt-1 text-xs text-muted">{studied ? 'Studied' : 'Not studied yet'}</p></div></div>
        <div className="mt-7 flex flex-wrap gap-3"><Marks id={l.id} variant="bare" /></div>
      </div>
      <div className="border-line/40 p-6 md:border-l">
        <div className="mb-2 flex justify-between text-xs"><label htmlFor={`n-${l.id}`} className="font-bold">Personal note</label><span className="text-[11px] text-muted">{t.length}/2000</span></div>
        <textarea id={`n-${l.id}`} maxLength={2000} dir="auto" className="field block h-[88px] resize-none px-3 text-sm" placeholder="Add a note for your next review…" value={t} onChange={(e) => setT(e.target.value)} />
        <div className="mt-3 text-right"><button onClick={() => set((p) => ({ notes: { ...p.notes, [l.id]: t } }))} className="btn rounded-xl border border-fg/80 px-3 py-1.5 text-xs hover:bg-fg/10">{saved && saved === t ? 'Saved' : 'Save note'}</button></div>
      </div>
    </article>
  )
}

const T = { All: 'border-primary/70 text-primary', IL: 'border-emerald-500/50 text-emerald-400', Lab: 'border-violet-500/50 text-violet-400' }

export default function CheckList({ args: [mod, sub] }) {
  const { s } = useStore()
  const [q, setQ] = useState('')
  const [f, setF] = useState('All')
  const m = MODULES.find((x) => x.id === mod)
  const su = SUBJECTS.find((x) => x.id === sub)
  const all = su ? s.lectures.filter((l) => l.subject === su.id) : []
  const list = all.filter((l) => (f === 'All' || l.type === f) && l.title.toLowerCase().includes(q.trim().toLowerCase()))
  const crumbs = [['Modules', '#/checklist'], m && [m.name, `#/checklist/${m.id}`], su && [su.name, null]].filter(Boolean)
  const studied = pct(all, s, 'study')
  return (
    <Page w="max-w-6xl" className="pt-8">
      <p className="eyebrow"><ClipboardCheck size={16} />Study tracker</p>
      <h1 className="h1 mt-2 !tracking-normal">Check List</h1>
      <p className="mt-2.5 text-base text-muted">Track every lecture directly from the live curriculum.</p>
      <nav aria-label="Breadcrumb" className="mb-8 mt-[30px] flex flex-wrap items-center gap-2 text-sm text-muted">{crumbs.map(([n, h], i) => <span key={n} className="flex items-center gap-2">{i > 0 && <ChevronRight size={15} />}{h ? <a href={h} className="hover:text-fg">{n}</a> : <span className="text-fg/90">{n}</span>}</span>)}</nav>
      {!m && <ModuleGrid s={s} href={(id) => `#/checklist/${id}`} />}
      {m && !su && (m.id === 'b' ? <div className="grid gap-3 md:grid-cols-2">{SUBJECTS.map((x) => <RowCard key={x.id} href={`#/checklist/b/${x.id}`} icon={x.icon} tone={x.tone} title={x.name} sub={`${s.lectures.filter((l) => l.subject === x.id).length} lectures`} />)}</div> : <Empty icon={BookOpen} title="No subjects yet." />)}
      {su && (
        <>
          <div className="card rounded-[20px] p-4">
            <div className="flex flex-wrap items-center gap-4"><label className="relative min-w-56 flex-1"><Search size={16} className="absolute left-3 top-2.5 text-muted" /><input aria-label="Search lectures" className="field h-9 pl-9 text-sm" placeholder="Search lectures…" value={q} onChange={(e) => setQ(e.target.value)} /></label>
              <div className="flex gap-5 text-center text-xs">{[[studied + '%', 'Studied', 'text-emerald-400'], [pct(all, s, 'mcq') + '%', 'MCQ', 'text-violet-400'], [all.filter((l) => s.marks[l.id]?.hard).length, '🔥 Hard', 'text-orange-300']].map(([v, n, c]) => <span key={n}><b className={`block text-lg leading-6 ${c}`}>{v}</b>{n}</span>)}</div></div>
            <div className="mt-8 flex items-center gap-2 text-[11.5px]"><Filter size={14} className="text-muted" /><b className="mr-1.5 text-muted">Type</b>{['All', ...new Set(all.map((l) => l.type))].map((t) => <button key={t} aria-pressed={f === t} onClick={() => setF(t)} className={`rounded-full border px-3 py-1.5 font-bold leading-4 ${T[t] || T.All} ${f === t ? 'bg-primary/20' : 'opacity-80 hover:opacity-100'}`}>{t}</button>)}</div>
          </div>
          <Bar v={studied} className="my-5" />
          <div className="space-y-5">{list.map((l, i) => <Row key={l.id} l={l} i={i} />)}{!list.length && <Empty icon={Search} title="No lectures match." />}</div>
        </>
      )}
    </Page>
  )
}
