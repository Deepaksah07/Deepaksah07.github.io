import { useState } from 'react'
import results from '../data/sp500-results.json'
import { BarList } from './Bars'
import { Key, Numbers, Panel, Segmented } from './parts'
import { fullDate, number } from './scales'
import { TimeChart } from './TimeChart'

const models = [['baseline', 'Repeat yesterday'], ['arima', 'ARIMA'], ['lightgbm', 'LightGBM']] as const
type Model = (typeof models)[number][0]
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri']

/** Shows what went wrong in the first version: the average already contained the answer. */
function Leak() {
  const [fixed, setFixed] = useState<'before' | 'after'>('before')
  const last = fixed === 'before' ? 6 : 5
  return (
    <Panel
      title="Why the first version looked too good"
      action={<Segmented label="Version" value={fixed} onChange={setFixed} options={[['before', 'With the leak'], ['after', 'After the fix']]} />}
    >
      <div className="grid grid-cols-7 gap-1.5 sm:gap-2.5" aria-hidden="true">
        {Array.from({ length: 7 }, (_, i) => {
          const inside = i > last - 5 && i <= last
          const target = i === 6
          return (
            <div
              key={i}
              className="grid aspect-square place-items-center rounded-xl border text-center text-[0.8rem] transition-all duration-500 ease-swift sm:text-[0.94rem]"
              style={{
                borderColor: target ? 'var(--color-c2)' : 'var(--color-line)',
                background: inside ? `color-mix(in srgb, var(--color-${target ? 'c2' : 'c1'}) 34%, var(--color-panel))` : 'var(--color-panel)',
                transform: inside ? 'translateY(-6px)' : 'none',
              }}
            >
              <span className={`${inside || target ? 'text-ink' : ''} ${target ? 'leading-tight max-sm:text-[0.66rem]' : ''}`}>{target ? 'Day to predict' : DAYS[i % 5]}</span>
            </div>
          )
        })}
      </div>
      <p className="mt-5 max-w-[46rem]" aria-live="polite">
        {fixed === 'before'
          ? 'The five-day average (raised) included the very price the model had to predict. It was reading the answer.'
          : 'The average now stops the day before. The model only sees what you would know at that moment.'}
      </p>
    </Panel>
  )
}

export default function SP500() {
  const [model, setModel] = useState<Model>('arima')
  const name = models.find((m) => m[0] === model)![1]
  return (
    <div className="space-y-5">
      <Panel title="60 trading days, one day ahead" action={<Segmented label="Method" value={model} onChange={setModel} options={models} />}>
        <Key items={[{ name: 'Closing price', color: 'var(--color-c1)', line: true }, { name: `${name}, predicted the day before`, color: 'var(--color-c2)', line: true }]} />
        <div className="mt-3">
          <TimeChart
            key={model}
            label={`S&P 500 closing prices and predictions by ${name}`}
            dates={results.dates}
            formatDate={fullDate}
            series={[
              { name: 'closing price', color: 'var(--color-c1)', values: results.actual },
              { name: 'predicted', color: 'var(--color-c2)', values: results.forecasts[model] },
            ]}
          />
        </div>
        <h4 className="mt-7 mb-4 font-semibold">Average miss</h4>
        <BarList max={1.2} digits={2} rows={models.map(([k, n]) => ({ name: n, value: results.scores[k].mape, tone: k === model ? 'highlight' : 'main' }))} />
        <Numbers head={['Method', 'Average miss', 'Typical miss in index points (RMSE)']} rows={models.map(([k, n]) => [n, `${number(results.scores[k].mape, 2)}%`, number(results.scores[k].rmse, 1)])} />
      </Panel>
      <Leak />
    </div>
  )
}
