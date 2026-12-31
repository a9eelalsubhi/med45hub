// None of these screens except Mistakes Bank appear in the recordings. They follow the same style.
import { useRef, useState } from 'react'
import { Award, BookOpen, Brain, BrainCircuit, ChartNoAxesColumn, CircleCheck, Download, Flame, Layers, Lock, Plus, RotateCcw, Shield, Star, Trash2, TreePine, Trophy, Upload, User } from 'lucide-react'
import { allCards, allQuiz, dueCards, pct, streaks, totals, uid, useStore } from '../store.jsx'
import { SUBJECTS } from '../data.js'
import { Back, Bar, Empty, Page, Tile } from '../ui.jsx'
import { Flip, Question } from './Lecture.jsx'

const Head = ({ icon, tone, title, sub, right, wide }) => (
  <><Back to="#/">Back to Dashboard</Back><div className="mb-7 mt-8 flex flex-wrap items-center justify-between gap-4"><div><div className="flex items-center gap-4"><Tile icon={icon} tone={tone} size={48} r={14} /><h1 className={`h1 ${wide ? '!tracking-normal' : ''}`}>{title}</h1></div><p className={`mt-3 text-muted ${wide ? "text-lg leading-7" : "text-base"}`}>{sub}</p></div>{right}</div></>
)

export function Login() {
  const { set } = useStore()
  const [name, setName] = useState('')
  const [admin, setAdmin] = useState(false)
  return (
    <main className="flex min-h-screen items-center justify-center p-4">
      <form className="rise w-full max-w-md rounded-3xl border border-line/70 bg-card/70 p-8" onSubmit={(e) => { e.preventDefault(); if (name.trim()) set({ user: { name: name.trim(), admin } }) }}>
        <img src="./logo.png" alt="45 UQU MED" className="logo mx-auto w-52" />
        <h1 className="mt-8 text-center font-serif text-3xl font-bold text-brand">Med45Hub</h1>
        <p className="mt-1 text-center text-sm text-muted">Your progress is saved in this browser only.</p>
        <label className="mt-7 block text-sm font-bold">Your name<input autoFocus dir="auto" maxLength={40} className="field mt-2 font-normal" value={name} onChange={(e) => setName(e.target.value)} /></label>
        <label className="mt-4 flex items-start gap-3 text-sm"><input type="checkbox" className="mt-0.5 size-4 accent-teal-400" checked={admin} onChange={(e) => setAdmin(e.target.checked)} /><span>Admin view<span className="block text-xs text-muted">Adds the tools to edit lectures, cards and questions in your own copy.</span></span></label>
        <button className="btn-p mt-6 h-11 w-full" disabled={!name.trim()}>Enter</button>
      </form>
    </main>
  )
}

export function Mistakes() {
  const { s, set, answer } = useStore()
  const list = allQuiz(s).filter((q) => s.mistakes[q.id])
  const [picked, setPicked] = useState({})
  const [sent, setSent] = useState({})
  const drop = (id) => set((p) => { const m = { ...p.mistakes }; delete m[id]; return { mistakes: m } })
  return (
    <Page w="max-w-5xl" className="pt-9">
      <Head wide icon={BrainCircuit} tone="red" title="Mistakes Bank" sub="Review wrong answers. Reinforce learning. Master the material." right={<span className="self-start rounded-xl border border-red-500/20 bg-red-500/10 px-[22px] py-[11px] text-lg font-bold text-red-500/80">{list.length} Items</span>} />
      {!list.length && <Empty icon={CircleCheck} className="min-h-[406px] rounded-3xl !border-line/20" title={<span className="text-3xl font-bold">Clean slate</span>}><p className="mt-2.5 max-w-md text-lg leading-7 text-muted">You haven't made any mistakes yet, or you've cleared your bank. Keep studying sharp.</p></Empty>}
      <div className="space-y-5">{list.map((q) => (
        <article key={q.id} className="rise card p-6 sm:p-8"><a href={`#/lecture/${q.lec}/quiz`} className="mb-3 inline-block text-xs font-medium text-primary hover:underline">{s.lectures.find((l) => l.id === q.lec)?.title}</a>
          <Question q={q} picked={picked[q.id] ?? null} setPicked={(j) => setPicked({ ...picked, [q.id]: j })} sent={!!sent[q.id]} />
          <div className="mt-5 flex justify-end gap-3">{sent[q.id] ? <><button className="btn-o" onClick={() => { setSent({ ...sent, [q.id]: false }); setPicked({ ...picked, [q.id]: null }) }}><RotateCcw size={15} />Try again</button><button className="btn-p" onClick={() => drop(q.id)}>Remove from bank</button></> : <button className="btn-p" disabled={picked[q.id] == null} onClick={() => { setSent({ ...sent, [q.id]: true }); answer(q.id, picked[q.id] === q.c) }}>Submit Answer</button>}</div></article>
      ))}</div>
    </Page>
  )
}

export function Review() {
  const { s, grade } = useStore()
  const [queue] = useState(() => { const d = dueCards(s); const r = d.filter((c) => !c.missing); return (r.length ? r : d).slice(0, 20) })
  const ready = queue.filter((c) => !c.missing)
  const [i, setI] = useState(0)
  const [open, setOpen] = useState(false)
  const c = ready[i]
  const next = () => { setOpen(false); setI(i + 1) }
  return (
    <Page w="max-w-3xl" className="pt-7">
      <Head icon={Flame} title="Daily Review" sub="Spaced repetition (SM-2)" />
      {c ? <><p className="mb-5 flex justify-between px-2 text-sm font-bold text-fg/75"><span>Card {i + 1} / {ready.length}</span><span className="font-normal text-muted">{s.lectures.find((l) => l.id === c.lec)?.title}</span></p><Flip card={c} open={open} setOpen={setOpen} onGrade={(g) => { grade(c.id, g); next() }} onSwipe={(k) => { grade(c.id, k ? 'easy' : 'hard'); next() }} />{!open && <div className="mt-6 text-center"><button className="btn-p px-6" onClick={() => setOpen(true)}>Reveal Answer</button></div>}</>
        : <Empty icon={CircleCheck} title={i ? 'Review finished.' : 'Nothing to review right now.'}>{queue.length > ready.length && <p className="mt-2 max-w-md text-sm text-muted">{queue.length - ready.length} cards in today's queue have no text yet, so they were skipped.</p>}<a href="#/" className="btn-o mt-6">Back to Dashboard</a></Empty>}
    </Page>
  )
}

export function Badges() {
  const { s } = useStore()
  const t = totals(s)
  const g = s.garden.sessions.filter((x) => x.ok).length
  const st = streaks(s.days).best
  const studied = s.lectures.filter((l) => s.marks[l.id]?.study).length
  const all = [
    ['First step', 'Open your first lecture', BookOpen, t.opened, 1], ['On the path', 'Mark 10 lectures as studied', BookOpen, studied, 10], ['Module complete', 'Mark every lecture as studied', Layers, studied, t.lectures],
    ['Recall', 'Grade your first flashcard', Brain, t.done, 1], ['Deep memory', 'Grade 50 flashcards', Brain, t.done, 50], ['Sharp', 'Answer 10 questions correctly', Star, t.right, 10],
    ['Three in a row', 'Study 3 days in a row', Flame, st, 3], ['Full week', 'Study 7 days in a row', Flame, st, 7], ['Unbroken', 'Study 30 days in a row', Award, st, 30],
    ['First tree', 'Finish a focus session', TreePine, g, 1], ['Small forest', 'Finish 20 focus sessions', TreePine, g, 20],
  ]
  const got = all.filter((b) => b[3] >= b[4]).length
  return (
    <Page w="max-w-6xl" className="pt-7"><Head icon={Trophy} title="Your Badges" sub={`${got} of ${all.length} unlocked`} />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{all.map(([n, d, I, v, goal]) => { const ok = v >= goal; return <div key={n} className={`card p-5 ${ok ? '!border-primary/50 bg-primary/[.07]' : ''}`}><div className="flex items-center gap-4"><Tile icon={ok ? I : Lock} size={52} r={16} k={0.42} tone={ok ? 'teal' : 'indigo2'} className={ok ? '' : 'opacity-50'} /><div><b>{n}</b><p className="text-xs text-muted">{d}</p></div></div><div className="mt-4 flex items-center gap-3"><Bar v={v / goal * 100} className="!h-1.5 flex-1" /><span className="text-xs text-muted">{Math.min(v, goal)}/{goal}</span></div></div> })}</div></Page>
  )
}

export function Analytics() {
  const { s } = useStore()
  const cards = allCards(s)
  const quiz = allQuiz(s)
  const rows = SUBJECTS.map((x) => {
    const l = s.lectures.filter((q) => q.subject === x.id)
    const ids = new Set(l.map((q) => q.id))
    const qs = quiz.filter((q) => ids.has(q.lec) && s.answers[q.id] !== undefined)
    return { ...x, study: pct(l, s, 'study'), mcq: pct(l, s, 'mcq'), hard: l.filter((q) => s.marks[q.id]?.hard).length, acc: qs.length ? Math.round(qs.filter((q) => s.answers[q.id]).length / qs.length * 100) : null, cards: cards.filter((c) => ids.has(c.lec) && s.srs[c.id]).length }
  })
  const weak = rows.filter((r) => r.hard || (r.acc !== null && r.acc < 70)).sort((a, b) => (a.acc ?? 100) - (b.acc ?? 100))
  return (
    <Page w="max-w-6xl" className="pt-7"><Head icon={ChartNoAxesColumn} tone="green" title="My Analytics" sub="Mastery and weak spots" />
      <section className="card mb-5 p-6"><h2 className="text-lg font-bold">Weak spots</h2>{weak.length ? <ul className="mt-3 flex flex-wrap gap-2">{weak.map((w) => <li key={w.id}><a href={`#/subject/${w.id}`} className="inline-block rounded-full border border-orange-500/40 bg-orange-500/10 px-3 py-1.5 text-sm text-orange-400">{w.name}{w.acc !== null && ` · ${w.acc}% correct`}{w.hard ? ` · ${w.hard} hard` : ''}</a></li>)}</ul> : <p className="mt-2 text-sm text-muted">Nothing stands out yet. Mark lectures as hard or answer quizzes to see them here.</p>}</section>
      <section className="card overflow-x-auto p-6"><table className="w-full min-w-[640px] text-sm"><thead className="text-left text-xs text-muted"><tr>{['Subject', 'Studied', 'MCQs done', 'Quiz accuracy', 'Cards graded'].map((h) => <th key={h} className="pb-3 font-medium">{h}</th>)}</tr></thead><tbody>{rows.map((r) => <tr key={r.id} className="border-t border-line/60"><td className="py-3 pr-4 font-bold">{r.name}</td>{[[r.study, '#34d399'], [r.mcq, '#a78bfa']].map(([v, c]) => <td key={c} className="w-52 pr-6"><span className="flex items-center gap-3"><Bar v={v} color={c} className="!h-1.5 flex-1" /><span className="w-9 text-right tabular-nums">{v}%</span></span></td>)}<td className="tabular-nums">{r.acc === null ? '–' : `${r.acc}%`}</td><td className="tabular-nums">{r.cards}</td></tr>)}</tbody></table></section></Page>
  )
}

export function Profile() {
  const { s, set, reset, restore } = useStore()
  const [name, setName] = useState(s.user.name)
  const file = useRef()
  const out = () => { const u = URL.createObjectURL(new Blob([JSON.stringify(s)], { type: 'application/json' })); const a = document.createElement('a'); a.href = u; a.download = 'med45hub-backup.json'; a.click(); setTimeout(() => URL.revokeObjectURL(u), 1000) }
  const back = async (e) => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; try { const d = JSON.parse(await f.text()); if (!Array.isArray(d.lectures) || !d.user?.name) throw 0; if (confirm('Replace everything in this browser with the backup?')) restore(d) } catch { alert("This file isn't a Med45Hub backup.") } }
  return (
    <Page w="max-w-3xl" className="pt-7"><Head icon={User} title="Profile" sub="Your name, view and saved data." />
      <form className="card space-y-4 p-6" onSubmit={(e) => { e.preventDefault(); set({ user: { ...s.user, name: name.trim() } }) }}><label className="block text-sm font-bold">Your name<input dir="auto" maxLength={40} className="field mt-2 font-normal" value={name} onChange={(e) => setName(e.target.value)} /></label><label className="flex items-center gap-3 text-sm"><input type="checkbox" className="size-4 accent-teal-400" checked={s.user.admin} onChange={(e) => set({ user: { ...s.user, admin: e.target.checked } })} />Admin view</label><button className="btn-p" disabled={!name.trim() || name.trim() === s.user.name}>Save name</button></form>
      <section className="card mt-5 p-6"><h2 className="font-bold">Your data</h2><p className="mt-1 text-sm text-muted">Everything is stored in this browser. Download a backup to move it to another device. Uploaded PDFs are not included.</p><div className="mt-4 flex flex-wrap gap-3"><button className="btn-o" onClick={out}><Download size={15} />Download backup</button><button className="btn-o" onClick={() => file.current.click()}><Upload size={15} />Restore backup</button><button className="btn-d" onClick={() => confirm('Delete all progress, notes and private cards in this browser? This cannot be undone.') && reset()}><Trash2 size={15} />Reset progress</button><input ref={file} hidden type="file" accept="application/json" onChange={back} /></div></section></Page>
  )
}

export function Admin() {
  const { s, set } = useStore()
  const [sub, setSub] = useState('anatomy')
  const [title, setTitle] = useState('')
  const [type, setType] = useState('IL')
  if (!s.user.admin) return <Page className="pt-9"><Empty icon={Shield} title="Admins only."><p className="mt-1 text-sm text-muted">Turn on Admin view in your profile.</p></Empty></Page>
  const c = s.countdown
  const edit = (id, o) => set((p) => ({ lectures: p.lectures.map((l) => (l.id === id ? { ...l, ...o } : l)) }))
  return (
    <Page w="max-w-5xl" className="pt-7"><Head icon={Shield} title="Admin Panel" sub="Changes are saved in this browser only." />
      <section className="card p-6"><h2 className="mb-4 font-bold">Dashboard countdown</h2><div className="grid gap-4 sm:grid-cols-3">{[['Title', 'title', 'text'], ['Subtitle', 'sub', 'text'], ['Date', 'date', 'datetime-local']].map(([n, k, t]) => <label key={k} className="text-sm font-bold">{n}<input type={t} className="field mt-2 font-normal" value={c[k]} onChange={(e) => set({ countdown: { ...c, [k]: e.target.value } })} /></label>)}</div></section>
      <section className="card mt-5 p-6"><h2 className="mb-4 font-bold">Lectures</h2>
        <div className="mb-5 flex flex-wrap gap-3"><select aria-label="Subject" className="field w-auto" value={sub} onChange={(e) => setSub(e.target.value)}>{SUBJECTS.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select></div>
        <ul className="space-y-2">{s.lectures.filter((l) => l.subject === sub).map((l) => <li key={l.id} className="flex items-center gap-2"><input aria-label="Lecture title" className="field py-2" value={l.title} onChange={(e) => edit(l.id, { title: e.target.value, missing: false })} /><select aria-label="Type" className="field w-28 py-2" value={l.type} onChange={(e) => edit(l.id, { type: e.target.value })}>{['IL', 'Lab', 'TBL', 'Multi'].map((t) => <option key={t}>{t}</option>)}</select><a className="btn-s py-2.5" href={`#/lecture/${l.id}`}>Open</a><button aria-label={`Delete ${l.title}`} className="p-2 text-muted hover:text-red-500" onClick={() => confirm(`Delete "${l.title}"? This cannot be undone.`) && set((p) => ({ lectures: p.lectures.filter((q) => q.id !== l.id) }))}><Trash2 size={16} /></button></li>)}</ul>
        <form className="mt-4 flex gap-2" onSubmit={(e) => { e.preventDefault(); if (!title.trim()) return; set((p) => ({ lectures: [...p.lectures, { id: `${sub}-${uid()}`, subject: sub, title: title.trim(), type }] })); setTitle('') }}><input aria-label="New lecture title" className="field py-2" placeholder="New lecture title" value={title} onChange={(e) => setTitle(e.target.value)} /><select aria-label="New lecture type" className="field w-28 py-2" value={type} onChange={(e) => setType(e.target.value)}>{['IL', 'Lab', 'TBL', 'Multi'].map((t) => <option key={t}>{t}</option>)}</select><button className="btn-p" disabled={!title.trim()}><Plus size={15} />Add</button></form></section></Page>
  )
}
