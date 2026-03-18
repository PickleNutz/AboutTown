# Changelog

All notable changes to this project will be documented in this file.

## [0.1.0.0] - 2026-03-18

### Added
- Initial release of AboutTown — live music discovery SPA
- Multi-source event aggregation from Ticketmaster, Bandsintown, Songkick, Eventbrite, and Facebook
- Haversine distance calculation and sorting for events near user location
- Deduplication of events across sources by artist + normalized venue name + date
- Spotify artist preview embeds via Supabase Edge Function proxy
- Google Maps walking/driving direction links on each event card
- Ticket links, price ranges, and "Tonight" badge for same-day events
- Dark theme with purple/pink gradient design system

### Fixed
- Location permission prompt no longer fires automatically on page load (ISSUE-001)
- City/zip manual entry fallback shown when geolocation is denied (ISSUE-002)
- Ticketmaster API key moved to server-side Supabase Edge Function — no longer exposed in browser (ISSUE-003)
- Venue name normalization in deduplication (strips "the ", punctuation, whitespace) prevents duplicate event cards (ISSUE-004)
- Decorative music note SVGs marked `aria-hidden="true"` (ISSUE-005)
- Geocoding routed through `supabase/functions/geocode/` Edge Function — eliminates Nominatim CORS error (ISSUE-006)
- City/zip search button now recovers after geocoding failure with user-facing error message (ISSUE-007)

### Security
- Ticketmaster, Spotify, and Facebook API credentials stored as Supabase secrets — never sent to browser
- Geocoding proxied server-side to avoid exposing third-party API behavior to browser
