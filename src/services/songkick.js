// Songkick API v3
// Docs: https://www.songkick.com/developer
// Excellent coverage of small/local venues — a core data source for AboutTown.
// NOTE: Songkick may have CORS restrictions for direct browser calls.
// If requests fail in-browser, route through a Supabase Edge Function.

const BASE = 'https://api.songkick.com/api/3.0'
const KEY = import.meta.env.VITE_SONGKICK_API_KEY

export function normalizeSKEvent(event, userLat, userLng, { haversineDistance }) {
  if (event.status === 'cancelled') return null

  // Headliner is billingIndex 1; fall back to first performance
  const performance =
    event.performance?.find((p) => p.billingIndex === 1) || event.performance?.[0]
  if (!performance) return null

  const venue = event.venue
  // Venue coords may be null for festival-style entries; fall back to location coords
  const venueLat = parseFloat(venue?.lat ?? event.location?.lat)
  const venueLng = parseFloat(venue?.lng ?? event.location?.lng)
  if (isNaN(venueLat) || isNaN(venueLng)) return null

  const isoDate =
    event.start?.datetime ||
    (event.start?.date
      ? `${event.start.date}T${event.start.time || '20:00:00'}`
      : null)
  if (!isoDate) return null
  if (new Date(isoDate) < new Date()) return null

  // City/state: venue.city is an object; location.city is "Nashville, TN, US" string
  const cityObj = venue?.city
  const venueCity = cityObj?.displayName || event.location?.city?.split(',')[0]?.trim() || ''
  const venueState = cityObj?.state?.displayName || ''

  return {
    id: `sk-${event.id}`,
    source: 'songkick',
    artistName: performance.artist?.displayName || performance.displayName || 'Unknown Artist',
    artistImage: null, // Songkick API does not return artist images in event listings
    spotifyArtistId: null,
    venueName: venue?.displayName || '',
    venueAddress: [venue?.street, venueCity].filter(Boolean).join(', '),
    venueLat,
    venueLng,
    venueCity,
    venueState,
    date: isoDate,
    ticketUrl: event.uri || null,
    priceMin: null,
    priceMax: null,
    currency: 'USD',
    distance: haversineDistance(userLat, userLng, venueLat, venueLng),
  }
}

export async function fetchSongkickEvents(lat, lng, radiusMiles = 25) {
  if (!KEY) throw new Error('VITE_SONGKICK_API_KEY not set')

  const params = new URLSearchParams({
    apikey: KEY,
    location: `geo:${lat},${lng}`,
    per_page: 50,
    page: 1,
  })

  const res = await fetch(`${BASE}/events.json?${params}`)
  if (!res.ok) throw new Error(`Songkick error: ${res.status}`)
  const data = await res.json()
  return data.resultsPage?.results?.event || []
}
