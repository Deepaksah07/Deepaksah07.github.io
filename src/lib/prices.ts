import raw from '../data/sp500.json'

const start = Date.parse(raw.start + 'T00:00:00Z')

export const closes = raw.close
export const COUNT = closes.length
const low = Math.min(...closes)
const high = Math.max(...closes)

/** Closing prices scaled to 0–1. */
export const levels = closes.map((c) => (c - low) / (high - low))

export function tradingDay(i: number) {
  const date = new Date(start + raw.days[i] * 86_400_000)
  const change = i ? (closes[i] / closes[i - 1] - 1) * 100 : 0
  return {
    date: date.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }),
    close: closes[i].toLocaleString('en-US', { maximumFractionDigits: 0 }),
    change,
  }
}
