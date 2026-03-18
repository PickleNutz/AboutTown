import { useState, useCallback } from 'react'

export function useGeolocation() {
  const [location, setLocation] = useState(null)
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)

  const request = useCallback(() => {
    if (!navigator.geolocation) {
      setError('Geolocation is not supported by your browser.')
      return
    }
    setLoading(true)
    setError(null)
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude })
        setLoading(false)
      },
      (err) => {
        setError(
          err.code === 1
            ? 'Location access denied. Please allow location access and try again.'
            : 'Unable to determine your location. Please try again.',
        )
        setLoading(false)
      },
      { timeout: 10000, maximumAge: 300000 },
    )
  }, [])

  return { location, error, loading, request, setLocation }
}
