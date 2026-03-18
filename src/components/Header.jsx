import { Music2 } from 'lucide-react'

export default function Header({ eventCount, city }) {
  return (
    <header className="py-6 mb-2">
      <div className="flex items-center gap-2 mb-1">
        <div className="p-1.5 rounded-lg bg-accent/20">
          <Music2 className="w-5 h-5 text-accent" aria-hidden="true" />
        </div>
        <h1 className="text-2xl font-bold bg-gradient-to-r from-accent to-accent2 bg-clip-text text-transparent">
          AboutTown
        </h1>
      </div>
      <p className="text-sm text-[#94a3b8] ml-0.5">
        {eventCount > 0
          ? `${eventCount} event${eventCount === 1 ? '' : 's'} near ${city}`
          : `Live music near ${city}`}
      </p>
    </header>
  )
}
