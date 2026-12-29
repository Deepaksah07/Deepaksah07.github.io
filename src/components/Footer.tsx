import type { CSSProperties } from 'react'
import { profile } from '../data/profile'

export function Footer() {
  return (
    <footer data-scene="5" className="border-t border-line bg-night/60">
      <div className="wrap flex flex-wrap items-end justify-between gap-x-12 gap-y-6 py-10">
        <div>
          <p className="wide text-lg text-ink" style={{ '--wdth': 112 } as CSSProperties}>
            {profile.name}
          </p>
          <p className="mt-1 max-w-[34rem] text-[0.94rem]">
            Built with React, Three.js and GSAP. The 3D scene draws real S&P 500 closing prices, from November 2015 to November 2020.
          </p>
        </div>
        <a href="#top" className="link">
          Back to top
        </a>
      </div>
    </footer>
  )
}
