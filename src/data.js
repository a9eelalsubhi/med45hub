import { Baby, BicepsFlexed, Bone, BookOpen, Brain, Bug, ClipboardCheck, Dna, FlaskConical, HeartPulse, Microscope, Pill, Scan, Shield, Stethoscope } from 'lucide-react'

export const TELEGRAM = 'https://telegram.org' // the original link is not readable in the recordings

export const MODULES = [
  { id: 'b', name: 'Module B — Locomotion and Musculoskeletal Sciences', desc: 'Bones, joints, muscles, movement, and the clinical science of the musculoskeletal system', icon: BicepsFlexed, tone: 'indigo', current: true },
  { id: 'ims', name: 'IMS Module — Integerated Medical Sciences 3Y', desc: 'Integrated Medical Sciences is a comprehensive module that integrates the core concepts of the four modules', icon: Stethoscope, tone: 'teal' },
  { id: 'a', name: 'Module A — Neuroscience and Behavioral Sciences', desc: 'The nervous system, brain function, behavior, and the foundations of neurological disease', icon: Brain, tone: 'purple' },
  { id: 'c', name: 'Module C — Endocrine and Reproductive Sciences', desc: 'Hormones, endocrine organs, reproduction, development, and related clinical conditions', icon: Baby, tone: 'pink' },
  { id: 'd', name: 'Module D — Genetics, Development, and Cancer', desc: 'Human genetics, embryologic development, molecular biology, and the science of cancer', icon: Dna, tone: 'orange' },
]

// [id, name, icon, tone, lecture count]. The last four counts are not visible in the
// recordings; only their sum (5) is known from the module total of 56.
const S = [
  ['guide', 'Guide Line & Check List of Module', BookOpen, 'teal', 2],
  ['anatomy', 'Anatomy', Bone, 'indigo2', 22],
  ['embryology', 'Embryology', Baby, 'pink', 2],
  ['histology', 'Histology', Microscope, 'fuchsia', 3],
  ['biochemistry', 'Biochemistry', FlaskConical, 'orange', 4],
  ['physiology', 'Physiology', HeartPulse, 'green', 6],
  ['pathology', 'Pathology', Bug, 'red', 8],
  ['pharmacology', 'Pharmacology', Pill, 'amber', 4],
  ['microbiology', 'Microbiology', Microscope, 'fuchsia', 2],
  ['immunology', 'Immunology', Shield, 'indigo2', 1],
  ['radiology', 'Radiology', Scan, 'sky', 1],
  ['osce', 'OSCE', ClipboardCheck, 'teal', 1],
]
export const SUBJECTS = S.map(([id, name, icon, tone]) => ({ id, name, icon, tone, module: 'b' }))

const KNOWN = ['Upper limbs : bones and joints', 'Shoulder and arm muscles', 'Forearm and Hand Muscle', 'Upper Limb Blood Vessels', 'Upper Limb Nerves', 'Upper Limb Clinical Anatomy']
export const LECTURES = S.flatMap(([sub, name, , , n]) => Array.from({ length: n }, (_, i) => {
  const known = sub === 'anatomy' ? KNOWN[i] : null
  return { id: `${sub}-${i + 1}`, subject: sub, title: known || `${name === S[0][1] ? 'Guide Line' : name} lecture ${i + 1}`, type: sub === 'anatomy' && i >= 13 ? 'Lab' : 'IL', missing: !known }
}))

const fill = (lec, first, n, blank) => [first, ...Array.from({ length: n - (first ? 1 : 0) }, (_, i) => blank(`${lec}-${i + (first ? 2 : 1)}`))].filter(Boolean)
const blankCard = (id) => ({ id: 'c-' + id, missing: true })
const blankQ = (id) => ({ id: 'q-' + id, missing: true })

export const SEED_CARDS = () => ({
  'anatomy-1': fill('anatomy-1', { id: 'c-anatomy-1-1', q: 'What bones form the pectoral girdle?', a: 'Scapula, clavicle, and humerus.' }, 54, blankCard),
  'anatomy-2': fill('anatomy-2', null, 91, blankCard),
})
export const SEED_QUIZ = () => ({
  'anatomy-1': fill('anatomy-1', {
    id: 'q-anatomy-1-1',
    q: 'A 24-year-old man falls directly onto his shoulder during a football match. X-ray shows a fracture at the most common fracture site of the clavicle. Which location is most likely fractured?',
    o: ['Medial (sternal) end of the clavicle', 'Junction of the medial 2/3 and lateral 1/3 of the clavicle', 'Acromial end of the clavicle', 'Conoid tubercle'],
    c: 1, e: '',
  }, 10, blankQ),
  'anatomy-2': fill('anatomy-2', null, 25, blankQ),
})

const bold = (t) => t.replace(/[A-Za-z0-9]/g, (ch) => {
  const n = ch.charCodeAt(0)
  return String.fromCodePoint(n >= 97 ? 0x1d41a + n - 97 : n >= 65 ? 0x1d400 + n - 65 : 0x1d7ce + n - 48)
})
export const SEED_VIDEOS = {
  'anatomy-1': [
    [`${bold('01. Osteology "bones" of the upper limb (Introduction)')} 💪🦴🖐️🎯 (مقدمه عن عظام الطرف العلوى)`, 'UNoXCIttjE4'],
    [`${bold('02. Clavicle')} 🔗🦴 (عظمة الترقوه )`, 'ErPHBoc4Q7M'],
    [`${bold('03. Scapula')} 🛡️🦴 (عظمة اللوح)`, 'bZXqFgwPi0I'],
    [`${bold('04. Humerus')} 💪🦴 (عظم العضد)`, 'MkTfkgxzKCs'],
    [`${bold('05. Ulna')} 🦴🪓🔨 (عظم الزند)`, 'MRAGMFMeEYY'],
    [`${bold('06. Radius')} 🦴🛠️ (عظم الكعبره)`, 'wdFAYo5O4-I'],
    [`${bold('07. Hand (bonny skeleton)')} 🤚🖐️✊ (الهيكل العظمى لليد)`, 'OSkSwVGSm30'],
  ].map(([title, yt]) => ({ title, url: `https://youtu.be/${yt}`, desc: '' })),
}
export const ytId = (u = '') => u.match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/)?.[1]

// File names as shown in the recordings. The files themselves were not recoverable.
export const SEED_NOTES = { 'anatomy-1': [{ id: 'n-1', title: 'Clavicle Anatomy', by: 'Dr.Rand' }] }
export const SEED_PDF = { 'anatomy-1': 'Upper Limb Bones and Joints' }

export const QUIZ_PROMPT = `Create multiple-choice quiz questions from the medical content I provide.

Rules:
- Return only plain text. Do not use JSON, Markdown code fences, tables, or extra commentary.
- Create exactly 4 options for every question: A, B, C, and D.
- Use one best answer only.
- Write the correct answer as one letter: A, B, C, or D.
- Include a short, medically accurate explanation.
- Separate questions with one blank line.

Use this exact format:

QUESTION 1: Write the question here
A) First option
B) Second option
C) Third option
D) Fourth option
CORRECT: B
EXPLANATION: Explain briefly why B is correct.

QUESTION 2: Write the next question here
A) First option
B) Second option
C) Third option
D) Fourth option
CORRECT: A
EXPLANATION: Explain briefly why A is correct.

Now generate questions from this content:
[PASTE THE LECTURE CONTENT HERE]`

export const CARD_PROMPT = `Create flashcards from the medical content I provide.

Rules:
- Return only plain text. Do not use JSON, Markdown code fences, tables, or extra commentary.
- Test one fact per card.
- Keep every answer short and medically accurate.
- Separate cards with one blank line.

Use this exact format:

Q: Write the question here
A: Write the answer here

Now generate flashcards from this content:
[PASTE THE LECTURE CONTENT HERE]`

export const TREES = [
  { id: 'starter', name: 'Starter tree', hint: 'Your first focus tree.' },
  { id: 'seedling', name: 'Seedling tree' },
  { id: 'willow', name: 'Willow tree' },
  { id: 'crystal', name: 'Crystal tree' },
  { id: 'legendary', name: 'Legendary tree' },
  { id: 'golden', name: 'Golden tree' },
]
export const MISSIONS = [
  { id: 'm1', name: 'First roots', lvl: 'EASY', hint: 'Complete your first focus session.', tree: 'seedling', of: 'sessions', goal: 1, coins: 10 },
  { id: 'm2', name: 'Steady gardener', lvl: 'MEDIUM', hint: 'Reach 100 focused minutes.', tree: 'willow', of: 'minutes', goal: 100, coins: 40 },
  { id: 'm3', name: 'Deep roots', lvl: 'HARD', hint: 'Complete five focus sessions.', tree: 'crystal', of: 'sessions', goal: 5, coins: 60 },
  { id: 'm4', name: 'The impossible', lvl: 'IMPOSSIBLE', hint: 'Reach 1,000 focused minutes.', tree: 'legendary', of: 'minutes', goal: 1000, coins: 250 },
]
export const SHOP = [
  { id: 'fern', name: 'Moss fern', price: 50, hint: 'A calm green accent for your garden.' },
  { id: 'orchid', name: 'Blue orchid', price: 110, hint: 'A rare bloom for focused minds.' },
  { id: 'golden', name: 'Golden tree', price: 250, hint: 'A warm tree that marks consistency.' },
]
