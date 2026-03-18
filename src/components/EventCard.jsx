import { useState, useEffect } from 'react'
import { Ticket, MapPin } from 'lucide-react'
import SpotifyPreview from './SpotifyPreview'
import DirectionsButtons from './DirectionsButtons'
import { formatEventDate } from '../utils/formatDate'
import { formatDistance } from '../utils/distance'
import { lookupSpotifyArtistId } from '../services/spotify'

function isTonight(isoString) {
  const eventDate = new Date(isoString)
  const now = new Date()
  return (
    eventDate.getFullYear() === now.getFullYear() &&
    eventDate.getMonth() === now.getMonth() &&
    eventDate.getDate() === now.getDate()
  )
}

export default function EventCard({ event }) {
  const [spotifyId, setSpotifyId] = useState(event.spotifyArtistId)

  // If we don't have a Spotify ID from the API, attempt lookup via Supabase edge function
  useEffect(() => {
    if (spotifyId) return // Already have one
    let cancelled = false

    lookupSpotifyArtistId(event.artistName).then((id) => {
      if (!cancelled && id) setSpotifyId(id)
    })

    return () => {
      cancelled = true
    }
  }, [event.artistName, spotifyId])

  const tonight = isTonight(event.date)
  const dateDisplay = formatEventDate(event.date)
  const distDisplay = formatDistance(event.distance)

  const hasPrice = event.priceMin != null
  let priceDisplay = null
  if (hasPrice) {
    if (event.priceMax != null && event.priceMax !== event.priceMin) {
      priceDisplay = `$${event.priceMin}–$${event.priceMax}`
    } else {
      priceDisplay = `From $${event.priceMin}`
    }
  }

  return (
    <article className="bg-[#13131f] hover:bg-[#1a1a2e] border border-white/5 rounded-2xl overflow-hidden transition-colors duration-200">
      <div className="p-4 flex flex-col gap-3">
        {/* Top row: artist image + name + distance */}
        <div className="flex items-start gap-3">
          {/* Artist image */}
          <div className="flex-shrink-0">
            {event.artistImage ? (
              <img
                src={event.artistImage}
                alt={event.artistName}
                className="w-16 h-16 rounded-lg object-cover bg-white/5"
                loading="lazy"
              />
            ) : (
              <div className="w-16 h-16 rounded-lg bg-white/5 flex items-center justify-center">
                <span className="text-2xl font-bold text-[#94a3b8]">
                  {event.artistName.charAt(0).toUpperCase()}
                </span>
              </div>
            )}
          </div>

          {/* Artist info */}
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <h2 className="text-base font-semibold text-[#f1f5f9] leading-snug truncate">
                {event.artistName}
              </h2>
              {/* Distance badge */}
              <span className="flex-shrink-0 text-xs font-medium px-2 py-0.5 rounded-full bg-accent/20 text-accent border border-accent/30">
                {distDisplay}
              </span>
            </div>

            {/* Venue name + Tonight badge */}
            <div className="flex items-center gap-2 mt-0.5 flex-wrap">
              <p className="text-sm text-[#94a3b8] truncate">{event.venueName}</p>
              {tonight && (
                <span className="flex-shrink-0 text-xs font-semibold px-1.5 py-0.5 rounded bg-[#10b981]/20 text-[#10b981] border border-[#10b981]/30">
                  Tonight
                </span>
              )}
            </div>

            {/* Date/time */}
            <p className="text-xs text-[#94a3b8] mt-0.5">{dateDisplay}</p>
          </div>
        </div>

        {/* Address */}
        {event.venueAddress && (
          <div className="flex items-center gap-1.5 text-xs text-[#94a3b8]">
            <MapPin className="w-3.5 h-3.5 flex-shrink-0" />
            <span className="truncate">{event.venueAddress}</span>
          </div>
        )}

        {/* Price */}
        {priceDisplay && (
          <p className="text-xs font-medium text-[#f1f5f9]">{priceDisplay}</p>
        )}

        {/* Spotify preview */}
        {spotifyId && (
          <SpotifyPreview artistId={spotifyId} artistName={event.artistName} />
        )}

        {/* Action row: directions + tickets */}
        <div className="flex items-center justify-between gap-2 pt-1 border-t border-white/5">
          <DirectionsButtons
            venueLat={event.venueLat}
            venueLng={event.venueLng}
            venueName={event.venueName}
          />

          {event.ticketUrl ? (
            <a
              href={event.ticketUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gradient-to-r from-accent to-accent2 hover:opacity-90 active:scale-95 text-white text-xs font-semibold transition-all duration-150"
              aria-label={`Get tickets for ${event.artistName}`}
            >
              <Ticket className="w-3.5 h-3.5" />
              <span>Get Tickets</span>
            </a>
          ) : (
            <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/5 text-[#94a3b8] text-xs font-medium cursor-not-allowed">
              <Ticket className="w-3.5 h-3.5" />
              <span>No Tickets</span>
            </span>
          )}
        </div>
      </div>
    </article>
  )
}
