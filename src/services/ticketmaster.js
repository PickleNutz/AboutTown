// Ticketmaster Discovery API v2 — proxied via Supabase Edge Function
// The API key is stored as a Supabase secret (TICKETMASTER_API_KEY) and
// never exposed to the browser.

import { createClient } from '@supabase/supabase-js'

let _supabase = null
function getSupabase() {
  const url = import.meta.env.VITE_SUPABASE_URL
  const key = import.meta.env.VITE_SUPABASE_ANON_KEY
  if (!_supabase && url && key) {
    _supabase = createClient(url, key)
  }
  return _supabase
}

// Extract Spotify artist ID from a spotify URL
function extractSpotifyId(url) {
  if (!url) return null
  try {
    const parts = new URL(url).pathname.split('/')
    return parts[parts.length - 1] || null
  } catch {
    return null
  }
}

// Get best image (prefer 640px wide)
function getBestImage(images = []) {
  if (!images.length) return null
  const sorted = [...images].sort(
    (a, b) => Math.abs(a.width - 640) - Math.abs(b.width - 640),
  )
  return sorted[0].url
}

// Normalize TM event to common format, injecting distance
export function normalizeTMEvent(event, userLat, userLng, { haversineDistance }) {
  const venue = event._embedded?.venues?.[0]
  const attraction = event._embedded?.attractions?.[0]
  if (!venue || !attraction) return null

  const venueLat = parseFloat(venue.location?.latitude)
  const venueLng = parseFloat(venue.location?.longitude)
  if (isNaN(venueLat) || isNaN(venueLng)) return null

  const spotifyUrl = attraction.externalLinks?.spotify?.[0]?.url
  const priceRange = event.priceRanges?.[0]

  const dateStr = event.dates?.start?.localDate
  const timeStr = event.dates?.start?.localTime
  const isoDate = dateStr
    ? timeStr
      ? `${dateStr}T${timeStr}`
      : `${dateStr}T20:00:00`
    : null
  if (!isoDate) return null

  return {
    id: `tm-${event.id}`,
    source: 'ticketmaster',
    artistName: attraction.name,
    artistImage: getBestImage(attraction.images),
    spotifyArtistId: extractSpotifyId(spotifyUrl),
    venueName: venue.name,
    venueAddress: [venue.address?.line1, venue.city?.name]
      .filter(Boolean)
      .join(', '),
    venueLat,
    venueLng,
    venueCity: venue.city?.name || '',
    venueState: venue.state?.stateCode || '',
    date: isoDate,
    ticketUrl: event.url || null,
    priceMin: priceRange?.min ?? null,
    priceMax: priceRange?.max ?? null,
    currency: priceRange?.currency || 'USD',
    distance: haversineDistance(userLat, userLng, venueLat, venueLng),
  }
}

export async function fetchTicketmasterEvents(lat, lng, radiusMiles = 25) {
  const client = getSupabase()
  if (!client) throw new Error('Supabase not configured — Ticketmaster events unavailable')

  const { data, error } = await client.functions.invoke('ticketmaster-events', {
    body: { lat, lng, radiusMiles },
  })
  if (error) throw new Error(`Ticketmaster events error: ${error.message}`)
  return data?.events || []
}
