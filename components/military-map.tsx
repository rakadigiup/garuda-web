import { Crosshair, MapPin, Target } from "lucide-react"

export function MilitaryMap() {
  return (
    <div className="relative w-full h-[300px] bg-[#0c0c0e] border border-border/40 overflow-hidden group">
      {/* Base Grid Texture */}
      <div className="absolute inset-0 opacity-[0.02] pointer-events-none" 
           style={{ backgroundImage: 'radial-gradient(#ffffff 1px, transparent 1px)', backgroundSize: '24px 24px' }} />
      
      {/* Stylized Map Paths (Abstract continents/regions) */}
      <svg className="absolute inset-0 w-full h-full opacity-10" viewBox="0 0 1000 300">
        <path d="M50 50L150 40L200 80L180 150L100 180L50 50Z" fill="none" stroke="#3b82f6" strokeWidth="0.3" />
        <path d="M400 30L550 50L600 120L580 200L450 180L400 30Z" fill="none" stroke="#3b82f6" strokeWidth="0.3" />
        <path d="M800 100L950 80L980 200L850 250L800 100Z" fill="none" stroke="#3b82f6" strokeWidth="0.3" />
        
        <line x1="200" y1="80" x2="400" y2="30" stroke="#3b82f6" strokeWidth="0.3" strokeDasharray="4 4" className="animate-pulse" />
        <line x1="550" y1="50" x2="800" y2="100" stroke="#3b82f6" strokeWidth="0.3" strokeDasharray="4 4" />
      </svg>

      {/* Target Points (No Labels) */}
      <div className="absolute top-[80px] left-[200px]">
            <Target className="size-3 text-blue-500/40 animate-pulse" />
      </div>

      <div className="absolute top-[30px] left-[400px]">
            <MapPin className="size-2.5 text-emerald-500/30" />
      </div>

      <div className="absolute top-[150px] left-[700px] opacity-20">
            <Crosshair className="size-3 text-rose-500/30" />
      </div>

      {/* Gradient Vignette overlay */}
      <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_center,transparent_0%,rgba(12,12,14,0.8)_100%)]" />
    </div>
  )
}
