import { useState } from 'react'
import { DiagramViewer, type DiagramId } from './Diagram'
import { Panel, Segmented } from './parts'

function Explorer({ title, options, note }: { title: string; options: readonly (readonly [DiagramId, string])[]; note: string }) {
  const [id, setId] = useState<DiagramId>(options[0][0])
  return (
    <Panel title={title} action={<Segmented label="View" value={id} onChange={setId} options={options} />} note={note}>
      <DiagramViewer id={id} />
    </Panel>
  )
}

export const Techtonic = () => (
  <Explorer
    title="Explore the model"
    note="Five of the ten views, drawn from the original ArchiMate file."
    options={[['applications', 'Applications'], ['goals', 'Goals'], ['capabilities', 'Capabilities'], ['process', 'Process'], ['data', 'Data']]}
  />
)

export const SupplyChain = () => (
  <Explorer
    title="Follow a process"
    note="Drawn from the original BPMN files. Dashed lines are messages between teams."
    options={[['export', 'Export documents'], ['transport', 'Moving stock'], ['counting', 'Counting stock']]}
  />
)
