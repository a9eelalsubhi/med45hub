import { useEffect, useState } from 'react'
import { BookOpen, BrainCircuit, ClipboardCheck, LayoutDashboard, Leaf, LogOut, Moon, Send, Shield, Sun, User } from 'lucide-react'
import { useStore } from './store.jsx'
import { useRoute } from './ui.jsx'
import { TELEGRAM } from './data.js'
import Dashboard from './pages/Dashboard.jsx'
import { Curriculum, Module, Subject } from './pages/Curriculum.jsx'
import Lecture from './pages/Lecture.jsx'
import CheckList from './pages/CheckList.jsx'
import Greenhouse from './pages/Greenhouse.jsx'
import { Admin, Analytics, Badges, Login, Mistakes, Profile, Review } from './pages/Extras.jsx'

const NAV = [
  ['', 'Dashboard', LayoutDashboard],
  ['curriculum', 'Curriculum', BookOpen],
  ['greenhouse', 'Greenhouse', Leaf],
  ['checklist', 'Check List', ClipboardCheck],
  ['mistakes', 'Mistakes Bank', BrainCircuit],
]
const PAGES = { '': Dashboard, curriculum: Curriculum, module: Module, subject: Subject, lecture: Lecture, checklist: CheckList, greenhouse: Greenhouse, mistakes: Mistakes, badges: Badges, analytics: Analytics, review: Review, profile: Profile, admin: Admin }

function greeting(name) {
  if (/[\u0600-\u06ff]/.test(name)) {
    const h = new Date().getHours()
    return [`${h >= 4 && h < 12 ? 'صباح الخير' : 'مساء الخير'}، ${name}`, 'فخورون باجتهادك، واصل تألقك']
  }
  return [`Hello, ${name}`, "Keep going, you're making progress"]
}

function Nav({ page }) {
  const { s, set } = useStore()
  const { admin, name } = s.user
  const items = admin ? [...NAV, ['admin', 'Admin Panel', Shield]] : NAV
  const [hi, msg] = greeting(name)
  const active = ['module', 'subject', 'lecture'].includes(page) ? null : page
  return (
    <header className="relative border-b border-line/50 bg-card/40">
      <div aria-hidden className="nav-mark pointer-events-none absolute inset-0" />
      <div className={`relative mx-auto flex h-[82px] max-w-7xl items-center px-4 sm:px-6 ${admin ? 'lg:gap-0' : 'gap-6 lg:gap-[66px] lg:pr-[30px]'}`}>
        <a href="#/" aria-label="Med45Hub, dashboard" className="shrink-0"><img src="./logo.png" alt="" width="158" height="53" className="logo w-28 sm:w-[158px]" /></a>
        <nav aria-label="Main" className="hidden h-full items-center lg:flex" style={{ gap: 32 }}>
          {items.map(([k, label, I]) => (
            <a key={k} href={`#/${k}`} aria-current={active === k ? 'page' : undefined}
              className={`relative flex h-full items-center gap-[11px] text-sm font-bold leading-5 transition ${active === k ? 'text-primary after:absolute after:inset-x-0 after:bottom-[5px] after:h-0.5 after:bg-primary' : 'text-fg/70 hover:text-fg'}`}>
              <I size={16} className={admin ? 'shrink' : 'shrink-0'} /><span className={admin ? '' : 'whitespace-nowrap'}>{label}</span>
            </a>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-3">
          <div className="mr-1 hidden text-right leading-tight md:block" dir="auto">
            <div className="whitespace-nowrap text-xs font-bold">{hi}</div>
            <div className="whitespace-nowrap text-[10px] text-muted">{msg}</div>
          </div>
          {admin && <a href="#/admin" className="btn hidden rounded-xl border border-primary/50 px-3 py-1.5 text-xs text-primary hover:bg-primary/10 xl:inline-flex"><Shield size={15} />Admin Panel</a>}
          <button aria-label="Switch theme" onClick={() => set((p) => ({ theme: p.theme === 'dark' ? 'light' : 'dark' }))} className="rounded-lg p-1.5 text-fg/80 hover:text-primary">{s.theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}</button>
          <a aria-label="Profile" href="#/profile" className="rounded-lg p-1.5 text-fg/80 hover:text-primary"><User size={16} /></a>
          <button aria-label="Sign out" onClick={() => { set({ user: null }); location.hash = '#/' }} className="rounded-lg p-1.5 hover:text-brand"><LogOut size={16} /></button>
        </div>
      </div>
      <nav aria-label="Main, mobile" className="relative flex gap-1 overflow-x-auto border-t border-line/40 px-3 lg:hidden">
        {items.map(([k, label, I]) => <a key={k} href={`#/${k}`} aria-current={active === k ? 'page' : undefined} className={`flex shrink-0 items-center gap-2 border-b-2 px-3 py-3 text-[13px] font-bold ${active === k ? 'border-primary text-primary' : 'border-transparent text-fg/70'}`}><I size={15} />{label}</a>)}
      </nav>
    </header>
  )
}

const Footer = () => (
  <footer dir="rtl" className="mt-16 border-t border-line/40 bg-card/30 px-4 py-5">
    <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-3 text-[13px] text-muted">
      <p>تم الإشراف على الموقع من قبل لجنة الدعم التقني. إذا واجهتك مشكلة أو احتجت مساعدة، تواصل معنا:</p>
      <a href={TELEGRAM} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full border border-sky-500/40 bg-sky-500/15 px-3.5 py-1.5 text-[13px] font-bold text-sky-400 hover:bg-sky-500/25"><Send size={14} />تواصل عبر Telegram</a>
    </div>
  </footer>
)

export default function App() {
  const { s, touch } = useStore()
  const [page = '', ...args] = useRoute()
  const [ready, setReady] = useState(false)
  useEffect(() => { document.fonts?.ready.then(() => setReady(true)) }, [])
  const signedIn = !!s.user
  useEffect(() => { if (signedIn) touch() }, [signedIn])
  if (!signedIn) return <Login />
  const P = PAGES[page] || Dashboard
  return (
    <div className="flex min-h-screen flex-col" data-ready={ready}>
      <Nav page={page} />
      <div className="flex-1" key={page + args.join('/')}><P args={args} /></div>
      <Footer />
    </div>
  )
}
