"use client"

import React from "react"
import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Cpu, Activity, Clock } from "lucide-react"
import { cn } from "@/lib/utils"

interface WorkflowCardProps {
  title: string
  status: "Running" | "Success" | "Idle" | "Error"
  metrics: {
    label: string
    value: string
    change?: string
  }[]
}

export function WorkflowCard({ title, status, metrics }: WorkflowCardProps) {
  return (
    <Card className="group flex flex-col h-full bg-card border-border/40 hover:bg-[#1a1a20] transition-colors">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <div className="flex items-center gap-2">
          <div className="size-5 rounded flex items-center justify-center bg-blue-500/5 border border-blue-500/10 transition-colors">
            <Cpu className="size-3 text-blue-500/60" />
          </div>
          <CardTitle className="text-[12px] font-bold tracking-tight text-foreground/90">{title}</CardTitle>
        </div>
        <Badge 
          variant={status === "Running" ? "success" : "secondary"} 
          className={cn(
            "h-4 text-[9px] px-1.5",
            status === "Running" ? "border-emerald-500/20" : "bg-muted/50 text-muted-foreground"
          )}
        >
          {status}
        </Badge>
      </CardHeader>

      <CardContent className="flex-1 flex flex-col justify-between space-y-4">
        {/* Placeholder Sparkline */}
        <div className="mt-1 h-8 w-full flex items-end gap-[2px]">
          {[40, 20, 60, 80, 50, 40, 90, 70, 40, 60, 50, 45, 80, 75, 40, 30].map((h, i) => (
            <div 
              key={i} 
              className="flex-1 bg-blue-500/10 group-hover:bg-blue-500/30 transition-colors duration-500" 
              style={{ height: `${h}%` }} 
            />
          ))}
        </div>

        <div className="grid grid-cols-2 gap-y-3 gap-x-2">
          {metrics.map((metric, i) => (
            <div key={i} className="flex flex-col">
              <span className="text-[9px] text-muted-foreground/40 uppercase tracking-widest font-bold">{metric.label}</span>
              <div className="flex items-baseline gap-1.5 mt-0.5">
                <span className="text-xs font-mono font-medium text-foreground/80">{metric.value}</span>
                {metric.change && (
                  <span className="text-[9px] text-emerald-500/70 font-mono">+{metric.change}</span>
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="pt-2 mt-2 border-t border-border/30 flex items-center justify-between">
            <div className="flex items-center gap-1.5 opacity-40">
                <Clock className="size-2.5" />
                <span className="text-[8px] font-mono tracking-tighter uppercase">Last update: 2m ago</span>
            </div>
            <div className="flex items-center gap-1 opacity-40 group-hover:opacity-80 transition-opacity">
                <div className="size-1 rounded-full bg-blue-500/60" />
                <span className="text-[8px] font-mono tracking-tighter uppercase text-blue-500/80">Active node: 7</span>
            </div>
        </div>
      </CardContent>
    </Card>
  )
}
