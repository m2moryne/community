/** "5 minutes ago", "3 days ago", or a date for anything older than a month. */
export function ago(seconds: number) {
  const diff = Math.max(0, Math.floor(Date.now() / 1000) - seconds)
  const units: Array<[number, string]> = [
    [60, 'second'],
    [3600, 'minute'],
    [86400, 'hour'],
    [86400 * 30, 'day'],
  ]
  if (diff < 45) return 'just now'
  let divisor = 1
  for (const [limit, name] of units) {
    if (diff < limit) {
      const value = Math.floor(diff / divisor)
      return `${value} ${name}${value === 1 ? '' : 's'} ago`
    }
    divisor = limit
  }
  return new Date(seconds * 1000).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
}

/** The short form for a busy table: "5m", "2h", "3d", "4mo". */
export function agoShort(seconds: number) {
  const diff = Math.max(0, Math.floor(Date.now() / 1000) - seconds)
  if (diff < 60) return 'now'
  if (diff < 3600) return `${Math.floor(diff / 60)}m`
  if (diff < 86400) return `${Math.floor(diff / 3600)}h`
  if (diff < 86400 * 30) return `${Math.floor(diff / 86400)}d`
  if (diff < 86400 * 365) return `${Math.floor(diff / (86400 * 30))}mo`
  return `${Math.floor(diff / (86400 * 365))}y`
}
