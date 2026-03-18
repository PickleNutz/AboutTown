// Supabase Edge Function: facebook-events
// Searches Facebook Places near a location and returns their upcoming events.
// Credentials are stored as Supabase secrets (never exposed to the browser).
//
// Required secrets (Supabase Dashboard → Edge Functions → Secrets):
//   FACEBOOK_APP_ID
//   FACEBOOK_APP_SECRET

import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'

const GRAPH_API = 'https://graph.facebook.com/v19.0'

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' },
  })
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: CORS_HEADERS })
  }

  const APP_ID = Deno.env.get('FACEBOOK_APP_ID')
  const APP_SECRET = Deno.env.get('FACEBOOK_APP_SECRET')

  if (!APP_ID || !APP_SECRET) {
    // Return empty events rather than an error so the app degrades gracefully
    return json({ events: [], warning: 'Facebook credentials not configured' })
  }

  let lat: number, lng: number, radiusMiles: number
  try {
    const body = await req.json()
    lat = Number(body.lat)
    lng = Number(body.lng)
    radiusMiles = Number(body.radiusMiles ?? 25)
  } catch {
    return json({ error: 'Invalid request body' }, 400)
  }

  const accessToken = `${APP_ID}|${APP_SECRET}`
  const distanceMeters = Math.round(radiusMiles * 1609.34)

  // Fetch venues (places) near the location; include their upcoming events inline.
  // The events sub-fields request: name, start_time, place, ticket_uri, cover.
  const fields = [
    'name',
    'id',
    'events.fields(name,start_time,place,ticket_uri,cover,description){name,start_time,place,ticket_uri,cover}',
  ].join(',')

  const params = new URLSearchParams({
    type: 'place',
    center: `${lat},${lng}`,
    distance: String(distanceMeters),
    fields,
    limit: '25',
    access_token: accessToken,
  })

  try {
    const res = await fetch(`${GRAPH_API}/search?${params}`)
    const data = await res.json()

    if (data.error) {
      // Graph API returned an error (e.g. missing event_search permission).
      // Return empty events so the app continues with other sources.
      console.error('Facebook Graph API error:', data.error)
      return json({ events: [], warning: data.error.message })
    }

    // Flatten: each place can have multiple events
    const events: unknown[] = []
    for (const place of data.data ?? []) {
      for (const event of place.events?.data ?? []) {
        // Ensure the place info is present on the event object
        if (!event.place) {
          event.place = { name: place.name, id: place.id }
        }
        events.push(event)
      }
    }

    return json({ events })
  } catch (err) {
    console.error('facebook-events edge function error:', err)
    return json({ events: [], warning: String(err) })
  }
})
