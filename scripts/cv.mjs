// Prints cv/cv.html to public/Deepak-Kumar-Sah-CV.pdf with the Chrome on this computer.
// The email comes from VITE_CONTACT_EMAIL, like the one on the site, so it never sits in the source.
import { execFileSync } from 'node:child_process'
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { loadEnv } from 'vite'

const out = resolve('public/Deepak-Kumar-Sah-CV.pdf')
const page = resolve('cv/print.tmp.html') // Next to cv.html, so its links to the fonts keep working.
const email = (loadEnv('production', process.cwd()).VITE_CONTACT_EMAIL ?? '').trim()

const { CHROME_PATH, PROGRAMFILES, LOCALAPPDATA } = process.env
const chrome = [
  CHROME_PATH,
  '/usr/bin/google-chrome',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  `${PROGRAMFILES}\\Google\\Chrome\\Application\\chrome.exe`,
  `${process.env['PROGRAMFILES(X86)']}\\Google\\Chrome\\Application\\chrome.exe`,
  `${LOCALAPPDATA}\\Google\\Chrome\\Application\\chrome.exe`,
].find((path) => path && existsSync(path))
if (!chrome) throw new Error('Chrome was not found. Set CHROME_PATH to its location.')

const profile = mkdtempSync(join(tmpdir(), 'cv-'))
try {
  const link = email && `<a href="mailto:${encodeURI(email)}">${email.replace(/[<>&]/g, '')}</a>`
  writeFileSync(page, readFileSync('cv/cv.html', 'utf8').replace('<!--email-->', () => link))
  execFileSync(chrome, [
    '--headless',
    '--disable-gpu',
    ...(process.getuid?.() === 0 ? ['--no-sandbox'] : []),
    `--user-data-dir=${profile}`,
    '--no-pdf-header-footer',
    `--print-to-pdf=${out}`,
    pathToFileURL(page).href,
  ], { stdio: 'pipe' })
} finally {
  rmSync(page, { force: true })
  rmSync(profile, { recursive: true, force: true })
}

const pages = readFileSync(out, 'latin1').match(/\/Type\s*\/Page\b/g)?.length ?? 0
if (pages !== 1) throw new Error(`The CV has ${pages} pages. Shorten cv/cv.html so it fits on one.`)
console.log(`Printed the CV ${email ? 'with' : 'without'} an email address`)
