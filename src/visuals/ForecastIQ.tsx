import { useState } from 'react'
import runs from '../data/forecastiq-runs.json'
import { BarList } from './Bars'
import { Key, Numbers, Panel, Segmented } from './parts'
import { fullDate, monthYear, number } from './scales'
import { TimeChart } from './TimeChart'

type Run = keyof typeof runs
const verdict: Record<Run, string> = {
  air: 'Passenger numbers follow the seasons, so the models learn something the baseline cannot know. The blend beats it clearly.',
  stocks: 'Share prices are close to random from day to day. The blend loses to simply repeating the last price, and ForecastIQ shows a warning.',
}

export default function ForecastIQ() {
  const [key, setKey] = useState<Run>('air')
  const run = runs[key]
  const none = (n: number) => Array<null>(n).fill(null)
  const last = run.history.at(-1)!
  const lead = none(run.history.length - 1)
  const scores = Object.entries(run.errors).filter(([m]) => m !== 'Baseline').sort((a, b) => a[1] - b[1])

  return (
    <Panel
      title="Two real runs of the app"
      action={<Segmented label="Dataset" value={key} onChange={setKey} options={[['air', 'Airline passengers'], ['stocks', 'S&P 500']]} />}
    >
      <Key items={[{ name: 'History', color: 'var(--color-c1)', line: true }, { name: 'Blended forecast', color: 'var(--color-c2)', line: true }, { name: 'Likely range', color: 'rgb(217 130 43 / .35)' }]} />
      <div className="mt-3">
        <TimeChart
          key={key}
          label={`${run.label}: history and a 30-step forecast`}
          dates={[...run.dates, ...run.ahead]}
          formatDate={key === 'air' ? monthYear : fullDate}
          series={[
            { name: 'actual', color: 'var(--color-c1)', values: [...run.history, ...none(run.ahead.length)] },
            { name: 'forecast', color: 'var(--color-c2)', values: [...lead, last, ...run.forecast] },
          ]}
          band={{ upper: [...lead, last, ...run.upper], lower: [...lead, last, ...run.lower], color: 'var(--color-c2)' }}
          shadeFrom={run.history.length - 1}
          shadeLabel="Forecast"
        />
      </div>
      <h4 className="mt-7 mb-4 font-semibold">Average miss on data the models had not seen</h4>
      <BarList
        key={key + 'bars'}
        max={Math.max(...Object.values(run.errors))}
        digits={key === 'air' ? 1 : 2}
        rows={scores.map(([m, v]) => ({ name: m === 'Ensemble' ? 'Blend' : m, value: v, tone: m === 'Ensemble' ? 'highlight' : 'main' }))}
        mark={{ value: run.errors.Baseline, label: `the baseline, repeating the last value, misses by ${number(run.errors.Baseline, key === 'air' ? 1 : 2)}%. Shorter bars are better.` }}
      />
      <p className="mt-5 max-w-[46rem] text-ink">{verdict[key]}</p>
      <Numbers head={['Method', 'Average miss']} rows={[...scores, ['Baseline', run.errors.Baseline] as [string, number]].map(([m, v]) => [m === 'Ensemble' ? 'Blend' : m, `${number(v, 2)}%`])} />
    </Panel>
  )
}
