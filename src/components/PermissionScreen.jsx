import { useState } from 'react'
import { Music2, MapPin } from 'lucide-react'

async function geocodeCityZip(input) {
  const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
  const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY
  if (!supabaseUrl || !supabaseKey) throw new Error('Supabase not configured')
  const params = new URLSearchParams({ q: input })
  const res = await fetch(`${supabaseUrl}/functions/v1/geocode?${params}`, {
    headers: { Authorization: `Bearer ${supabaseKey}`, apikey: supabaseKey },
  })
  if (res.status === 404) return null
  if (!res.ok) throw new Error(`Geocode error: ${res.status}`)
  return res.json() // { lat, lng }
}

export default function PermissionScreen({ onAllow, error, loading, onManualLocation }) {
  const [cityInput, setCityInput] = useState('')
  const [geocoding, setGeocoding] = useState(false)
  const [geocodeError, setGeocodeError] = useState(null)

  async function handleManualSubmit(e) {
    e.preventDefault()
    if (!cityInput.trim()) return
    setGeocoding(true)
    setGeocodeError(null)
    try {
      const loc = await geocodeCityZip(cityInput.trim())
      setGeocoding(false)
      if (!loc) {
        setGeocodeError('Location not found. Try a different city or zip code.')
        return
      }
      onManualLocation(loc)
    } catch {
      setGeocoding(false)
      setGeocodeError('Could not reach geocoding service. Please try again.')
    }
  }

  return (
    <div className="min-h-screen bg-[#0a0a0f] flex flex-col items-center justify-center px-6">
      <div className="w-full max-w-[480px] flex flex-col items-center gap-8 text-center">
        {/* App title */}
        <div className="flex flex-col items-center gap-3">
          <div className="p-3 rounded-2xl bg-accent/20 ring-1 ring-accent/30">
            <Music2 className="w-8 h-8 text-accent" aria-hidden="true" />
          </div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-accent to-accent2 bg-clip-text text-transparent">
            AboutTown
          </h1>
        </div>

        {/* Tagline */}
        <div className="flex flex-col gap-2">
          <p className="text-lg font-medium text-[#f1f5f9]">
            Discover live music happening near you tonight.
          </p>
          <p className="text-sm text-[#94a3b8]">
            We use your location to find the best shows, venues, and artists in
            your neighborhood.
          </p>
        </div>

        {/* Allow Location button */}
        <div className="w-full flex flex-col gap-3">
          <button
            onClick={onAllow}
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 py-3.5 px-6 rounded-2xl bg-accent hover:bg-accent/90 active:scale-95 transition-all duration-150 text-white font-semibold text-base disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {loading ? (
              <>
                <div className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                <span>Getting location…</span>
              </>
            ) : (
              <>
                <MapPin className="w-4 h-4" aria-hidden="true" />
                <span>Allow Location</span>
              </>
            )}
          </button>

          {/* Error message */}
          {error && (
            <div className="w-full p-3 rounded-xl bg-red-900/20 border border-red-500/20 text-red-400 text-sm text-left">
              {error}
            </div>
          )}

          {/* Manual city/zip fallback — shown after location is denied */}
          {error && (
            <>
              <div className="flex items-center gap-3 text-[#94a3b8] text-xs">
                <span className="flex-1 h-px bg-white/10" />
                <span>or enter your location</span>
                <span className="flex-1 h-px bg-white/10" />
              </div>
              <form onSubmit={handleManualSubmit} className="w-full flex flex-col gap-2">
                <input
                  type="text"
                  value={cityInput}
                  onChange={(e) => setCityInput(e.target.value)}
                  placeholder="City name or zip code"
                  className="w-full py-3 px-4 rounded-2xl bg-white/5 border border-white/10 text-[#f1f5f9] placeholder-[#94a3b8] text-base focus:outline-none focus:border-accent/50"
                />
                <button
                  type="submit"
                  disabled={geocoding || !cityInput.trim()}
                  className="w-full py-3 px-6 rounded-2xl bg-white/10 hover:bg-white/15 active:scale-95 transition-all duration-150 text-white font-semibold text-base disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {geocoding ? 'Finding location…' : 'Search'}
                </button>
                {geocodeError && (
                  <p className="text-red-400 text-sm text-left">{geocodeError}</p>
                )}
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
