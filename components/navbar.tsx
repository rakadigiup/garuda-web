"use client"

import React from "react"
import { Search } from "lucide-react"

export function Navbar() {
  return (
    <nav className="fixed top-0 left-12 right-0 z-50 border-b border-white/5 bg-[#111114]/80 backdrop-blur-md">
      <div className="flex h-12 items-center justify-between px-6">
        <div className="flex items-center">
          <img src="/garuda.svg" alt="Garuda AIP" className="h-4 w-auto brightness-200" />
        </div>

        <div className="flex items-center px-3 py-1 bg-white/5 border border-white/5 rounded-md gap-2 w-64">
          <Search className="size-3 text-white/20" />
          <span className="text-[9px] text-white/20 font-mono">Search...</span>
        </div>
      </div>
    </nav>
  )
}
