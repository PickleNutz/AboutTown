import { useState, useEffect } from 'react'
import { fetchTicketmasterEvents, normalizeTMEvent } from '../services/ticketmaster'
import { fetchBandsintownEvents, normalizeBATevent } from '../services/bandsintown'
import { fetchEventbriteEvents, normalizeEBEvent } from '../services/eventbrite'
import { fetchSongkickEvents, normalizeSKEvent } from '../services/songkick'
import { fetchFacebookEvents, normalizeFBEvent } from '../services/facebook'
import { haversineDistance } from '../utils/distance'

const deps = { haversineDistance }

// Lower number = higher priority when deduplicating the same event across sources.
// Ticketmaster wins because it has the most structured data (price, ticket URL).
// Facebook is lowest priority because event names are often generic titles, not artist names.
const SOURCE_PRIORITY = {
  ticketmaster: 0,
  bandsintown: 1,
  songkick: 2,
  eventbrite: 3,
  facebook: 4,
}

function normalizeVenueName(name) {
  return name
    .toLowerCase()
    .replace(/^the\s+/, '')      // strip leading "the "
    .replace(/[^a-z0-9\s]/g, '') // strip punctuation
    .replace(/\s+/g, ' ')        // collapse whitespace
    .trim()
}

function dedupeAndSort(events) {
  const seen = new Map()
  for (const e of events) {
    const day = e.date.split('T')[0]
    const key = `${e.artistName.toLowerCase()}|${normalizeVenueName(e.venueName)}|${day}`
    const existing = seen.get(key)
    if (!existing || SOURCE_PRIORITY[e.source] < SOURCE_PRIORITY[existing.source]) {
      seen.set(key, e)
    }
  }
  return [...seen.values()].sort((a, b) => {
    if (a.distance !== b.distance) return a.distance - b.distance
    return new Date(a.date) - new Date(b.date)
  })
}

// Pairs each API fetch result with its normalizer function
function collectEvents(results, userLat, userLng) {
  const [tmResult, batResult, ebResult, skResult, fbResult] = results
  const sources = [
    [tmResult, normalizeTMEvent],
    [batResult, normalizeBATevent],
    [ebResult, normalizeEBEvent],
    [skResult, normalizeSKEvent],
    [fbResult, normalizeFBEvent],
  ]

  const allRaw = []
  for (const [result, normalize] of sources) {
    if (result.status === 'fulfilled') {
      for (const e of result.value) {
        const normalized = normalize(e, userLat, userLng, deps)
        if (normalized) allRaw.push(normalized)
      }
    }
  }
  return allRaw
}

export function useNearbyEvents(location, radiusMiles = 25) {
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!location) return
    let cancelled = false

    async function load() {
      setLoading(true)
      setError(null)

      const results = await Promise.allSettled([
        fetchTicketmasterEvents(location.lat, location.lng, radiusMiles),
        fetchBandsintownEvents(location.lat, location.lng, radiusMiles),
        fetchEventbriteEvents(location.lat, location.lng, radiusMiles),
        fetchSongkickEvents(location.lat, location.lng, radiusMiles),
        fetchFacebookEvents(location.lat, location.lng, radiusMiles),
      ])

      if (cancelled) return

      const allFailed = results.every((r) => r.status === 'rejected')
      if (allFailed) {
        setError('Could not load events from any source. Check your API keys and try again.')
        setLoading(false)
        return
      }

      const allRaw = collectEvents(results, location.lat, location.lng)
      setEvents(dedupeAndSort(allRaw))
      setLoading(false)
    }

    load()
    return () => {
      cancelled = true
    }
  }, [location, radiusMiles])

  return { events, loading, error }
}
