/** Everything personal on the site is here. Edit this file to update it. */
export const profile = {
  name: 'Deepak Kumar Sah',
  title: 'Information systems student and developer in Prague',
  lead: 'I build forecasting tools, dashboards and websites, and I check every result against the simplest alternative.',
  seeking: 'Looking for a data analyst or IT internship, or a part-time role, in Prague.',
  about: [
    'I study Information Systems Management at the Prague University of Economics and Business (VŠE), after a bachelor’s degree in computer applications in India. My projects sit where data, software and business meet.',
    'One of my forecasts once looked too good to be true, and it was: the model could see the price it had to predict. The corrected version is public. It no longer looks brilliant, but you can trust it.',
  ],
  facts: [
    ['Based in', 'Prague, Czech Republic'],
    ['Studying', 'MSc Information Systems Management, until 2027'],
    ['Languages', 'English (professional), Hindi (native), Czech (beginner)'],
    ['Thesis', 'How to brief AI coding agents'],
  ],
  /** Read from VITE_CONTACT_EMAIL in `.env.local`. While it is empty, the site offers LinkedIn instead. */
  email: (import.meta.env.VITE_CONTACT_EMAIL ?? '') as string,
  linkedin: 'https://www.linkedin.com/in/deepak-kumar-sah-780311258/',
  github: 'https://github.com/Deepaksah07',
  cv: 'Deepak-Kumar-Sah-CV.pdf',
  /** Put a portrait in `public/img` and write its name here, for example 'portrait.webp'. */
  photo: null as string | null,
}

export type Entry = {
  lane: 'Employment' | 'Education' | 'Own projects' | 'Certificates'
  title: string
  place: string
  dates: string
  /** Decimal years, for the timeline. A single value draws a point. */
  from: number
  to?: number
  /** The end is still ahead. */
  open?: boolean
}

export const timeline: Entry[] = [
  { lane: 'Employment', title: 'Freelance front-end developer', place: 'ARDORE The Agency, France', dates: 'February to March 2026', from: 2026.08, to: 2026.25 },
  { lane: 'Education', title: 'Bachelor of Computer Applications', place: 'Netaji Subhas University', dates: 'August 2022 to July 2025', from: 2022.58, to: 2025.55 },
  { lane: 'Education', title: 'MSc Information Systems Management', place: 'VŠE Prague', dates: 'September 2025 to 2027', from: 2025.67, to: 2027.5, open: true },
  { lane: 'Own projects', title: 'ForecastIQ and the S&P 500 pipeline', place: 'Both public on GitHub', dates: 'Since July 2026', from: 2026.5, to: 2026.99, open: true },
  { lane: 'Certificates', title: 'Data Analysis Projects', place: 'Great Learning', dates: 'January 2025', from: 2025.04 },
  { lane: 'Certificates', title: 'ADOIT Fundamentals', place: 'BOC Group', dates: 'January 2026', from: 2026.05 },
  { lane: 'Certificates', title: 'Introducing SAP Business Data Cloud', place: 'SAP', dates: 'April 2026', from: 2026.31 },
  { lane: 'Certificates', title: 'Data Analytics Job Simulation', place: 'Deloitte Australia on Forage', dates: 'December 2026', from: 2026.94 },
]

export const job = {
  title: 'Freelance front-end developer',
  place: 'ARDORE The Agency, France (remote)',
  dates: 'February to March 2026',
  points: [
    'Designed and built the marketing agency’s website in React, TypeScript and Vite',
    'Connected Supabase for the data behind it, with TanStack Query for caching',
    'Made the interface responsive and accessible, and deployed it on Vercel',
  ],
  tools: ['React', 'TypeScript', 'Vite', 'Tailwind CSS', 'shadcn/ui', 'Framer Motion', 'Supabase', 'TanStack Query', 'Vercel'],
  project: 'ardore',
}

export const education = [
  {
    title: 'MSc Information Systems Management',
    place: 'Prague University of Economics and Business (VŠE)',
    dates: 'September 2025 to 2027 (expected)',
    text: 'Taught in English. Courses include Enterprise Architecture, Audit of Information Systems, Software Process Improvement and Product Management.',
    credits: { done: 108, total: 120 },
    grade: { value: 1.61, best: 1, worst: 4 },
  },
  {
    title: 'Bachelor of Computer Applications',
    place: 'Netaji Subhas University, Jamshedpur, India',
    dates: 'August 2022 to July 2025',
    text: 'Graduated First Class with Distinction.',
  },
]

export type Certificate = { title: string; by: string; date?: string; image?: string; width?: number; height?: number; verify?: string; note?: string }

export const certificates: Certificate[] = [
  {
    title: 'Introducing SAP Business Data Cloud', by: 'SAP', date: '23 April 2026',
    image: 'cert-sap.webp', width: 848, height: 1200, verify: 'https://badger.learning.sap.com/verify/xamyg-bysih-nubut-pyhod-rocuh',
  },
  { title: 'ADOIT Fundamentals', by: 'BOC Group', date: '20 January 2026', image: 'cert-adoit.webp', width: 1200, height: 848, note: 'Enterprise architecture with ArchiMate' },
  { title: 'Data Analytics Job Simulation', by: 'Deloitte Australia on Forage', date: '10 December 2026', image: 'cert-deloitte.webp', width: 1153, height: 846, note: 'Data analysis and forensic technology' },
  {
    title: 'Data Analysis Projects', by: 'Great Learning', date: 'January 2025',
    image: 'cert-great-learning.webp', width: 1200, height: 848, verify: 'https://www.mygreatlearning.com/certificate/RLYIMDFX',
  },
  { title: 'Salesforce Certified AI Associate', by: 'Salesforce', note: 'Certificate number 5487688' },
]
