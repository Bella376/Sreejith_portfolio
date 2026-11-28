export function availability(isoDate, t, locale = 'en') {
  if (!isoDate) return null
  const from = new Date(isoDate + 'T00:00:00')
  const days = Math.ceil((from - new Date()) / 86400000)
  const date = from.toLocaleDateString(locale, { day: 'numeric', month: 'long' })
  if (days <= 0) return { now: true, label: t('availability.now') }
  if (days === 1) return { now: false, label: t('availability.tomorrow') }
  if (days > 14) return { now: false, label: t('availability.from', { date }) }
  return { now: false, label: t('availability.days', { n: days }) }
}
