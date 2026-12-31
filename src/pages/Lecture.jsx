import { useEffect, useMemo, useRef, useState } from 'react'
import { Brain, Check, ChevronLeft, ChevronRight, CircleCheck, Copy, Download, Eye, FileQuestion, FileText, ListOrdered, Pencil, Plus, Save, Sparkles, ThumbsDown, ThumbsUp, Trash2, Upload, WandSparkles, X } from 'lucide-react'
import { delFile, getFile, putFile, uid, useStore } from '../store.jsx'
import { CARD_PROMPT, QUIZ_PROMPT, SEED_PDF, ytId } from '../data.js'
import { Back, Empty, Marks, Modal, Page, Tile } from '../ui.jsx'

const TABS = ['PDF', 'Video', 'Notes', 'Summary', 'Flashcards', 'Quiz']
const TYPE_AR = { IL: 'نظري', Lab: 'عملي' }

export default function Lecture({ args: [id, tab = 'pdf'] }) {
  const { s, set } = useStore()
  const l = s.lectures.find((x) => x.id === id)
  const [cur, setCur] = useState(tab)
  useEffect(() => { if (l) set((p) => (p.opened[id] ? {} : { opened: { ...p.opened, [id]: Date.now() } })) }, [id])
  if (!l) return <Page className="pt-9"><Back to="#/curriculum">Back to Curriculum</Back><Empty className="mt-8" title="This lecture doesn't exist." /></Page>
  const go = (t) => { setCur(t); history.replaceState(null, '', `#/lecture/${id}/${t}`) }
  const toggleSeen = (k) => set((p) => ({ viewed: { ...p.viewed, [id]: { ...p.viewed[id], [k]: !p.viewed[id]?.[k] } } }))
  const Body = { pdf: Pdf, video: Videos, notes: Notes, summary: Pdf, flashcards: Flashcards, quiz: Quiz }[cur] || Pdf
  return (
    <Page className="pt-9">
      <Back to={`#/subject/${l.subject}`}>Back to Subject</Back>
      <div className="mt-6 flex flex-wrap items-center gap-x-3.5 gap-y-2"><h1 className="font-serif text-4xl font-bold leading-[1.15] tracking-normal text-brand">{l.title}</h1><span className="rounded-lg border border-primary/40 bg-primary/15 px-2.5 py-1 text-xs font-medium text-primary">{l.type}{TYPE_AR[l.type] && <> — <bdi>{TYPE_AR[l.type]}</bdi></>}</span></div>
      <div className="mt-4 flex flex-wrap gap-3"><Marks id={id} variant="big" /></div>
      <div role="tablist" className="mt-7 flex overflow-x-auto rounded-2xl border border-line/60 bg-card/50 p-1.5">
        {TABS.map((t) => {
          const k = t.toLowerCase()
          const seen = s.viewed[id]?.[k]
          return (
            <div key={t} className="relative min-w-[104px] flex-1">
              <button role="tab" aria-selected={cur === k} onClick={() => go(k)} className={`h-9 w-full rounded-xl text-sm font-bold transition ${cur === k ? 'bg-primary text-onprimary' : 'text-muted hover:text-fg'}`}>{t}</button>
              {(k === 'pdf' || k === 'summary') && <button aria-label={`Mark ${t} as viewed`} aria-pressed={!!seen} onClick={() => toggleSeen(k)} className={`absolute -right-0.5 -top-1 rounded-full ${seen ? 'bg-primary text-onprimary' : 'bg-bg text-primary/80 hover:text-primary'}`}><CircleCheck size={13} /></button>}
            </div>
          )
        })}
      </div>
      <div className="mt-8" key={cur + id}><Body id={id} l={l} kind={cur} /></div>
    </Page>
  )
}

/* ---------- PDF and Summary ---------- */
function useBlob(key, meta) {
  const [url, setUrl] = useState(null)
  useEffect(() => {
    let u
    if (!meta) { setUrl(null); return }
    getFile(key).then((b) => { if (b) setUrl(u = URL.createObjectURL(b)) }).catch(() => {})
    return () => u && URL.revokeObjectURL(u)
  }, [key, meta])
  return url
}
const save = (url, name) => { const a = document.createElement('a'); a.href = url; a.download = `${name.replace(/\.pdf$/i, '')}.pdf`; a.click() }

function AddPdf({ label, onAdd }) {
  const ref = useRef()
  const [err, setErr] = useState('')
  const pick = async (e) => {
    const f = e.target.files[0]
    e.target.value = ''
    if (!f) return
    if (f.type !== 'application/pdf') { setErr('Choose a PDF file.'); return }
    const name = prompt('Name this file', f.name.replace(/\.pdf$/i, ''))
    if (!name) return
    try { await onAdd(f, name.trim()); setErr('') } catch { setErr("The file couldn't be saved in this browser.") }
  }
  return (
    <div className="mt-4 rounded-[20px] border border-line/80 bg-card/60 p-5">
      <h3 className="mb-2.5 text-sm font-bold">{label}</h3>
      <input ref={ref} type="file" accept="application/pdf" hidden onChange={pick} />
      <button className="btn-p" onClick={() => ref.current.click()}><Upload size={15} />Choose PDF and name it</button>
      {err && <p className="mt-2 text-sm text-red-400">{err}</p>}
    </div>
  )
}

function Pdf({ id, l, kind }) {
  const { s, set } = useStore()
  const key = `${id}/${kind}`
  const meta = s.files[key]
  const url = useBlob(key, meta)
  const [msg, setMsg] = useState('')
  const title = meta?.name || (kind === 'pdf' ? SEED_PDF[id] || l.title : l.title)
  const add = async (f, name) => { await putFile(key, f); set((p) => ({ files: { ...p.files, [key]: { name, at: Date.now() } } })) }
  const del = async () => { if (!confirm(`Delete "${title}"?`)) return; await delFile(key); set((p) => { const files = { ...p.files }; delete files[key]; return { files } }) }
  return (
    <div className="rise">
      <div className="overflow-hidden rounded-2xl border border-line/50 bg-card/50">
        <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2">
          <span className="flex items-center gap-2 text-sm font-bold"><FileText size={16} className="text-primary" />{title}</span>
          <span className="flex gap-2"><button className="btn-o" disabled={!url} onClick={() => save(url, title)}><Download size={15} />Download</button>{s.user.admin && <button className="btn-d" disabled={!meta} onClick={del}><Trash2 size={15} />Delete</button>}</span>
        </div>
        {url
          ? <iframe title={title} src={url} className="h-[70vh] w-full bg-neutral-400" />
          : <div className="flex h-[52vh] min-h-80 flex-col items-center justify-center gap-3 bg-field px-6 text-center"><FileText size={40} strokeWidth={1.4} className="text-muted" /><p className="font-medium">This file hasn't been added yet.</p><p className="max-w-md text-sm text-muted">{s.user.admin ? 'Use the button below to add the PDF. It is stored in this browser.' : 'An admin can add it from this page.'}</p></div>}
      </div>
      {s.user.admin && <AddPdf label={kind === 'pdf' ? 'Add Lecture PDF' : 'Add Summary PDF'} onAdd={add} />}
      {s.user.admin && kind === 'pdf' && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-4 rounded-[20px] border border-primary/30 bg-gradient-to-r from-primary/10 to-transparent p-5">
          <div><h3 className="flex items-center gap-2 text-sm font-bold"><WandSparkles size={15} className="text-primary" />Auto-generate study materials</h3><p className="mt-1 text-xs text-muted">Use AI to generate a summary, flashcards, and quiz questions from this PDF</p>{msg && <p role="status" className="mt-2 max-w-2xl text-xs text-amber-400">{msg}</p>}</div>
          <button className="btn-p" onClick={() => setMsg('This copy has no AI server. Open the Flashcards or Quiz tab, choose Paste, copy the prompt into any AI chat with the PDF, then paste the answer back.')}><WandSparkles size={15} />Generate with AI</button>
        </div>
      )}
    </div>
  )
}

/* ---------- Video ---------- */
function Videos({ id }) {
  const { s, set } = useStore()
  const vids = s.videos[id] || []
  const put = (list) => set((p) => ({ videos: { ...p.videos, [id]: list } }))
  const edit = (i, k, v) => put(vids.map((x, j) => (j === i ? { ...x, [k]: v } : x)))
  const shown = vids.filter((v) => ytId(v.url))
  return (
    <div className="rise">
      {!shown.length && <Empty title="No videos yet."><p className="mt-1 text-sm text-muted">Videos added by an admin will appear here.</p></Empty>}
      <div className="grid gap-5 lg:grid-cols-2">
        {shown.map((v, i) => (
          <div key={v.url + i} className="flex flex-col overflow-hidden rounded-2xl border border-line/50 bg-card/50">
            <h3 className="px-3.5 py-2.5 text-sm font-bold leading-6" dir="auto">{v.title}</h3>
            {v.desc && <p className="px-3.5 pb-2 text-sm text-muted">{v.desc}</p>}
            <iframe title={v.title} loading="lazy" className="mt-auto block aspect-video w-full" width="600" height="338" src={`https://www.youtube-nocookie.com/embed/${ytId(v.url)}`} referrerPolicy="strict-origin-when-cross-origin" allow="encrypted-media; picture-in-picture; fullscreen" allowFullScreen />
          </div>
        ))}
      </div>
      {s.user.admin ? (
        <div className="card mt-6 space-y-4 p-5">
          <label className="block text-sm font-bold">Video Notes<textarea className="field mt-2 h-24 font-normal" placeholder="Add notes or instructions for these videos…" value={s.videoNotes[id] || ''} onChange={(e) => set((p) => ({ videoNotes: { ...p.videoNotes, [id]: e.target.value } }))} /></label>
          {vids.map((v, i) => (
            <div key={i} className="rounded-xl border border-line/70 p-4">
              <div className="mb-3 flex items-center justify-between text-sm font-bold">Video {i + 1}<button aria-label={`Remove video ${i + 1}`} onClick={() => put(vids.filter((_, j) => j !== i))} className="p-1 text-muted hover:text-red-500"><X size={16} /></button></div>
              <div className="space-y-2"><input aria-label="Video title" className="field" placeholder="Video title" value={v.title} onChange={(e) => edit(i, 'title', e.target.value)} /><textarea aria-label="Video description" className="field h-16" placeholder="Video description" value={v.desc} onChange={(e) => edit(i, 'desc', e.target.value)} /><input aria-label="Video link" className="field" placeholder="https://youtu.be/…" value={v.url} onChange={(e) => edit(i, 'url', e.target.value)} /></div>
            </div>
          ))}
          <button className="btn-o" onClick={() => put([...vids, { title: `Video ${vids.length + 1}`, url: '', desc: '' }])}><Plus size={15} />Add Video</button>
        </div>
      ) : s.videoNotes[id] && <p className="card mt-6 whitespace-pre-wrap p-5 text-sm" dir="auto">{s.videoNotes[id]}</p>}
    </div>
  )
}

/* ---------- Notes ---------- */
function NoteFile({ id, n }) {
  const { s, set } = useStore()
  const key = `note/${n.id}`
  const url = useBlob(key, s.files[key])
  const [open, setOpen] = useState(false)
  const del = async () => { if (!confirm(`Delete "${n.title}"?`)) return; await delFile(key); set((p) => { const files = { ...p.files }; delete files[key]; return { files, noteFiles: { ...p.noteFiles, [id]: p.noteFiles[id].filter((x) => x.id !== n.id) } } }) }
  return (
    <div className="mb-4 rounded-[20px] border border-line/50 bg-card/50">
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3">
        <span className="flex items-center gap-2"><FileText size={16} className="text-primary" /><span><b className="block text-sm leading-5">{n.title}</b><span className="text-xs text-muted">{n.by}</span></span></span>
        <span className="flex gap-2"><button className="btn-o" disabled={!url} onClick={() => save(url, n.title)}><Download size={15} />Download</button>{s.user.admin && <button className="btn-d" onClick={del}><Trash2 size={15} />Delete</button>}</span>
      </div>
      <div className="p-5 pt-2"><div className="flex flex-wrap items-center gap-4 rounded-2xl border border-line/80 bg-card/70 p-5">
        <Tile icon={FileText} />
        <div className="flex-1"><b className="text-lg leading-6">{n.title}</b><p className="text-xs font-medium tracking-[.12em] text-muted">{url ? 'PDF FILE · DOWNLOAD ONLY' : 'PDF FILE · NOT ADDED YET'}</p><p className="mt-1.5 text-sm text-muted">{n.by}</p></div>
        <button className="btn-o px-3" aria-label="Preview" disabled={!url} onClick={() => setOpen(true)}><Eye size={17} /></button>
        <button className="btn-p py-2.5" disabled={!url} onClick={() => save(url, n.title)}><Download size={15} />Download Notes</button>
      </div></div>
      {open && <Modal title={n.title} sub="Preview the file before downloading it." onClose={() => setOpen(false)}><iframe title={n.title} src={url} className="h-[70vh] w-full rounded-xl bg-white" /></Modal>}
    </div>
  )
}
function Notes({ id }) {
  const { s, set } = useStore()
  const list = s.noteFiles[id] || []
  const add = async (f, title) => { const n = { id: uid(), title, by: s.user.name }; await putFile(`note/${n.id}`, f); set((p) => ({ files: { ...p.files, [`note/${n.id}`]: { name: title } }, noteFiles: { ...p.noteFiles, [id]: [...(p.noteFiles[id] || []), n] } })) }
  return (
    <div className="rise">
      <div className="mb-4 text-center"><h2 className="text-sm font-bold">Notes</h2><p className="text-[11px] font-medium tracking-[.14em] text-muted">NOTES FILES</p></div>
      {list.length ? list.map((n) => <NoteFile key={n.id} id={id} n={n} />) : <Empty icon={FileText} title="No notes yet." />}
      {s.user.admin && <AddPdf label="Add Notes PDF" onAdd={add} />}
    </div>
  )
}

/* ---------- Shared by Flashcards and Quiz ---------- */
function DeckCard({ on, amber, title, sub, count, onClick, children }) {
  const c = amber ? ['border-amber-500 bg-amber-500/10', 'bg-amber-500/20 text-amber-400'] : ['border-primary bg-primary/10', 'bg-primary/20 text-primary']
  return (
    <div className={`relative rounded-2xl border p-4 pb-5 transition ${on ? `${c[0]} ring-1 ring-inset ${amber ? 'ring-amber-500' : 'ring-primary'}` : 'border-line/70 bg-card/50 hover:border-line'}`}>
      <button onClick={onClick} aria-pressed={on} className="w-full text-left after:absolute after:inset-0 after:rounded-2xl"><span className="flex items-center justify-between"><b>{title}</b><span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${c[1]}`}>{count}</span></span><span className="mt-1 block text-xs text-muted">{sub}</span></button>
      <div className="relative z-10 mt-4 flex w-fit flex-wrap gap-2 border-t border-transparent pt-2">{children}</div>
    </div>
  )
}

function Tags({ value, onChange, note }) {
  return <label className="block text-sm font-bold">Tags (optional)<input className="field mt-2 font-normal" placeholder="e.g. anatomy, high-yield, revision" value={value} onChange={(e) => onChange(e.target.value)} /><span className="mt-1.5 block text-xs font-normal text-muted">Separate tags with commas.{note}</span></label>
}
function TagFilter({ list, value, onChange }) {
  const tags = [...new Set(list.flatMap((x) => x.tags || []))]
  if (!tags.length) return null
  return <div className="mb-4 flex flex-wrap items-center gap-2 px-2 text-xs"><b className="text-muted">Tags</b>{['', ...tags].map((t) => <button key={t} aria-pressed={value === t} onClick={() => onChange(t)} className={`rounded-full border px-3 py-1 font-medium ${value === t ? 'border-primary/70 bg-primary/20 text-primary' : 'border-line text-muted hover:text-fg'}`}>{t || 'All'}</button>)}</div>
}
const byTag = (list, tag) => (tag ? list.filter((x) => x.tags?.includes(tag)) : list)
const splitTags = (t) => t.split(',').map((x) => x.trim()).filter(Boolean)

export function parseQuiz(text) {
  const out = []
  for (const b of text.replace(/\r/g, '').split(/^\s*(?:QUESTION\s*\d*|Q\s*\d*)\s*[:.)]/im).slice(1)) {
    const parts = b.split(/^\s*([A-D])\s*[):.]\s*/m)
    const q = parts[0].trim().replace(/\s*\n\s*/g, ' ')
    const o = []
    let tail = ''
    for (let i = 1; i < parts.length; i += 2) {
      const at = parts[i + 1].search(/^\s*(CORRECT|ANSWER|EXPLANATION)/im)
      if (at >= 0) tail += '\n' + parts[i + 1].slice(at)
      o['ABCD'.indexOf(parts[i].toUpperCase())] = (at >= 0 ? parts[i + 1].slice(0, at) : parts[i + 1]).trim().replace(/\s*\n\s*/g, ' ')
    }
    const c = tail.match(/(?:CORRECT(?:\s*ANSWER)?|ANSWER)\s*:\s*\(?([A-D])/i)
    if (q && c && [0, 1, 2, 3].every((i) => o[i])) out.push({ id: uid(), q, o, c: 'ABCD'.indexOf(c[1].toUpperCase()), e: (tail.match(/EXPLANATION\s*:\s*([\s\S]*)/i)?.[1] || '').trim() })
  }
  return out
}
export const parseCards = (text) => text.replace(/\r/g, '').split(/^\s*(?:QUESTION|Q|FRONT)\s*\d*\s*[:.)]/im).slice(1).map((b) => {
  const [q, ...a] = b.split(/^\s*(?:ANSWER|A|BACK)\s*\d*\s*[:.)]/im)
  return { id: uid(), q: q.trim(), a: a.join('').trim() }
}).filter((c) => c.q && c.a)

function Paste({ title, intro, prompt, sample, parse, button, onImport, onClose }) {
  const [text, setText] = useState('')
  const [tags, setTags] = useState('')
  const [msg, setMsg] = useState('')
  const [copied, setCopied] = useState(false)
  const copy = async () => { try { await navigator.clipboard.writeText(prompt); setCopied(true); setTimeout(() => setCopied(false), 1500) } catch { setMsg('Copying is blocked in this browser. Select the prompt text and copy it.') } }
  const go = () => { const r = parse(text); if (!r.length) { setMsg("Nothing was recognised. Check that the text follows the format above."); return } onImport(r.map((x) => ({ ...x, tags: splitTags(tags) }))) }
  return (
    <div className="rise mx-auto max-w-3xl space-y-4 rounded-3xl border border-line/70 bg-card/70 p-6 sm:p-8">
      <div className="flex items-center justify-between"><h2 className="text-xl font-bold">{title}</h2><button aria-label="Close" onClick={onClose} className="p-1.5 hover:text-brand"><X size={17} /></button></div>
      <p className="!mt-2 text-xs leading-[18px] text-muted [&_b]:text-fg/80">{intro}</p>
      <div className="rounded-2xl border border-primary/30 bg-primary/[.07] p-3.5">
        <div className="mb-2 flex items-center justify-between"><b className="text-sm font-medium text-primary">AI prompt template</b><button className="btn-o py-1.5" onClick={copy}>{copied ? <Check size={16} /> : <Copy size={16} />}{copied ? 'Copied' : 'Copy prompt'}</button></div>
        <pre className="max-h-[205px] overflow-auto whitespace-pre-wrap font-mono text-xs leading-5 text-muted">{prompt}</pre>
      </div>
      <textarea aria-label="AI output" className="field h-64 font-mono !text-sm leading-5" placeholder={sample} value={text} onChange={(e) => { setText(e.target.value); setMsg('') }} />
      <Tags value={tags} onChange={setTags} note={` They will be added to every imported ${button === 'Import Questions' ? 'question' : 'card'}.`} />
      {msg && <p role="alert" className="text-sm text-amber-400">{msg}</p>}
      <button className="btn-p h-10 w-full" disabled={!text.trim()} onClick={go}><Save size={15} />{button}</button>
    </div>
  )
}

function Reorder({ list, label, onSave, onClose }) {
  const [l, setL] = useState(list)
  const move = (i, d) => { const n = [...l]; const [x] = n.splice(i, 1); n.splice(i + d, 0, x); setL(n) }
  return (
    <Modal title="Reorder" sub="Move items up or down, then save." onClose={onClose} w="max-w-2xl">
      <ol className="space-y-2">{l.map((x, i) => <li key={x.id} className="flex items-center gap-3 rounded-xl border border-line/70 px-4 py-2 text-sm"><b className="w-7 text-muted">{i + 1}</b><span className="flex-1 truncate">{x.q || `${label} ${list.indexOf(x) + 1} (text missing)`}</span><button aria-label="Move up" disabled={!i} onClick={() => move(i, -1)} className="p-1 disabled:opacity-25"><ChevronLeft size={16} className="rotate-90" /></button><button aria-label="Move down" disabled={i === l.length - 1} onClick={() => move(i, 1)} className="p-1 disabled:opacity-25"><ChevronRight size={16} className="rotate-90" /></button></li>)}</ol>
      <button className="btn-p mt-4 w-full" onClick={() => onSave(l)}><Save size={15} />Save order</button>
    </Modal>
  )
}

function CardForm({ init, title, onSave, onClose }) {
  const [q, setQ] = useState(init?.q || '')
  const [a, setA] = useState(init?.a || '')
  const [tags, setTags] = useState((init?.tags || []).join(', '))
  return (
    <form className="rise mx-auto max-w-3xl space-y-4 rounded-3xl border border-line/70 bg-card/70 p-6 sm:p-8" onSubmit={(e) => { e.preventDefault(); onSave({ id: init?.id || uid(), q: q.trim(), a: a.trim(), tags: splitTags(tags) }) }}>
      <div className="flex items-center justify-between"><h2 className="text-xl font-bold">{title}</h2><button type="button" aria-label="Close" onClick={onClose} className="p-1.5 hover:text-brand"><X size={17} /></button></div>
      <label className="block text-sm font-bold">Question<textarea autoFocus className="field mt-2 h-24 font-normal" value={q} onChange={(e) => setQ(e.target.value)} /></label>
      <label className="block text-sm font-bold">Answer<textarea className="field mt-2 h-24 font-normal" value={a} onChange={(e) => setA(e.target.value)} /></label>
      <Tags value={tags} onChange={setTags} />
      <button className="btn-p h-10 w-full" disabled={!q.trim() || !a.trim()}><Save size={15} />Save Card</button>
    </form>
  )
}

function QForm({ init, title, onSave, onClose, onPaste }) {
  const [f, setF] = useState({ q: '', o: ['', '', '', ''], c: 0, e: '', ...(init?.q ? init : {}) })
  const [tags, setTags] = useState((init?.tags || []).join(', '))
  const ok = f.q.trim() && f.o.every((x) => x.trim())
  return (
    <form className="rise mx-auto max-w-3xl space-y-4 rounded-3xl border border-line/70 bg-card/70 p-6 sm:p-8" onSubmit={(e) => { e.preventDefault(); onSave({ ...f, id: init?.id || uid(), missing: undefined, tags: splitTags(tags) }) }}>
      <div className="flex items-center justify-between"><h2 className="text-xl font-bold">{title}</h2><span className="flex gap-2">{onPaste && <button type="button" className="btn-s" onClick={onPaste}><FileText size={14} />Paste</button>}<button type="button" aria-label="Close" onClick={onClose} className="p-1.5 hover:text-brand"><X size={17} /></button></span></div>
      <label className="block text-sm font-bold">Question<textarea autoFocus className="field mt-2 h-24 font-normal" placeholder="What is the mechanism of…" value={f.q} onChange={(e) => setF({ ...f, q: e.target.value })} /></label>
      <div className="grid gap-4 sm:grid-cols-2">{f.o.map((v, i) => <label key={i} className="block text-sm font-bold">Option {'ABCD'[i]}<input className="field mt-2 font-normal" value={v} onChange={(e) => setF({ ...f, o: f.o.map((x, j) => (j === i ? e.target.value : x)) })} /></label>)}</div>
      <fieldset><legend className="text-sm font-bold">Correct Answer</legend><div className="mt-2 flex gap-6">{[0, 1, 2, 3].map((i) => <label key={i} className="flex items-center gap-2 text-sm"><input type="radio" name="correct" className="size-4 accent-teal-400" checked={f.c === i} onChange={() => setF({ ...f, c: i })} />{'ABCD'[i]}</label>)}</div></fieldset>
      <label className="block text-sm font-bold">Explanation (optional) — Markdown supported<textarea className="field mt-2 h-24 font-normal" placeholder="Explain why the correct answer is right…" value={f.e} onChange={(e) => setF({ ...f, e: e.target.value })} /></label>
      <Tags value={tags} onChange={setTags} />
      <button className="btn-p h-10 w-full" disabled={!ok}><Save size={15} />Save Question</button>
    </form>
  )
}

// Bold, italic, code and bullet lists, built as React nodes so pasted text can never inject HTML.
function Md({ children }) {
  const inline = (t) => t.split(/(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g).map((x, i) => (x.startsWith('**') ? <b key={i}>{x.slice(2, -2)}</b> : x.startsWith('`') ? <code key={i} className="font-mono text-[.92em]">{x.slice(1, -1)}</code> : /^\*[^*]+\*$/.test(x) ? <i key={i}>{x.slice(1, -1)}</i> : x))
  return children.split('\n').filter((l) => l.trim()).map((l, i) => (/^\s*[-*]\s/.test(l) ? <li key={i} className="ml-5 list-disc">{inline(l.replace(/^\s*[-*]\s/, ''))}</li> : <p key={i}>{inline(l.replace(/^#+\s*/, ''))}</p>))
}

const Missing = ({ what, admin, onEdit }) => (
  <div className="flex flex-col items-center gap-3 px-6 text-center"><FileQuestion size={36} strokeWidth={1.4} className="text-muted" /><p className="text-lg font-medium">{`This ${what}'s text is missing.`}</p><p className="max-w-sm text-sm text-muted">It existed in the original site but wasn't shown in the recordings.</p>{admin && <button className="btn-s" onClick={onEdit}><Pencil size={13} />Add the text</button>}</div>
)

/* ---------- Flashcards ---------- */
export const GRADES = [['hard', 'Hard', '< 1 day', 'border-red-500/40 bg-red-500/10 text-red-400', <ThumbsDown size={18} key="i" />], ['medium', 'Medium', '~3 days', 'border-amber-500/40 bg-amber-500/10 text-amber-400', <span key="i">🤔</span>], ['easy', 'Easy', 'More days', 'border-emerald-500/40 bg-emerald-500/10 text-emerald-400', <ThumbsUp size={18} key="i" />]]

export function Flip({ card, open, setOpen, onGrade, onSwipe, children }) {
  const [dx, setDx] = useState(0)
  const start = useRef(null)
  const end = () => { if (start.current === null) return; const d = dx; start.current = null; setDx(0); if (Math.abs(d) > 90) onSwipe(d > 0) }
  return (
    <>
      <p className="mb-[23px] mt-2 flex justify-center gap-6 text-xs text-muted"><span className="flex items-center gap-1.5"><ThumbsDown size={14} className="text-red-500/60" />Swipe left = Don't Know</span><span className="flex items-center gap-1.5">Know = Swipe right<ThumbsUp size={14} className="text-emerald-500" /></span></p>
      <div className={`relative flex h-[512px] max-h-[70vh] w-full touch-pan-y select-none flex-col items-center justify-center rounded-3xl border p-8 text-center ${open ? 'border-primary bg-primary/[.05]' : 'border-line/60 bg-card/70'}`}
        style={{ transform: `translateX(${dx}px) rotate(${dx / 40}deg)`, transition: dx ? 'none' : 'transform .25s' }}
        onPointerDown={(e) => { if (!e.target.closest('button[data-act]')) start.current = e.clientX }} onPointerMove={(e) => start.current !== null && setDx(e.clientX - start.current)} onPointerUp={(e) => { if (Math.abs(dx) < 6 && start.current !== null && !card.missing) setOpen(!open); end(e) }} onPointerLeave={end}>
        {children || (
          <>
            <span className="text-[11px] font-bold tracking-[.14em] text-primary">{open ? 'ANSWER' : 'QUESTION'}</span>
            <p className={`mt-7 max-w-xl whitespace-pre-wrap ${open ? 'font-text text-2xl leading-9' : 'text-3xl font-bold leading-10'}`} dir="auto">{open ? card.a : card.q}</p>
            {!open && <span className="mt-10 text-xs text-muted">Tap to reveal</span>}
          </>
        )}
      </div>
      {open && onGrade && (
        <div className="rise mt-5"><p className="mb-3 text-center text-sm text-muted">How was this card? (review will be scheduled automatically)</p>
          <div className="grid grid-cols-3 gap-3">{GRADES.map(([k, n, d, c, i]) => <button key={k} onClick={() => onGrade(k)} className={`flex flex-col items-center gap-1 rounded-2xl border py-3 transition hover:brightness-125 ${c}`}>{i}<b className="text-sm">{n}</b><span className="text-xs opacity-80">{d}</span></button>)}</div></div>
      )}
    </>
  )
}

function Flashcards({ id }) {
  const { s, set, grade } = useStore()
  const { admin } = s.user
  const [priv, setPriv] = useState(false)
  const [i, setI] = useState(0)
  const [open, setOpen] = useState(false)
  const [tag, setTag] = useState('')
  const [form, setForm] = useState(null) // {kind:'add'|'edit'|'paste'|'order', priv}
  const file = useRef()
  const pub = s.cards[id] || []
  const own = s.privCards[id] || []
  const deck = byTag(priv ? own : pub, tag)
  const c = deck[Math.min(i, deck.length - 1)]
  const pick = (p) => { setPriv(p); setI(0); setOpen(false); setForm(null); setTag('') }
  const put = (p, fn) => set((st) => { const k = p ? 'privCards' : 'cards'; return { [k]: { ...st[k], [id]: fn(st[k][id] || []) } } })
  const next = () => { setOpen(false); setI((n) => (n + 1) % deck.length) }
  const start = (kind, p) => { if (priv !== p) pick(p); setForm({ kind, p }) }
  const exportBank = () => { const u = URL.createObjectURL(new Blob([JSON.stringify({ app: 'med45hub', cards: s.privCards }, null, 2)], { type: 'application/json' })); const a = document.createElement('a'); a.href = u; a.download = 'med45hub-private-flashcards.json'; a.click(); setTimeout(() => URL.revokeObjectURL(u), 1000) }
  const restore = async (e) => {
    const f = e.target.files[0]
    e.target.value = ''
    if (!f) return
    try {
      const d = JSON.parse(await f.text())
      if (d.app !== 'med45hub' || typeof d.cards !== 'object') throw 0
      set((p) => { const m = { ...p.privCards }; for (const [k, l] of Object.entries(d.cards)) { const have = new Set((m[k] || []).map((x) => x.id)); m[k] = [...(m[k] || []), ...l.filter((x) => x.id && x.q && x.a && !have.has(x.id))] } return { privCards: m } })
      pick(true)
    } catch { alert("This file isn't a Med45Hub flashcard bank.") }
  }
  const wide = priv && !own.length && !form
  return (
    <div className={`mx-auto ${wide ? '' : 'max-w-3xl'}`}>
      <div className="grid gap-3 md:grid-cols-2" hidden={!!form && form.kind !== 'order'}>
        <DeckCard on={!priv} title="Public Flashcards" sub="Admin cards shared with the class" count={`${pub.length} cards`} onClick={() => pick(false)}>
          {admin && <><button className="btn-s" onClick={() => start('add', false)}><Plus size={14} />Add Public</button><button className="btn-s" onClick={() => start('paste', false)}><FileText size={14} />Paste Public</button><button className="btn-s" disabled={pub.length < 2} onClick={() => start('order', false)}><ListOrdered size={14} />Reorder</button></>}
        </DeckCard>
        <DeckCard amber on={priv} title="Private Flashcards" sub="Only your personal cards" count={`${own.length} cards`} onClick={() => pick(true)}>
          <button className="btn-s" onClick={() => start('add', true)}><Plus size={14} />Add Private</button><button className="btn-s" onClick={() => start('paste', true)}><FileText size={14} />Paste Private</button><button className="btn-s" onClick={exportBank}><Download size={14} />Export Bank</button><button className="btn-s" onClick={() => file.current.click()}><Upload size={14} />Restore Bank</button><input ref={file} hidden type="file" accept="application/json" onChange={restore} />
        </DeckCard>
      </div>
      <div className="mt-6">
        {!form && <TagFilter list={priv ? own : pub} value={tag} onChange={(t) => { setTag(t); setI(0); setOpen(false) }} />}
        {form?.kind === 'add' && <CardForm title={form.p ? 'New Private Flashcard' : 'New Public Flashcard'} onClose={() => setForm(null)} onSave={(x) => { put(form.p, (l) => [...l, x]); setI(deck.length); setForm(null) }} />}
        {form?.kind === 'edit' && <CardForm title="Edit Card" init={c} onClose={() => setForm(null)} onSave={(x) => { put(priv, (l) => l.map((y) => (y.id === x.id ? x : y))); setForm(null) }} />}
        {form?.kind === 'paste' && <Paste title={form.p ? 'Paste Private Flashcards' : 'Paste Public Flashcards'} intro={<>Paste the AI output below. The importer accepts <b>Q:</b> or <b>QUESTION 1:</b>, and <b>A:</b> or <b>ANSWER:</b>. Blank lines are recommended but not required.</>} prompt={CARD_PROMPT} sample={'Q: Which nerve runs in the spiral groove?\nA: The radial nerve.\n\nQ: ...'} parse={parseCards} button="Import Cards" onClose={() => setForm(null)} onImport={(r) => { put(form.p, (l) => [...l, ...r]); setI(deck.length); setForm(null) }} />}
        {form?.kind === 'order' && <Reorder label="Card" list={pub} onClose={() => setForm(null)} onSave={(l) => { put(false, () => l); setForm(null) }} />}
        {(!form || form.kind === 'order') && (!c
          ? <Empty icon={Brain} title={priv ? 'No private flashcards yet.' : 'No public flashcards yet.'} className="py-20"><p className="mt-1.5 text-sm text-muted">{priv ? 'Add your own cards to study them here.' : 'Cards shared by an admin will appear here.'}</p>{priv && pub.length > 0 && <button className="btn-o mt-6" onClick={() => pick(false)}>Start Public Flashcards</button>}</Empty>
          : (
            <>
              <p className="mb-5 mt-7 px-2 text-sm font-bold text-fg/75">{priv ? 'Private Flashcards' : 'Public / Admin Flashcards'} — Card {Math.min(i, deck.length - 1) + 1} / {deck.length}</p>
              <Flip card={c} open={open} setOpen={setOpen} onGrade={(g) => { grade(c.id, g); next() }} onSwipe={(know) => { if (!c.missing) grade(c.id, know ? 'easy' : 'hard'); next() }}>{c.missing ? <Missing what="card" admin={admin} onEdit={() => setForm({ kind: 'edit' })} /> : null}</Flip>
              <div className="mt-6 flex items-center justify-center gap-4"><button className="btn px-4 py-2 text-muted hover:text-fg" disabled={!i} onClick={() => { setOpen(false); setI(i - 1) }}><ChevronLeft size={16} />Back</button>{c.missing ? <button className="btn-p px-6" onClick={next}>Next Card</button> : <button className="btn-p px-6" onClick={() => setOpen(!open)}>{open ? 'Hide Answer' : 'Reveal Answer'}</button>}</div>
              {(admin || priv) && <div className="mt-5 flex justify-center gap-3"><button className="btn-s" onClick={() => setForm({ kind: 'edit' })}><Pencil size={14} />Edit Card</button><button className="btn-s hover:text-red-400" onClick={() => { if (confirm('Delete this card?')) { put(priv, (l) => l.filter((x) => x.id !== c.id)); setI(Math.max(0, i - 1)); setOpen(false) } }}><Trash2 size={14} />Delete</button></div>}
            </>
          ))}
      </div>
    </div>
  )
}

/* ---------- Quiz ---------- */
export function Question({ q, picked, setPicked, sent }) {
  return (
    <>
      <p className="text-xl font-bold leading-[33px]" dir="auto">{q.q}</p>
      <div role="radiogroup" className="mt-6 space-y-4">
        {q.o.map((t, j) => {
          const st = sent ? (j === q.c ? 'border-emerald-500 bg-emerald-500/10' : j === picked ? 'border-red-500 bg-red-500/10' : 'border-line/60 opacity-70') : j === picked ? 'border-primary bg-primary/10' : 'border-line hover:border-primary/50'
          return <button key={j} role="radio" aria-checked={picked === j} disabled={sent} onClick={() => setPicked(j)} className={`flex w-full items-center gap-3 rounded-2xl border px-4 py-5 text-left text-base font-medium leading-6 transition ${st}`}><span className={`flex size-4 shrink-0 items-center justify-center rounded-full border ${picked === j ? 'border-primary' : 'border-primary/70'}`}>{picked === j && <i className="size-2 rounded-full bg-primary" />}</span><span dir="auto">{t}</span></button>
        })}
      </div>
      {sent && <div className={`rise mt-5 rounded-2xl border p-4 text-sm leading-6 ${picked === q.c ? 'border-emerald-500/40 bg-emerald-500/10' : 'border-red-500/40 bg-red-500/10'}`}><b className={picked === q.c ? 'text-emerald-400' : 'text-red-400'}>{picked === q.c ? 'Correct' : `Not quite. The answer is ${'ABCD'[q.c]}.`}</b>{q.e && <div className="mt-1 space-y-1"><Md>{q.e}</Md></div>}</div>}
    </>
  )
}

function Quiz({ id }) {
  const { s, set, answer } = useStore()
  const { admin } = s.user
  const [priv, setPriv] = useState(false)
  const [i, setI] = useState(0)
  const [log, setLog] = useState({})
  const [picked, setPicked] = useState(null)
  const [tag, setTag] = useState('')
  const [form, setForm] = useState(null)
  const pub = s.quiz[id] || []
  const own = s.privQuiz[id] || []
  const deck = byTag(priv ? own : pub, tag)
  const done = i >= deck.length && deck.length > 0
  const q = deck[i]
  const sent = q && log[q.id] !== undefined
  const score = useMemo(() => Object.values(log).filter(Boolean).length, [log])
  const pick = (p, t = '') => { setPriv(p); setI(0); setLog({}); setPicked(null); setForm(null); setTag(t) }
  const put = (p, fn) => set((st) => { const k = p ? 'privQuiz' : 'quiz'; return { [k]: { ...st[k], [id]: fn(st[k][id] || []) } } })
  const start = (kind, p) => { if (priv !== p) pick(p); setForm({ kind, p }) }
  const next = () => { setPicked(null); setI(i + 1) }
  const wide = priv && !own.length && !form
  const answerable = deck.filter((x) => !x.missing).length
  return (
    <div className={`mx-auto ${wide ? '' : 'max-w-3xl'}`}>
      <div className="grid gap-3 md:grid-cols-2" hidden={!!form && form.kind !== 'order'}>
        <DeckCard on={!priv} title="Public Quiz" sub="Admin questions shared with the class" count={`${pub.length} questions`} onClick={() => pick(false)}>
          {admin && <><button className="btn-s" onClick={() => start('add', false)}><Plus size={14} />Add Public</button><button className="btn-s" onClick={() => start('paste', false)}><FileText size={14} />Paste Public</button><button className="btn-s" disabled={pub.length < 2} onClick={() => start('order', false)}><ListOrdered size={14} />Reorder</button></>}
        </DeckCard>
        <DeckCard amber on={priv} title="Private Quiz" sub="Only your personal questions" count={`${own.length} questions`} onClick={() => pick(true)}>
          <button className="btn-s" onClick={() => start('add', true)}><Plus size={14} />Add Private</button><button className="btn-s" onClick={() => start('paste', true)}><FileText size={14} />Paste Private</button>
        </DeckCard>
      </div>
      <div className="mt-6">
        {!form && <TagFilter list={priv ? own : pub} value={tag} onChange={(t) => pick(priv, t)} />}
        {form?.kind === 'add' && <QForm title={form.p ? 'New Private Question' : 'New Public Question'} onPaste={() => setForm({ kind: 'paste', p: form.p })} onClose={() => setForm(null)} onSave={(x) => { put(form.p, (l) => [...l, x]); setForm(null) }} />}
        {form?.kind === 'edit' && <QForm title="Edit Question" init={q} onClose={() => setForm(null)} onSave={(x) => { put(priv, (l) => l.map((y) => (y.id === x.id ? x : y))); setForm(null) }} />}
        {form?.kind === 'paste' && <Paste title={form.p ? 'Paste Private Quiz Questions' : 'Paste Public Quiz Questions'} intro={<>Paste the AI output below. The importer accepts <b>QUESTION 1:</b> or <b>Q:</b>, options written as <b>A)</b>, <b>A:</b>, or <b>A.</b>, and <b>CORRECT:</b> or <b>ANSWER:</b>. Blank lines are recommended but not required.</>} prompt={QUIZ_PROMPT} sample={'QUESTION 1: What is the main function of mitochondria?\nA) Protein synthesis\nB) Energy production\nC) Cell division\nD) DNA replication\nCORRECT: B\nEXPLANATION: Mitochondria produce ATP.\n\nQUESTION 2: ...'} parse={parseQuiz} button="Import Questions" onClose={() => setForm(null)} onImport={(r) => { put(form.p, (l) => [...l, ...r]); setForm(null) }} />}
        {form?.kind === 'order' && <Reorder label="Question" list={pub} onClose={() => setForm(null)} onSave={(l) => { put(false, () => l); setForm(null) }} />}
        {(!form || form.kind === 'order') && (!deck.length
          ? <Empty dashed icon={FileQuestion} title={priv ? 'You have no private quiz questions for this lecture yet.' : 'No public quiz questions yet.'} />
          : done
            ? <Empty icon={Sparkles} title={`You got ${score} right and ${Object.keys(log).length - score} wrong.`}><p className="mt-1 text-sm text-muted">{Object.keys(log).length} of {answerable} questions answered. Wrong answers are saved in your Mistakes Bank.</p><div className="mt-6 flex gap-3"><button className="btn-p" onClick={() => pick(priv)}>Try again</button><a className="btn-o" href="#/mistakes">Open Mistakes Bank</a></div></Empty>
            : (
              <>
                <div className="mb-5 flex items-center justify-between px-2 text-sm font-bold text-fg/75"><span>Question {i + 1} / {deck.length}</span><span className="rounded-full border border-primary/30 bg-primary/15 px-3 py-1 text-xs text-primary">Score: {score}</span></div>
                <div className="rounded-3xl border border-line/60 bg-card/70 p-6 sm:p-8" key={q.id}>
                  <span className={`mb-4 inline-block rounded-full px-3 py-1 text-xs font-medium ${priv ? 'bg-amber-500/20 text-amber-400' : 'bg-primary/15 text-primary'}`}>{priv ? 'Private Question' : 'Public / Admin Question'}</span>
                  {q.missing ? <div className="py-14"><Missing what="question" admin={admin} onEdit={() => setForm({ kind: 'edit' })} /></div> : <Question q={q} picked={picked} setPicked={setPicked} sent={sent} />}
                </div>
                <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                  <span className="flex gap-3">{(admin || priv) && <><button className="btn-s" onClick={() => setForm({ kind: 'edit' })}><Pencil size={14} />Edit</button><button className="btn-s hover:text-red-400" onClick={() => confirm('Delete this question?') && put(priv, (l) => l.filter((x) => x.id !== q.id))}><Trash2 size={14} />Delete</button></>}</span>
                  {sent || q.missing ? <button className="btn-p px-6" onClick={next}>{i + 1 === deck.length ? 'See result' : 'Next Question'}<ChevronRight size={15} /></button> : <button className="btn-p px-6" disabled={picked === null} onClick={() => { const ok = picked === q.c; setLog({ ...log, [q.id]: ok }); answer(q.id, ok) }}>Submit Answer</button>}
                </div>
              </>
            ))}
      </div>
    </div>
  )
}
