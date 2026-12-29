import { useState } from 'react'
import { Panel } from './parts'

export const components = [
  { name: 'Control environment', risk: 'There is no rule about unapproved tools, and leaders use them too.', audit: 'Review the acceptable use policy and how managers behave.' },
  { name: 'Risk assessment', risk: 'Shadow IT is missing from the risk register.', audit: 'Check the register and ask whether anyone looks for it.' },
  { name: 'Control activities', risk: 'Anyone can buy software, and nobody watches the network.', audit: 'Test how software is bought. Review network and cloud access logs.' },
  { name: 'Information and communication', risk: 'People don’t know the rules or where to ask for a new tool.', audit: 'Survey staff and check training records.' },
  { name: 'Monitoring', risk: 'Unapproved tools are never reviewed.', audit: 'Look for discovery tools, alerts and a place in the audit plan.' },
]

/** The five COSO components as layers. Pick one to see its risk and how to audit it. */
export default function ShadowIT() {
  const [at, setAt] = useState(0)
  return (
    <Panel title="Five layers to check" note="Risks and audit steps from the paper, shortened.">
      <div className="grid items-center gap-8 lg:grid-cols-2 lg:gap-14">
        <div className="layers mx-auto w-full max-w-[27rem]">
          {components.map((c, i) => (
            <button key={c.name} type="button" aria-pressed={i === at} onClick={() => setAt(i)} className="layer" style={{ '--i': i } as React.CSSProperties}>
              {c.name}
            </button>
          ))}
        </div>
        <div key={at} aria-live="polite" className="arrive min-h-[13rem]">
          <h4 className="text-2xl font-semibold">{components[at].name}</h4>
          <dl className="mt-4 space-y-4">
            <div>
              <dt className="text-[0.94rem] text-muted">What goes wrong</dt>
              <dd className="text-[1.125rem] text-ink">{components[at].risk}</dd>
            </div>
            <div>
              <dt className="text-[0.94rem] text-muted">What to audit</dt>
              <dd className="text-[1.125rem] text-ink">{components[at].audit}</dd>
            </div>
          </dl>
        </div>
      </div>
    </Panel>
  )
}
