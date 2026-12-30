import { motion } from 'motion/react'
import { useState } from 'react'
import { Panel } from './parts'

export const conditions = [
  { id: 'C0', name: 'Prompt only', text: 'The agent gets the task and nothing else.', color: 'var(--color-none)' },
  { id: 'C1', name: 'Project context', text: 'One file holds the rules, commands and conventions.', color: 'var(--color-c1)' },
  { id: 'C2', name: 'Split context', text: 'The same rules, spread over five files that load only when needed.', color: 'var(--color-c3)' },
  { id: 'C3', name: 'Plan first', text: 'The single file again, but the agent writes a plan and waits for approval.', color: 'var(--color-c2)' },
]
/** An example order; every block holds each condition once. */
export const example = [[2, 0, 3, 1], [1, 3, 0, 2], [0, 2, 1, 3], [3, 1, 2, 0], [1, 0, 2, 3], [2, 3, 1, 0]]
const shuffle = (list: number[]) => list.map((v) => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map(([, v]) => v)

export default function Thesis() {
  const [blocks, setBlocks] = useState(example)
  const [focus, setFocus] = useState<number | null>(null)
  return (
    <Panel
      title="24 tasks, four conditions, six blocks"
      action={<button type="button" onClick={() => setBlocks(blocks.map(shuffle))} className="btn btn-line min-h-10! px-5! text-[0.94rem]">Shuffle the order</button>}
      note="Each block uses every condition once, in random order. That way, getting better over time does not favour one of them. The order shown is an example."
    >
      <div className="grid gap-8 lg:grid-cols-[1fr_20rem] lg:gap-12">
        <div className="grid grid-cols-6 items-start gap-2 sm:gap-3" role="img" aria-label="Six blocks of four tasks. Each block contains all four conditions.">
          {blocks.map((block, b) => (
            <div key={b} className="space-y-2 rounded-2xl border border-line p-1.5 sm:space-y-3 sm:p-2.5">
              {block.map((c) => (
                <motion.div
                  key={c}
                  layout
                  transition={{ type: 'spring', stiffness: 260, damping: 26, delay: b * 0.04 }}
                  className="grid aspect-[4/3] place-items-center rounded-lg text-[0.94rem] font-medium text-ink"
                  style={{ background: `color-mix(in srgb, ${conditions[c].color} 52%, var(--color-panel))`, opacity: focus === null || focus === c ? 1 : 0.18 }}
                >
                  {conditions[c].id}
                </motion.div>
              ))}
            </div>
          ))}
        </div>
        <ul className="space-y-1">
          {conditions.map((c, i) => (
            <li key={c.id}>
              <button
                type="button" aria-pressed={focus === i} onClick={() => setFocus(focus === i ? null : i)}
                onPointerEnter={(e) => e.pointerType === 'mouse' && setFocus(i)} onPointerLeave={(e) => e.pointerType === 'mouse' && setFocus(null)}
                className="w-full rounded-xl px-3 py-2 text-left transition-colors hover:bg-raised"
              >
                <span className="flex items-center gap-2.5 font-semibold text-ink">
                  <span aria-hidden="true" className="size-2.5 rounded-[3px]" style={{ background: c.color }} />
                  {c.id} {c.name}
                </span>
                <span className="block text-[0.94rem]">{c.text}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </Panel>
  )
}
