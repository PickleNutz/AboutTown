/**
 * Calculate the distance between two lat/lng points using the Haversine formula.
 * Returns distance in miles.
 */
export function haversineDistance(lat1, lng1, lat2, lng2) {
  const R = 3958.8 // Earth's radius in miles
  const dLat = toRad(lat2 - lat1)
  const dLng = toRad(lng2 - lng1)
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2)
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  return R * c
}

function toRad(deg) {
  return deg * (Math.PI / 180)
}

/**
 * Format a distance in miles to a human-readable string.
 * Returns "0.3 mi" for < 10 miles, "12 mi" for >= 10 miles.
 */
export function formatDistance(miles) {
  if (miles >= 10) {
    return `${Math.round(miles)} mi`
  }
  return `${miles.toFixed(1)} mi`
}
