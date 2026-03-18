// Supabase Edge Function: ticketmaster-events
// Proxies the Ticketmaster Discovery API so the API key stays server-side.
//
// Required secrets (Supabase Dashboard → Edge Functions → Secrets):
//   TICKETMASTER_API_KEY

import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' },
  })
}

serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: CORS_HEADERS })
  }

  const key = Deno.env.get('TICKETMASTER_API_KEY')
  if (!key) {
    return json({ events: [], warning: 'Ticketmaster credentials not configured' })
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

  const params = new URLSearchParams({
    apikey: key,
    latlong: `${lat},${lng}`,
    radius: String(radiusMiles),
    unit: 'miles',
    classificationName: 'music',
    sort: 'distance,asc',
    size: '100',
  })

  try {
    const res = await fetch(
      `https://app.ticketmaster.com/discovery/v2/events.json?${params}`,
    )
    if (!res.ok) throw new Error(`Ticketmaster API error: ${res.status}`)
    const data = await res.json()
    return json({ events: data._embedded?.events || [] })
  } catch (err) {
    console.error('ticketmaster-events error:', err)
    return json({ events: [], warning: String(err) })
  }
})
