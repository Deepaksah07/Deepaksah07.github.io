import { useSyncExternalStore } from 'react'
import { tradingDay } from '../lib/prices'
import { hoverStore } from '../lib/stage'

/** Shows the date and price of the bar under the pointer in the 3D scene. */
export function BarTooltip() {
  const hover = useSyncExternalStore(hoverStore.subscribe, hoverStore.get, () => null)
  if (!hover) return null
  const day = tradingDay(hover.index)
  const right = hover.x > 0.6
  return (
    <div
      aria-hidden="true"
      className="glass pointer-events-none fixed top-0 left-0 z-30 rounded-xl px-4 py-2.5 text-sm"
      style={{
        transform: `translate(${(hover.x + 1) * 50}vw, ${(hover.y + 1) * 50}vh) translate(${right ? 'calc(-100% - 18px)' : '18px'}, -50%)`,
      }}
    >
      <div className="text-lg font-semibold text-ink">{day.close}</div>
      <div className="whitespace-nowrap text-body">
        {day.date}, {day.change >= 0 ? 'up' : 'down'} {Math.abs(day.change).toFixed(1)}%
      </div>
    </div>
  )
}
