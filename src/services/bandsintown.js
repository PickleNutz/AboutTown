// Bandsintown API v0.1.0
const BASE = 'https://rest.bandsintown.com/v0.1.0'
const APP_ID = import.meta.env.VITE_BANDSINTOWN_APP_ID

export function normalizeBATevent(event, userLat, userLng, { haversineDistance }) {
  const venue = event.venue
  if (!venue) return null

  const venueLat = parseFloat(venue.latitude)
  const venueLng = parseFloat(venue.longitude)
  if (isNaN(venueLat) || isNaN(venueLng)) return null

  const isoDate = event.datetime || null
  if (!isoDate) return null

  const ticketOffer = event.offers?.find(
    (o) => o.type === 'Tickets' || o.type === 'tickets',
  )

  return {
    id: `bat-${event.id}`,
    source: 'bandsintown',
    artistName: event.artist?.name || event.title || 'Unknown Artist',
    artistImage: event.artist?.image_url || null,
    spotifyArtistId: null, // BAT doesn't provide Spotify IDs directly
    venueName: venue.name,
    venueAddress: [venue.street_address, venue.city].filter(Boolean).join(', '),
    venueLat,
    venueLng,
    venueCity: venue.city || '',
    venueState: venue.region || '',
    date: isoDate,
    ticketUrl: ticketOffer?.url || null,
    priceMin: null,
    priceMax: null,
    currency: 'USD',
    distance: haversineDistance(userLat, userLng, venueLat, venueLng),
  }
}

export async function fetchBandsintownEvents(lat, lng, radiusMiles = 25) {
  if (!APP_ID) throw new Error('VITE_BANDSINTOWN_APP_ID not set')
  const params = new URLSearchParams({
    app_id: APP_ID,
    location: `${lat},${lng}`,
    radius: radiusMiles,
    per_page: 100,
    date: 'upcoming',
  })
  const res = await fetch(`${BASE}/events/search?${params}`)
  if (!res.ok) throw new Error(`Bandsintown error: ${res.status}`)
  return res.json()
}
