import { useEffect, useState } from 'react'
import { ArrowLeft, BookOpen, Brain, Flame, RotateCcw, X } from 'lucide-react'
import { useStore } from './store.jsx'

export const useRoute = () => {
  const read = () => (location.hash.replace(/^#\/?/, '') || '').split('/').filter(Boolean)
  const [r, setR] = useState(read)
  useEffect(() => {
    const f = () => { setR(read()); window.scrollTo(0, 0) }
    addEventListener('hashchange', f)
    return () => removeEventListener('hashchange', f)
  }, [])
  return r
}

// Icon-tile colours, one set per tone
export const TONES = {
  teal: 'border-teal-500/25 bg-teal-500/20 text-teal-400',
  indigo: 'border-indigo-500/30 bg-indigo-500/20 text-indigo-300',
  indigo2: 'border-indigo-500/25 bg-indigo-500/20 text-indigo-400',
  violet: 'border-violet-500/30 bg-violet-500/20 text-violet-300',
  purple: 'border-violet-600/30 bg-violet-600/25 text-violet-300',
  pink: 'border-pink-500/25 bg-pink-500/15 text-pink-400',
  fuchsia: 'border-fuchsia-500/25 bg-fuchsia-500/15 text-fuchsia-400',
  orange: 'border-orange-500/25 bg-orange-500/15 text-orange-300',
  red: 'border-red-500/25 bg-red-500/15 text-red-400',
  amber: 'border-amber-500/25 bg-amber-500/15 text-amber-400',
  green: 'border-emerald-500/25 bg-emerald-500/15 text-emerald-400',
  sky: 'border-sky-500/25 bg-sky-500/15 text-sky-300',
  mint: 'border-emerald-200/10 bg-emerald-200/10 text-emerald-300',
  lime: 'border-lime-500/25 bg-lime-500/15 text-lime-300',
}

export const Tile = ({ icon: I, tone = 'teal', size = 44, r = 12, k = 0.5, className = '' }) => (
  <span className={`inline-flex shrink-0 items-center justify-center border ${TONES[tone]} ${className}`} style={{ width: size, height: size, borderRadius: r }}><I size={size * k} strokeWidth={2} /></span>
)

export const Back = ({ to, children }) => (
  <a href={to} className="flex w-fit items-center gap-5 rounded-lg px-1.5 py-1 text-xs font-medium text-muted transition hover:text-fg"><ArrowLeft size={15} />{children}</a>
)

export const Page = ({ w = 'max-w-7xl', className = '', children }) => <main className={`mx-auto w-full ${w} px-4 sm:px-8 ${className}`}>{children}</main>

export const TypeBadge = ({ type, green }) => (
  <span className={`rounded-full border px-2 py-0.5 text-[10px] font-bold leading-4 ${green ? 'border-emerald-400/40 bg-emerald-400/25 text-emerald-300' : 'border-primary/40 bg-primary/15 text-primary'}`}>{type}</span>
)

const MARKS = [
  ['study', 'Study', BookOpen, 'border-emerald-400/50 bg-emerald-400/15 text-emerald-400'],
  ['rev', 'Revision', RotateCcw, 'border-sky-400/50 bg-sky-400/15 text-sky-400'],
  ['mcq', 'MCQ', Brain, 'border-violet-400/50 bg-violet-400/15 text-violet-400'],
  ['hard', 'Hard', Flame, 'border-orange-400/50 bg-orange-400/15 text-orange-400'],
]
export function Marks({ id, variant = 'chip' }) {
  const { s, mark } = useStore()
  const size = { chip: 'gap-1.5 rounded-full border px-2 py-[3px] text-[11px]', big: 'gap-2 rounded-xl border px-3.5 py-1.5 text-sm', bare: 'gap-1 rounded-lg border px-2 py-1 text-[10px]' }[variant]
  const ic = variant === 'big' ? 17 : 14
  return MARKS.map(([k, label, I, on]) => {
    const a = !!s.marks[id]?.[k]
    return (
      <button key={k} aria-pressed={a} onClick={(e) => { e.preventDefault(); e.stopPropagation(); mark(id, k) }}
        className={`inline-flex items-center whitespace-nowrap font-medium transition ${size} ${a ? on : `${variant === 'bare' ? 'border-transparent' : 'border-line/70'} text-fg/75 hover:border-primary/50 hover:text-fg`}`}><I size={ic} />{label}</button>
    )
  })
}

export const Bar = ({ v, className = '', color }) => <div className={`bar ${className}`}><i style={{ width: `${Math.min(100, v)}%`, background: color }} /></div>

export function Modal({ title, sub, onClose, children, w = 'max-w-5xl' }) {
  useEffect(() => {
    const f = (e) => e.key === 'Escape' && onClose()
    addEventListener('keydown', f)
    document.body.style.overflow = 'hidden'
    return () => { removeEventListener('keydown', f); document.body.style.overflow = '' }
  }, [onClose])
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div role="dialog" aria-modal="true" aria-label={title} className={`rise flex max-h-[92vh] w-full ${w} flex-col rounded-2xl border border-line bg-card p-6`}>
        <div className="mb-4 flex items-start justify-between gap-4">
          <div><h2 className="text-lg font-bold">{title}</h2>{sub && <p className="text-sm text-muted">{sub}</p>}</div>
          <button autoFocus aria-label="Close" onClick={onClose} className="rounded-full p-1.5 text-fg/80 hover:bg-line/50"><X size={16} /></button>
        </div>
        <div className="min-h-0 flex-1 overflow-auto">{children}</div>
      </div>
    </div>
  )
}

export const Empty = ({ icon: I, title, children, dashed, className = '' }) => (
  <div className={`flex flex-col items-center justify-center rounded-2xl border bg-card/40 px-6 py-16 text-center ${dashed ? 'border-dashed border-line' : 'border-line/40'} ${className}`}>
    {I && <I size={40} strokeWidth={1.6} className="mb-6 text-muted" />}
    <p className="text-lg font-medium">{title}</p>
    {children}
  </div>
)
