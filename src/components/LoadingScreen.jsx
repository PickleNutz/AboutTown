import { Music2 } from 'lucide-react'

export default function LoadingScreen({ message }) {
  return (
    <div className="min-h-screen bg-[#0a0a0f] flex flex-col items-center justify-center px-4">
      <div className="flex flex-col items-center gap-6">
        {/* App title */}
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-accent/20">
            <Music2 className="w-6 h-6 text-accent" />
          </div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-accent to-accent2 bg-clip-text text-transparent">
            AboutTown
          </h1>
        </div>

        {/* Spinner */}
        <div className="relative">
          <div className="w-12 h-12 rounded-full border-4 border-white/10 border-t-accent animate-spin" />
        </div>

        {/* Status message */}
        {message && (
          <p className="text-[#94a3b8] text-sm text-center max-w-xs">{message}</p>
        )}
      </div>
    </div>
  )
}
