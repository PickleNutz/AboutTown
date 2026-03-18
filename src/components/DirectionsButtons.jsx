import { Footprints, Car } from 'lucide-react'

export default function DirectionsButtons({ venueLat, venueLng, venueName }) {
  const walkUrl = `https://www.google.com/maps/dir/?api=1&destination=${venueLat},${venueLng}&travelmode=walking`
  const driveUrl = `https://www.google.com/maps/dir/?api=1&destination=${venueLat},${venueLng}&travelmode=driving`

  return (
    <div className="flex items-center gap-2">
      <a
        href={walkUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-[#94a3b8] hover:text-[#f1f5f9] text-xs font-medium transition-colors duration-150"
        aria-label={`Walking directions to ${venueName}`}
      >
        <Footprints className="w-3.5 h-3.5" />
        <span>Walk</span>
      </a>
      <a
        href={driveUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-[#94a3b8] hover:text-[#f1f5f9] text-xs font-medium transition-colors duration-150"
        aria-label={`Driving directions to ${venueName}`}
      >
        <Car className="w-3.5 h-3.5" />
        <span>Drive</span>
      </a>
    </div>
  )
}
