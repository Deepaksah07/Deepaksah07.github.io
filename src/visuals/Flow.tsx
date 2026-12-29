import { Panel } from './parts'

export type FlowData = { title: string; steps: { name: string; text: string }[] }

/** How the parts of a project hand work to each other, from left to right or top to bottom. */
export function Flow({ title, steps }: FlowData) {
  return (
    <Panel title={title}>
      <ol className="flow-steps grid gap-y-3 md:auto-cols-fr md:grid-flow-col md:gap-x-9">
        {steps.map((s, i) => (
          <li key={s.name} className="relative rounded-2xl border border-line bg-night/55 p-4 md:p-5" style={{ '--i': i } as React.CSSProperties}>
            <strong className="block font-semibold text-ink">{s.name}</strong>
            <span className="block text-[0.94rem] leading-snug">{s.text}</span>
          </li>
        ))}
      </ol>
    </Panel>
  )
}
