"use client"

import React, { useState } from "react"
import { 
  Send, 
  Sparkles, 
  ChevronRight, 
  Command, 
  Bot, 
  MessageSquare,
  RefreshCcw,
  Maximize2
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export function ChatAnalysis() {
  const [input, setInput] = useState("")
  
  return (
    <div className="flex flex-col h-full bg-[#0d0d0f]">
      {/* Header */}
      <div className="flex items-center justify-between px-4 h-12 border-b border-white/5">
        <div className="flex items-center gap-2">
          <Bot className="size-3.5 text-blue-500" />
          <span className="text-[10px] font-black tracking-[0.2em] text-white/80">AIP ANALYSIS</span>
        </div>
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" className="size-7 text-white/20 hover:text-white">
            <RefreshCcw className="size-3" />
          </Button>
          <Button variant="ghost" size="icon" className="size-7 text-white/20 hover:text-white">
            <Maximize2 className="size-3" />
          </Button>
        </div>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-6 custom-scrollbar">
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-2 text-[9px] text-white/20 font-mono tracking-widest">
            <Command className="size-2.5" /> SYSTEM INITIALIZED
          </div>
          <div className="p-3 bg-white/[0.02] border border-white/5 rounded-md text-[11px] leading-relaxed text-white/70">
            Welcome to <span className="text-blue-500 font-bold">Garuda AIP</span>.
          </div>
        </div>
      </div>

      {/* Input Area */}
      <div className="p-4 border-t border-white/5 bg-[#0d0d0f]">
        <div className="relative flex flex-col gap-2">
          <div className="relative flex items-center">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Enter command..."
              className="w-full bg-white/[0.02] border border-white/5 rounded-md p-3 pr-12 text-[11px] focus:outline-none focus:border-blue-500/30 min-h-[44px] max-h-[120px] resize-none transition-all placeholder:text-white/10 text-white/90 font-medium custom-scrollbar"
            />
            <Button 
                size="icon"
                className="absolute right-1.5 bottom-1.5 size-7 bg-blue-600 hover:bg-blue-500 text-white border-none rounded-md transition-all shadow-none"
            >
                <Send className="size-3.5" />
            </Button>
          </div>
          <div className="flex items-center justify-between px-1">
            <div className="flex gap-4">
                <button className="text-[8px] text-white/20 hover:text-white font-black tracking-widest transition-colors uppercase">
                    Attach
                </button>
                <button className="text-[8px] text-white/20 hover:text-white font-black tracking-widest transition-colors uppercase">
                    Strategy
                </button>
            </div>
            <span className="text-[8px] text-white/10 font-mono">CMD + ENTER</span>
          </div>
        </div>
      </div>
    </div>
  )
}
