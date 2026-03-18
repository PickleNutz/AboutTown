import { useState } from 'react'
import { Music, X } from 'lucide-react'

export default function SpotifyPreview({ artistId, artistName }) {
  const [open, setOpen] = useState(false)

  if (!artistId) return null

  return (
    <div className="w-full">
      {!open ? (
        <button
          onClick={() => setOpen(true)}
          className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#1DB954]/10 hover:bg-[#1DB954]/20 border border-[#1DB954]/30 text-[#1DB954] text-xs font-medium transition-colors duration-150"
          aria-label={`Preview ${artistName} on Spotify`}
        >
          <Music className="w-3.5 h-3.5" />
          <span>Preview</span>
        </button>
      ) : (
        <div
          className="spotify-embed w-full overflow-hidden"
          style={{
            height: open ? '152px' : '0px',
            transition: 'height 300ms ease',
          }}
        >
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-xs text-[#94a3b8]">Spotify Preview</span>
            <button
              onClick={() => setOpen(false)}
              className="p-1 rounded-full hover:bg-white/10 text-[#94a3b8] hover:text-white transition-colors"
              aria-label="Close Spotify preview"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          <iframe
            src={`https://open.spotify.com/embed/artist/${artistId}?utm_source=generator&theme=0`}
            width="100%"
            height="152"
            frameBorder="0"
            allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
            loading="lazy"
            title={`${artistName} on Spotify`}
          />
        </div>
      )}
    </div>
  )
}
