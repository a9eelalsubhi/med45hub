import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { LECTURES, SEED_CARDS, SEED_QUIZ, SEED_VIDEOS, SEED_NOTES } from './data.js'

const KEY = 'med45hub'
export const DAY = 864e5
export const dayKey = (d = new Date()) => { const x = new Date(d); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}` }
export const uid = () => Math.random().toString(36).slice(2, 10)

const fresh = () => ({
  user: null, theme: 'dark',
  marks: {}, opened: {}, viewed: {}, notes: {},
  srs: {}, answers: {}, mistakes: {}, days: [],
  lectures: LECTURES, cards: SEED_CARDS(), quiz: SEED_QUIZ(), privCards: {}, privQuiz: {},
  videos: SEED_VIDEOS, videoNotes: {}, noteFiles: SEED_NOTES, files: {},
  countdown: { title: 'Year 3 officially starts', sub: 'Module B - Locomotion and Musculoskeletal Sciences', date: '2026-08-23T08:00' },
  garden: { sessions: [], coins: 0, claimed: {}, bought: {}, mode: 'day', tree: 'starter' },
})

function load() {
  try { return { ...fresh(), ...JSON.parse(localStorage.getItem(KEY) || '{}') } } catch { return fresh() }
}

const Ctx = createContext(null)
export const useStore = () => useContext(Ctx)

export function Store({ children }) {
  const [s, setS] = useState(load)
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(s)) } catch { /* storage full or blocked */ } }, [s])
  useEffect(() => { document.documentElement.dataset.theme = s.theme }, [s.theme])
  const api = useMemo(() => {
    const set = (fn) => setS((p) => ({ ...p, ...(typeof fn === 'function' ? fn(p) : fn) }))
    const active = (p) => (p.days.includes(dayKey()) ? p.days : [...p.days, dayKey()])
    return {
      set,
      touch: () => set((p) => ({ days: active(p) })),
      mark: (id, k) => set((p) => ({ marks: { ...p.marks, [id]: { ...p.marks[id], [k]: !p.marks[id]?.[k] } }, days: active(p) })),
      reset: () => setS((p) => ({ ...fresh(), user: p.user, theme: p.theme })),
      restore: (data) => setS({ ...fresh(), ...data }),
      // SM-2, with Hard / Medium / Easy mapped to grades 2 / 4 / 5
      grade: (cardId, g) => set((p) => {
        const c = p.srs[cardId] || { ef: 2.5, n: 0, int: 0 }
        const q = { hard: 2, medium: 4, easy: 5 }[g]
        const ef = Math.max(1.3, c.ef + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02)))
        const n = q < 3 ? 0 : c.n + 1
        const int = q < 3 ? 0 : n === 1 ? (q === 4 ? 3 : 4) : Math.round(c.int * ef)
        return { srs: { ...p.srs, [cardId]: { ef, n, int, due: Date.now() + (int ? int * DAY : 6e5), last: g } }, days: active(p) }
      }),
      answer: (qid, ok) => set((p) => ({ answers: { ...p.answers, [qid]: ok }, mistakes: ok ? p.mistakes : { ...p.mistakes, [qid]: Date.now() }, days: active(p) })),
    }
  }, [])
  return <Ctx.Provider value={{ s, ...api }}>{children}</Ctx.Provider>
}

export function streaks(days) {
  const set = new Set(days)
  let cur = 0
  for (let d = Date.now() - (set.has(dayKey()) ? 0 : DAY); set.has(dayKey(d)); d -= DAY) cur++
  let best = 0
  let run = 0
  let prev = null
  for (const k of [...days].sort()) { run = prev && Math.round((new Date(k) - new Date(prev)) / DAY) === 1 ? run + 1 : 1; best = Math.max(best, run); prev = k }
  return { cur, best: Math.max(best, cur) }
}

export const allCards = (s) => Object.entries(s.cards).flatMap(([lec, l]) => l.map((c) => ({ ...c, lec }))).concat(Object.entries(s.privCards).flatMap(([lec, l]) => l.map((c) => ({ ...c, lec, priv: true }))))
export const allQuiz = (s) => Object.entries(s.quiz).flatMap(([lec, l]) => l.map((q) => ({ ...q, lec }))).concat(Object.entries(s.privQuiz).flatMap(([lec, l]) => l.map((q) => ({ ...q, lec, priv: true }))))
export const dueCards = (s) => allCards(s).filter((c) => !s.srs[c.id] || s.srs[c.id].due <= Date.now())

export function totals(s) {
  const lectures = s.lectures.length
  const opened = s.lectures.filter((l) => s.opened[l.id]).length
  const cards = allCards(s)
  const done = cards.filter((c) => s.srs[c.id]).length
  const quiz = allQuiz(s)
  const right = quiz.filter((q) => s.answers[q.id]).length
  const r = (a, b) => (b ? a / b : 0)
  // Both recordings (1/56 -> 1%, 11/56 -> 7%) fit the average of the three rates.
  const overall = Math.round((r(opened, lectures) + r(done, cards.length) + r(right, quiz.length)) / 3 * 100)
  return { lectures, opened, done, overall, right, cards: cards.length, quiz: quiz.length, mistakes: Object.keys(s.mistakes).length }
}

export const pct = (list, s, k) => (list.length ? Math.round(list.filter((l) => s.marks[l.id]?.[k]).length / list.length * 100) : 0)

// Uploaded PDFs stay in this browser (IndexedDB).
const db = () => new Promise((ok, no) => {
  const r = indexedDB.open('med45hub-files', 1)
  r.onupgradeneeded = () => r.result.createObjectStore('f')
  r.onsuccess = () => ok(r.result)
  r.onerror = () => no(r.error)
})
const tx = async (mode, fn) => { const d = await db(); return new Promise((ok, no) => { const q = fn(d.transaction('f', mode).objectStore('f')); q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error) }) }
export const putFile = (id, blob) => tx('readwrite', (o) => o.put(blob, id))
export const getFile = (id) => tx('readonly', (o) => o.get(id))
export const delFile = (id) => tx('readwrite', (o) => o.delete(id))
