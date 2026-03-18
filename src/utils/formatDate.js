/**
 * Format an ISO datetime string for display on an event card.
 * - "Tonight · 9:00 PM" if the event is today
 * - "Tomorrow · 9:00 PM" if the event is tomorrow
 * - "Mar 25 · 9:00 PM" otherwise
 */
export function formatEventDate(isoString) {
  const eventDate = new Date(isoString)
  const now = new Date()

  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const tomorrowStart = new Date(todayStart)
  tomorrowStart.setDate(todayStart.getDate() + 1)
  const dayAfterTomorrowStart = new Date(todayStart)
  dayAfterTomorrowStart.setDate(todayStart.getDate() + 2)

  // Normalise the event date to midnight local time for day comparison
  const eventDayStart = new Date(
    eventDate.getFullYear(),
    eventDate.getMonth(),
    eventDate.getDate(),
  )

  const timeStr = eventDate.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  })

  if (eventDayStart.getTime() === todayStart.getTime()) {
    return `Tonight · ${timeStr}`
  }
  if (eventDayStart.getTime() === tomorrowStart.getTime()) {
    return `Tomorrow · ${timeStr}`
  }

  const dateStr = eventDate.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  })
  return `${dateStr} · ${timeStr}`
}
