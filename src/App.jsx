import { useGeolocation } from './hooks/useGeolocation'
import { useNearbyEvents } from './hooks/useNearbyEvents'
import Header from './components/Header'
import EventCard from './components/EventCard'
import LoadingScreen from './components/LoadingScreen'
import PermissionScreen from './components/PermissionScreen'

export default function App() {
  const { location, error: geoError, loading: geoLoading, request, setLocation } = useGeolocation()
  const { events, loading: eventsLoading, error: eventsError } = useNearbyEvents(location)

  if (geoLoading) return <LoadingScreen message="Getting your location…" />
  if (!location) return <PermissionScreen onAllow={request} error={geoError} loading={geoLoading} onManualLocation={setLocation} />
  if (eventsLoading) return <LoadingScreen message="Finding events near you…" />

  const city = events[0]
    ? `${events[0].venueCity}, ${events[0].venueState}`
    : 'your area'

  return (
    <div className="min-h-screen bg-[#0a0a0f]">
      <div className="max-w-[480px] mx-auto px-4 pb-8">
        <Header eventCount={events.length} city={city} />

        {eventsError && (
          <div className="mb-4 p-3 rounded-lg bg-red-900/20 border border-red-500/20 text-red-400 text-sm">
            {eventsError}
          </div>
        )}

        {events.length === 0 && !eventsLoading && !eventsError && (
          <div className="text-center py-16 text-[#94a3b8]">
            <p className="text-lg font-medium">No events found nearby.</p>
            <p className="text-sm mt-1">Try expanding your search radius.</p>
          </div>
        )}

        <div className="space-y-4">
          {events.map((event) => (
            <EventCard key={event.id} event={event} />
          ))}
        </div>
      </div>
    </div>
  )
}
