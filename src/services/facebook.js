// Facebook Graph API — Events via Places Search
// Docs: https://developers.facebook.com/docs/graph-api/reference/event
//
// Facebook app tokens (app_id|app_secret) must NOT be exposed in the browser.
// This service calls a Supabase Edge Function which holds the credentials.
// The edge function searches for places near the location and returns their events.
//
// Required Supabase secrets (set in dashboard → Edge Functions → Secrets):
//   FACEBOOK_APP_ID
//   FACEBOOK_APP_SECRET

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

export function normalizeFBEvent(event, userLat, userLng, { haversineDistance }) {
  const loc = event.place?.location
  if (!loc?.latitude || !loc?.longitude) return null

  const venueLat = parseFloat(loc.latitude)
  const venueLng = parseFloat(loc.longitude)
  if (isNaN(venueLat) || isNaN(venueLng)) return null

  const isoDate = event.start_time ? new Date(event.start_time).toISOString() : null
  if (!isoDate) return null
  if (new Date(isoDate) < new Date()) return null

  return {
    id: `fb-${event.id}`,
    source: 'facebook',
    // Facebook event names are often "Artist @ Venue" — use the full name as artistName
    artistName: event.name || 'Unknown Event',
    artistImage: event.cover?.source || null,
    spotifyArtistId: null,
    venueName: event.place?.name || '',
    venueAddress: [loc.street, loc.city].filter(Boolean).join(', '),
    venueLat,
    venueLng,
    venueCity: loc.city || '',
    venueState: loc.state || '',
    date: isoDate,
    ticketUrl: event.ticket_uri || null,
    priceMin: null,
    priceMax: null,
    currency: 'USD',
    distance: haversineDistance(userLat, userLng, venueLat, venueLng),
  }
}

export async function fetchFacebookEvents(lat, lng, radiusMiles = 25) {
  const client = getSupabase()
  if (!client) throw new Error('Supabase not configured — Facebook events unavailable')

  const { data, error } = await client.functions.invoke('facebook-events', {
    body: { lat, lng, radiusMiles },
  })
  if (error) throw new Error(`Facebook events error: ${error.message}`)
  return data?.events || []
}
