import { LayoutGroup, motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { profile } from '../data/profile'
import { lockScroll } from '../lib/scroll'

const links = [
  ['about', 'About'],
  ['skills', 'Skills'],
  ['work', 'Work'],
  ['experience', 'Experience'],
  ['education', 'Education'],
  ['certificates', 'Certificates'],
  ['contact', 'Contact'],
] as const

function useActiveSection() {
  const [active, setActive] = useState('')
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: '-45% 0px -54% 0px' },
    )
    for (const el of document.querySelectorAll('main > section[id]')) io.observe(el)
    return () => io.disconnect()
  }, [])
  return active
}

export function Header() {
  const active = useActiveSection()
  const [solid, setSolid] = useState(false)
  const menu = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const check = () => setSolid(scrollY > 60)
    check()
    addEventListener('scroll', check, { passive: true })
    return () => removeEventListener('scroll', check)
  }, [])

  const open = () => {
    menu.current?.showModal()
    lockScroll(true)
  }
  const close = () => menu.current?.close()

  return (
    <header className="fixed inset-x-0 top-0 z-40">
      <a href="#about" className="btn btn-solid absolute top-3 left-3 -translate-y-24 focus:translate-y-0">
        Skip to content
      </a>
      <div
        className={`wrap mt-3 flex items-center justify-between gap-6 rounded-full border py-2 pr-2 pl-5 transition-[background-color,border-color] duration-500 md:mt-4 ${
          solid ? 'border-line bg-[rgb(9_14_25/0.72)] backdrop-blur-xl' : 'border-transparent'
        }`}
      >
        <a href="#top" className="wide text-[0.95rem] whitespace-nowrap text-ink" style={{ '--wdth': 112, '--wght': 640 } as React.CSSProperties}>
          {profile.name}
        </a>
        <nav aria-label="Main" className="hidden lg:block">
          <LayoutGroup id="nav">
            <ul className="flex items-center">
              {links.map(([id, label]) => (
                <li key={id}>
                  <a
                    href={`#${id}`}
                    aria-current={active === id ? 'true' : undefined}
                    className={`relative block px-3.5 py-2 text-[0.94rem] transition-colors duration-300 hover:text-ink ${active === id ? 'text-ink' : 'text-body'}`}
                  >
                    {active === id && (
                      <motion.span
                        layoutId="here"
                        className="absolute inset-0 -z-10 rounded-full bg-[rgb(160_190_230/0.14)]"
                        transition={{ type: 'spring', stiffness: 380, damping: 34 }}
                      />
                    )}
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </LayoutGroup>
        </nav>
        <div className="flex items-center gap-2">
          <a href={profile.cv} download className="btn btn-solid hidden min-h-10! px-5! text-[0.94rem] sm:inline-flex">
            Download CV
          </a>
          <button type="button" onClick={open} aria-haspopup="dialog" className="btn btn-line min-h-10! px-5! text-[0.94rem] lg:hidden">
            Menu
          </button>
        </div>
      </div>

      <dialog
        ref={menu}
        aria-label="Menu"
        onClose={() => lockScroll(false)}
        className="m-0 h-dvh max-h-none w-screen max-w-none bg-[rgb(6_10_18/0.94)] text-body backdrop-blur-2xl"
      >
        <div className="wrap flex h-full flex-col overflow-y-auto py-5">
          <div className="flex justify-end">
            <button type="button" onClick={close} className="btn btn-line min-h-10! px-5!">
              Close
            </button>
          </div>
          <nav aria-label="Menu" className="my-auto py-6">
            <ul>
              {links.map(([id, label]) => (
                <li key={id}>
                  <a
                    href={`#${id}`}
                    onClick={close}
                    className="wide block py-2 text-[clamp(2rem,9vw,3.4rem)] leading-tight text-ink"
                    style={{ '--wdth': active === id ? 125 : 104, '--wght': active === id ? 700 : 460 } as React.CSSProperties}
                  >
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="flex flex-wrap gap-x-6 gap-y-2 pb-4">
            <a className="link" href={profile.cv} download>Download CV</a>
            {profile.email && <a className="link" href={`mailto:${profile.email}`}>Email</a>}
            <a className="link" href={profile.linkedin}>LinkedIn</a>
            <a className="link" href={profile.github}>GitHub</a>
          </div>
        </div>
      </dialog>
    </header>
  )
}
