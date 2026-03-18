// Supabase Edge Function: geocode
// Server-side proxy for Nominatim geocoding — avoids CORS restrictions in the browser.
// Accepts GET ?q=<city or zip> and returns { lat, lng } or 404 if not found.

import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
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

  const q = new URL(req.url).searchParams.get('q')
  if (!q || !q.trim()) {
    return json({ error: 'Missing required query param: q' }, 400)
  }

  const params = new URLSearchParams({
    q: q.trim(),
    format: 'json',
    limit: '1',
  })

  try {
    const res = await fetch(`https://nominatim.openstreetmap.org/search?${params}`, {
      headers: {
        'Accept-Language': 'en',
        // Nominatim requires a descriptive User-Agent for server-side requests
        'User-Agent': 'AboutTown/1.0 (live-music-discovery-app)',
      },
    })

    if (!res.ok) throw new Error(`Nominatim error: ${res.status}`)

    const data = await res.json()
    if (!data.length) {
      return json({ error: 'Location not found' }, 404)
    }

    return json({ lat: parseFloat(data[0].lat), lng: parseFloat(data[0].lon) })
  } catch (err) {
    console.error('geocode error:', err)
    return json({ error: String(err) }, 502)
  }
})
