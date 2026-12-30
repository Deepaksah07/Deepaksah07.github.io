import { useState, type ReactNode } from 'react'
import { closes, COUNT } from '../lib/prices'
import { useSeen } from '../lib/hooks'
import { Dots } from './Agile'
import { frame } from './Ardore'
import { DiagramSvg } from './Diagram'
import { toPath } from './scales'
import { components } from './ShadowIT'
import { conditions, example } from './Thesis'

const img = (name: string, width: number, height: number) => (
  <img src={`img/${name}.webp`} alt="" width={width} height={height} loading="lazy" decoding="async" className="block h-auto w-full" />
)

/** Five years of real closing prices; the part used for testing is highlighted. */
function PriceLine() {
  const [ref, seen] = useSeen<SVGSVGElement>()
  const w = 640
  const h = 330
  const min = Math.min(...closes) * 0.97
  const max = Math.max(...closes) * 1.02
  const points = closes.map((c, i): [number, number] => [(i / (COUNT - 1)) * w, h - ((c - min) / (max - min)) * h])
  const test = points.slice(-61)
  const draw = (delay: number) => ({ strokeDasharray: 1, strokeDashoffset: seen ? 0 : 1, transition: `stroke-dashoffset 2.2s ${delay}s cubic-bezier(.5,0,.2,1)` })
  return (
    <svg ref={ref} viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 h-[82%] w-full">
      <linearGradient id="fall" x1="0" x2="0" y1="0" y2="1">
        <stop offset="0" stopColor="var(--color-c1)" stopOpacity="0.32" />
        <stop offset="1" stopColor="var(--color-c1)" stopOpacity="0" />
      </linearGradient>
      <path d={`${toPath(points)}L${w} ${h}L0 ${h}Z`} fill="url(#fall)" opacity={seen ? 1 : 0} style={{ transition: 'opacity 1.6s 1s' }} />
      <path d={toPath(points)} pathLength={1} fill="none" stroke="var(--color-ice)" strokeWidth={2} vectorEffect="non-scaling-stroke" style={draw(0)} />
      <path d={toPath(test)} pathLength={1} fill="none" stroke="var(--color-ember)" strokeWidth={3} vectorEffect="non-scaling-stroke" style={draw(1.7)} />
    </svg>
  )
}

function Scrubber() {
  const [at, setAt] = useState(15)
  return (
    <div
      className="absolute inset-0"
      onPointerMove={(e) => {
        const box = e.currentTarget.getBoundingClientRect()
        setAt(Math.min(15, Math.max(0, Math.floor(((e.clientX - box.left) / box.width) * 17))))
      }}
      onPointerLeave={() => setAt(15)}
    >
      {Array.from({ length: 16 }, (_, i) => (
        <img key={i} src={frame(i)} alt="" width={880} height={550} loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover" style={{ visibility: i === at ? 'visible' : 'hidden' }} />
      ))}
    </div>
  )
}

function Registered() {
  const [ref, seen] = useSeen<HTMLDivElement>()
  return (
    <div ref={ref} className="absolute inset-0 flex flex-col justify-center gap-1.5 px-6 py-4 lg:gap-4 lg:p-9">
      <p className="text-[0.94rem]">Short stays that show a registration number</p>
      {([['Barcelona', 69.9], ['New York', 37.9], ['Prague', 0], ['Brussels', 0]] as const).map(([city, v], i) => (
        <div key={city}>
          <div className="flex items-baseline justify-between">
            <span>{city}</span>
            <span className="wide text-xl text-ink lg:text-3xl" style={{ '--wdth': 110 } as React.CSSProperties}>{Math.round(v)}%</span>
          </div>
          <div className="mt-1 h-1.5 rounded-full bg-[rgb(196_214_240/0.18)]">
            <div className="h-full rounded-full bg-c1 transition-[width] duration-[1400ms] ease-swift" style={{ width: seen ? `${v}%` : 0, transitionDelay: `${i * 120}ms` }} />
          </div>
        </div>
      ))}
    </div>
  )
}

const covers: Record<string, ReactNode> = {
  forecastiq: (
    <div className="float-set absolute inset-0">
      <div className="absolute top-[13%] left-[7%] w-[88%] overflow-hidden rounded-xl shadow-2xl lg:left-[4%] lg:w-[112%]" style={{ '--tz': '20px' } as React.CSSProperties}>{img('forecastiq-dashboard', 1440, 900)}</div>
      <div className="absolute right-[5%] -bottom-[26%] w-[23%] overflow-hidden rounded-2xl border-4 border-[#4a5870] shadow-2xl" style={{ '--tz': '110px' } as React.CSSProperties}>{img('forecastiq-phone', 560, 1212)}</div>
    </div>
  ),
  sp500: <PriceLine />,
  taxing: <Registered />,
  ardore: <Scrubber />,
  korniza: (
    <div className="float-set absolute inset-0">
      <div className="absolute top-[12%] left-[9%] w-[106%] overflow-hidden rounded-xl shadow-2xl" style={{ '--tz': '10px' } as React.CSSProperties}>{img('korniza-walls', 1330, 496)}</div>
      <div className="absolute bottom-[9%] left-[-7%] w-[70%] overflow-hidden rounded-xl shadow-2xl" style={{ '--tz': '80px' } as React.CSSProperties}>{img('korniza-gifts', 945, 260)}</div>
    </div>
  ),
  uninudge: (
    <div className="fan absolute inset-0">
      {['uninudge-score', 'uninudge-alert', 'uninudge-setup'].map((n) => (
        <div key={n} className="overflow-hidden rounded-[1.1rem] border-[3px] border-[#4a5870] shadow-2xl">{img(n, 560, 1236)}</div>
      ))}
    </div>
  ),
  techtonic: (
    <div className="drift absolute inset-0"><DiagramSvg id="applications" className="absolute top-[14%] left-[-4%] w-[190%] max-w-none" /></div>
  ),
  bpmn: (
    <div className="drift absolute inset-0"><DiagramSvg id="export" className="absolute top-[-34%] left-[-3%] w-[205%] max-w-none" /></div>
  ),
  thesis: (
    <div className="absolute inset-0 grid grid-cols-6 content-center gap-1.5 p-[9%]">
      {example.map((block, b) => (
        <div key={b} className="space-y-1.5">
          {block.map((c) => (
            <div key={c} className="cell grid aspect-square place-items-center rounded-md text-[0.8rem] font-medium text-ink" style={{ background: `color-mix(in srgb, ${conditions[c].color} 52%, var(--color-panel))` }}>
              {conditions[c].id}
            </div>
          ))}
        </div>
      ))}
    </div>
  ),
  'shadow-it': (
    <div className="absolute inset-0 grid place-items-center px-[13%]">
      <div className="layers w-full py-0!">
        {components.map((c, i) => (
          <div key={c.name} className="layer py-[0.95rem]! text-[0.88rem]" style={{ '--i': i } as React.CSSProperties}>{c.name}</div>
        ))}
      </div>
    </div>
  ),
  agile: <div className="absolute inset-0 grid content-center px-[9%] text-[0.94rem]"><Dots size={9} /></div>,
}

export const Cover = ({ id }: { id: string }) => (
  <div aria-hidden="true" className="cover absolute inset-0 overflow-hidden">{covers[id]}</div>
)
