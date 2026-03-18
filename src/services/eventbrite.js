// Eventbrite API v3
// Docs: https://www.eventbrite.com/platform/api
// NOTE: VITE_EVENTBRITE_TOKEN is fine for development. For production, move
// this call to a Supabase Edge Function so the token stays server-side.

const BASE = 'https://www.eventbriteapi.com/v3'
const TOKEN = import.meta.env.VITE_EVENTBRITE_TOKEN

// Eventbrite music category ID
const MUSIC_CATEGORY_ID = '103'

export function normalizeEBEvent(event, userLat, userLng, { haversineDistance }) {
  const venue = event.venue
  if (!venue?.latitude || !venue?.longitude) return null

  const venueLat = parseFloat(venue.latitude)
  const venueLng = parseFloat(venue.longitude)
  if (isNaN(venueLat) || isNaN(venueLng)) return null

  // Eventbrite returns local time; treat as-is
  const isoDate = event.start?.local ? new Date(event.start.local).toISOString() : null
  if (!isoDate) return null
  if (new Date(isoDate) < new Date()) return null

  const minPrice = event.ticket_availability?.minimum_ticket_price?.major_value ?? null
  const maxPrice = event.ticket_availability?.maximum_ticket_price?.major_value ?? null

  return {
    id: `eb-${event.id}`,
    source: 'eventbrite',
    artistName: event.name?.text || 'Unknown Event',
    artistImage: event.logo?.original?.url || event.logo?.url || null,
    spotifyArtistId: null,
    venueName: venue.name || '',
    venueAddress: [venue.address?.address_1, venue.address?.city].filter(Boolean).join(', '),
    venueLat,
    venueLng,
    venueCity: venue.address?.city || '',
    venueState: venue.address?.region || '',
    date: isoDate,
    ticketUrl: event.url || null,
    priceMin: minPrice !== null ? parseFloat(minPrice) : null,
    priceMax: maxPrice !== null ? parseFloat(maxPrice) : null,
    currency: event.currency || 'USD',
    distance: haversineDistance(userLat, userLng, venueLat, venueLng),
  }
}

export async function fetchEventbriteEvents(lat, lng, radiusMiles = 25) {
  if (!TOKEN) throw new Error('VITE_EVENTBRITE_TOKEN not set')

  const params = new URLSearchParams({
    'location.latitude': lat,
    'location.longitude': lng,
    'location.within': `${radiusMiles}mi`,
    categories: MUSIC_CATEGORY_ID,
    expand: 'venue,ticket_availability',
    sort_by: 'distance',
    'start_date.range_start': new Date().toISOString(),
  })

  const res = await fetch(`${BASE}/events/search/?${params}`, {
    headers: { Authorization: `Bearer ${TOKEN}` },
  })
  if (!res.ok) throw new Error(`Eventbrite error: ${res.status}`)
  const data = await res.json()
  return data.events || []
}
