import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

let supabase = null
function getSupabase() {
  if (!supabase && supabaseUrl && supabaseAnonKey) {
    supabase = createClient(supabaseUrl, supabaseAnonKey)
  }
  return supabase
}

// Cache lookups to avoid redundant calls
const cache = new Map()

export async function lookupSpotifyArtistId(artistName) {
  if (cache.has(artistName)) return cache.get(artistName)

  const client = getSupabase()
  if (!client) return null

  try {
    const { data, error } = await client.functions.invoke('spotify-search', {
      body: { artistName },
    })
    const id = error ? null : data?.artistId || null
    cache.set(artistName, id)
    return id
  } catch {
    return null
  }
}
