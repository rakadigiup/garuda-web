export function GarudaLogo({ className }: { className?: string }) {
  return (
    <svg 
      viewBox="0 0 160 40" 
      fill="none" 
      xmlns="http://www.w3.org/2000/svg" 
      className={className}
    >
      {/* Abstract Eagle Head / Wing Silhouette */}
      <path 
        d="M10 12C12 10 16 10 20 12L25 18L10 18" 
        fill="currentColor" 
        className="text-blue-500"
      />
      <path 
        d="M10 20C15 18 20 18 25 20L20 28L10 28" 
        fill="currentColor" 
        className="text-blue-500"
      />
      <rect x="25" y="15" width="2" height="15" fill="white" fillOpacity="0.2" />
      
      {/* Rectangular Banner Text */}
      <text 
        x="35" 
        y="25" 
        fill="white" 
        style={{ 
          fontFamily: 'Inter, sans-serif', 
          fontWeight: 900, 
          fontSize: '16px', 
          letterSpacing: '0.05em' 
        }}
      >
        GARUDA
      </text>
      <text 
        x="110" 
        y="25" 
        fill="#3b82f6" 
        style={{ 
          fontFamily: 'Inter, sans-serif', 
          fontWeight: 400, 
          fontSize: '9px', 
          letterSpacing: '0.2em' 
        }}
      >
        AIP
      </text>
    </svg>
  )
}
