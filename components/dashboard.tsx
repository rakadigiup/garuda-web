"use client"

import React, { useEffect, useState, useCallback, useRef } from "react"
import { Navbar } from "./navbar"
import { ChatAnalysis } from "@/components/chat-analysis"
import { 
  Database, Settings, Activity, Layers, 
  Terminal, ShieldCheck, Zap, Box, BarChart3, Target,
  AlertTriangle, Info, Radio, X
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Map, useMap, MapMarker, MarkerContent, MapControls } from "@/components/ui/map"
import tacticalData from "@/data/tactical-data.json"
import { cn } from "@/lib/utils"

// ─── Types ────────────────────────────────────────────────────────────────────
type Severity = "high" | "medium" | "low"

interface Detection {
  id: string
  label: string
  type: string
  severity: Severity
  timestamp: string
  description: string
}

interface Intelligence {
  id: string
  title: string
  category: string
  severity: Severity
  timestamp: string
  summary: string
}

interface TacticalNode {
  id: string
  name: string
  type: string
  location: string
  coordinates: [number, number]
  status: "ACTIVE" | "STANDBY"
  radiusM: number
  color: string
  detections: Detection[]
  intelligence: Intelligence[]
}

// ─── Helpers ──────────────────────────────────────────────────────────────────
function makeCirclePolygon(lng: number, lat: number, radiusM: number, steps = 64): GeoJSON.Feature<GeoJSON.Polygon> {
  const coords: [number, number][] = []
  const dLng = radiusM / (111320 * Math.cos((lat * Math.PI) / 180))
  const dLat = radiusM / 110540
  for (let i = 0; i <= steps; i++) {
    const a = (i / steps) * 2 * Math.PI
    coords.push([lng + dLng * Math.cos(a), lat + dLat * Math.sin(a)])
  }
  return { type: "Feature", geometry: { type: "Polygon", coordinates: [coords] }, properties: {} }
}

function timeAgo(iso: string) {
  const diff = Date.now() - new Date(iso).getTime()
  const m = Math.floor(diff / 60000)
  if (m < 60) return `${m}m lalu`
  const h = Math.floor(m / 60)
  if (h < 24) return `${h}j lalu`
  return `${Math.floor(h / 24)}h lalu`
}

const severityConfig: Record<Severity, { label: string; color: string; dot: string }> = {
  high:   { label: "Kritis",  color: "text-red-400",    dot: "bg-red-500"   },
  medium: { label: "Sedang",  color: "text-yellow-400", dot: "bg-yellow-500" },
  low:    { label: "Rendah",  color: "text-green-400",  dot: "bg-green-500"  },
}

const categoryIcon: Record<string, React.ReactNode> = {
  crowd_anomaly:    <Radio className="size-3" />,
  vehicle_anomaly:  <AlertTriangle className="size-3" />,
  signal_anomaly:   <Radio className="size-3" />,
  traffic_anomaly:  <Info className="size-3" />,
  security_report:  <ShieldCheck className="size-3" />,
  air_anomaly:      <AlertTriangle className="size-3" />,
  system_alert:     <AlertTriangle className="size-3" />,
  public_event:     <Info className="size-3" />,
  vip_movement:     <Target className="size-3" />,
  infrastructure:   <Database className="size-3" />,
}

// ─── GL Layers ────────────────────────────────────────────────────────────────
function TacticalRangeLayers({
  onNodeHover,
  onNodeClick,
}: {
  onNodeHover: (id: string | null) => void
  onNodeClick: (id: string) => void
}) {
  const { map, isLoaded } = useMap()

  useEffect(() => {
    if (!map || !isLoaded) return

    const addLayers = () => {
      (tacticalData.nodes as TacticalNode[]).forEach((node) => {
        const srcId  = `range-src-${node.id}`
        const fillId = `range-fill-${node.id}`
        const lineId = `range-line-${node.id}`

        try {
          if (map.getLayer(lineId)) map.removeLayer(lineId)
          if (map.getLayer(fillId)) map.removeLayer(fillId)
          if (map.getSource(srcId)) map.removeSource(srcId)

          map.addSource(srcId, {
            type: "geojson",
            data: makeCirclePolygon(node.coordinates[0], node.coordinates[1], node.radiusM)
          })

          map.addLayer({
            id: fillId, type: "fill", source: srcId,
            paint: { "fill-color": node.color, "fill-opacity": 0.10 }
          })
          map.addLayer({
            id: lineId, type: "line", source: srcId,
            paint: { "line-color": node.color, "line-width": 2, "line-opacity": 0.85 }
          })

          // Hover: change cursor only (no sidebar)
          map.on("mouseenter", fillId, () => {
            map.getCanvas().style.cursor = "pointer"
            onNodeHover(node.id)
          })
          map.on("mouseleave", fillId, () => {
            map.getCanvas().style.cursor = ""
            onNodeHover(null)
          })
          // Click: open sidebar
          map.on("click", fillId, () => {
            onNodeClick(node.id)
          })
        } catch (err) {
          console.warn(`Range layer error: ${node.id}`, err)
        }
      })
    }

    if (map.isStyleLoaded()) addLayers()
    else map.once("idle", addLayers)

    return () => {
      (tacticalData.nodes as TacticalNode[]).forEach(({ id }) => {
        try {
          if (map.getLayer(`range-line-${id}`)) map.removeLayer(`range-line-${id}`)
          if (map.getLayer(`range-fill-${id}`)) map.removeLayer(`range-fill-${id}`)
          if (map.getSource(`range-src-${id}`)) map.removeSource(`range-src-${id}`)
        } catch { /* cleanup */ }
      })
    }
  }, [map, isLoaded, onNodeHover])

  return null
}



// ─── Intelligence Sidebar ─────────────────────────────────────────────────────
function IntelSidebar({ node, onClose }: { node: TacticalNode; onClose: () => void }) {
  const [expandedId, setExpandedId] = useState<string | null>(null)

  // Reset expanded when node changes
  useEffect(() => { setExpandedId(null) }, [node.id])

  const toggle = (id: string) =>
    setExpandedId(prev => (prev === id ? null : id))

  return (
    <div className="w-[290px] h-full flex flex-col bg-[#111114] border-l border-white/5 overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-white/5 shrink-0">
        <div className="flex items-center gap-2">
          <div className="size-1.5 rounded-full animate-pulse" style={{ backgroundColor: node.color }} />
          <div>
            <p className="text-[10px] font-black tracking-[0.2em] text-white">{node.name}</p>
            <p className="text-[9px] text-white/40">{node.location}</p>
          </div>
        </div>
        <button
          onClick={onClose}
          className="text-white/30 hover:text-white transition-colors p-1 rounded"
        >
          <X className="size-3.5" />
        </button>
      </div>

      {/* Status strip */}
      <div className="flex items-center gap-3 px-4 py-2 bg-white/2 border-b border-white/5 shrink-0">
        <span className="text-[8px] font-black tracking-widest text-white/40">Status</span>
        <span className={cn(
          "text-[8px] font-black tracking-widest px-1.5 py-0.5 rounded-md",
          node.status === "ACTIVE" ? "bg-green-500/20 text-green-400" : "bg-yellow-500/20 text-yellow-400"
        )}>{node.status}</span>
        <span className="text-[8px] text-white/30 ml-auto">{node.type}</span>
      </div>

      {/* Scrollable body */}
      <div className="flex-1 overflow-y-auto">
        {/* Detections */}
        <div className="px-3 pt-4 pb-2">
          <p className="text-[8px] font-black tracking-[0.2em] text-white/40 mb-2 flex items-center gap-1.5">
            <AlertTriangle className="size-3 text-yellow-400" />
            Deteksi Aktif ({node.detections.length})
          </p>
          <div className="flex flex-col gap-1.5">
            {node.detections.map((det: Detection) => {
              const sev = severityConfig[det.severity as Severity]
              const open = expandedId === det.id
              return (
                <button
                  key={det.id}
                  type="button"
                  onClick={() => toggle(det.id)}
                  className={cn(
                    "w-full text-left rounded-md border px-3 py-2.5 transition-colors",
                    open
                      ? "bg-white/5 border-white/10"
                      : "bg-white/2 border-white/5 hover:bg-white/4 hover:border-white/8"
                  )}
                >
                  {/* Collapsed header — always visible */}
                  <div className="flex items-center gap-2">
                    <div className={cn("size-1.5 rounded-full shrink-0 mt-px", sev.dot)} />
                    <span className="text-[10px] font-semibold text-white flex-1 text-left leading-tight">
                      {det.label}
                    </span>
                    <span className={cn("text-[7px] font-black tracking-widest shrink-0", sev.color)}>
                      {sev.label}
                    </span>
                  </div>

                  {/* Expanded body */}
                  {open && (
                    <div className="mt-2 pt-2 border-t border-white/5">
                      <p className="text-[9px] text-white/50 leading-relaxed text-left">{det.description}</p>
                      <p className="text-[8px] text-white/20 mt-1.5 text-left">{timeAgo(det.timestamp)}</p>
                    </div>
                  )}
                </button>
              )
            })}
          </div>
        </div>

        {/* Intelligence Reports */}
        <div className="px-3 pt-2 pb-5">
          <p className="text-[8px] font-black tracking-[0.2em] text-white/40 mb-2 flex items-center gap-1.5">
            <Info className="size-3 text-blue-400" />
            Laporan Intelijen ({node.intelligence.length})
          </p>
          <div className="flex flex-col gap-1.5">
            {node.intelligence.map((intel: Intelligence) => {
              const sev = severityConfig[intel.severity as Severity]
              const open = expandedId === intel.id
              return (
                <button
                  key={intel.id}
                  type="button"
                  onClick={() => toggle(intel.id)}
                  className={cn(
                    "w-full text-left rounded-md border px-3 py-2.5 transition-colors",
                    open
                      ? "bg-white/5 border-white/10"
                      : "bg-white/2 border-white/5 hover:bg-white/4 hover:border-white/8"
                  )}
                >
                  {/* Collapsed header */}
                  <div className="flex items-center gap-2">
                    <span className="text-white/30 shrink-0">
                      {categoryIcon[intel.category] ?? <Info className="size-3" />}
                    </span>
                    <span className="text-[10px] font-semibold text-white flex-1 text-left leading-tight">
                      {intel.title}
                    </span>
                    <span className={cn("text-[7px] font-black tracking-widest shrink-0", sev.color)}>
                      {sev.label}
                    </span>
                  </div>

                  {/* Expanded body */}
                  {open && (
                    <div className="mt-2 pt-2 border-t border-white/5">
                      <p className="text-[9px] text-white/50 leading-relaxed text-left">{intel.summary}</p>
                      <p className="text-[8px] text-white/20 mt-1.5 text-left">{timeAgo(intel.timestamp)}</p>
                    </div>
                  )}
                </button>
              )
            })}
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="px-4 py-2 border-t border-white/5 flex items-center justify-between shrink-0">
        <span className="text-[8px] text-white/20 tracking-widest">R {node.radiusM}m</span>
        <span className="text-[8px] text-white/20">Garuda AIP v2.1</span>
      </div>
    </div>
  )
}

// ─── Dashboard ────────────────────────────────────────────────────────────────
export default function Dashboard() {
  const [hoveredId, setHoveredId]   = useState<string | null>(null)
  const [selectedId, setSelectedId] = useState<string | null>("monas_hq")

  const handleNodeHover = useCallback((id: string | null) => setHoveredId(id), [])
  const handleNodeClick = useCallback((id: string) =>
    setSelectedId(prev => prev === id ? null : id)
  , [])

  // Sidebar only shown on explicit click/select — hover does NOT open it
  const activeNode = (tacticalData.nodes as TacticalNode[]).find(n => n.id === selectedId) ?? null

  return (
    <div className="flex h-screen bg-[#111114] overflow-hidden text-white font-sans selection:bg-blue-500/30">
      {/* Icon Sidebar (Far Left) */}
      <aside className="w-12 h-screen flex flex-col items-center py-4 border-r border-white/5 bg-[#111114] z-[70]">
        <div className="size-8 mb-6 mt-8 flex items-center justify-center">
          <img src="/garuda.svg" alt="G" className="size-4 brightness-200" />
        </div>
        <div className="flex flex-col items-center gap-4">
          {[Layers, Database, BarChart3, Activity, ShieldCheck, Box, Terminal, Settings].map((Icon, i) => (
            <Button key={i} variant="ghost" size="icon" className="size-8 text-white/20 hover:text-white hover:bg-white/5">
              <Icon className="size-4" />
            </Button>
          ))}
        </div>
        <div className="mt-auto mb-4">
          <div className="size-8 rounded-full bg-blue-600 flex items-center justify-center border border-white/10">
            <span className="text-[10px] font-black">RA</span>
          </div>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <Navbar />
        
        <div className="flex flex-1 pt-12 overflow-hidden">
          {/* Chat Sidebar */}
          <aside className="w-[320px] flex flex-col border-r border-white/5 bg-[#0d0d0f] z-40">
            <ChatAnalysis />
          </aside>

          {/* Main Viewport */}
          <main className="flex-1 overflow-hidden relative bg-[#0a0a0c]">
          <Map
            theme="dark"
            className="h-full w-full"
            styles={{
              dark: "https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json"
            }}
            viewport={{ center: [106.827, -6.183], zoom: 13, pitch: 0, bearing: 0 }}
          >
              <MapControls position="bottom-right" />
              <TacticalRangeLayers onNodeHover={handleNodeHover} onNodeClick={handleNodeClick} />

              {(tacticalData.nodes as TacticalNode[]).map((node) => (
                <MapMarker
                  key={node.id}
                  longitude={node.coordinates[0]}
                  latitude={node.coordinates[1]}
                  onClick={() => setSelectedId(prev => prev === node.id ? null : node.id)}
                >
                  <MarkerContent>
                    <div className="flex flex-col items-center gap-0.5 pointer-events-auto select-none cursor-pointer">
                      {node.id === "monas_hq" ? (
                        <div className="size-5 rounded-md rotate-45 flex items-center justify-center" style={{ backgroundColor: node.color }}>
                          <Target className="size-2.5 text-white -rotate-45" />
                        </div>
                      ) : (
                        <div className="size-2 rounded-full" style={{ backgroundColor: node.color }} />
                      )}
                      <span className="text-[7px] font-black tracking-widest whitespace-nowrap px-1 py-0.5 rounded-md"
                        style={{ color: node.color, backgroundColor: "rgba(0,0,0,0.65)" }}>
                        {node.name}
                      </span>
                    </div>
                  </MarkerContent>
                </MapMarker>
              ))}
            </Map>

            {/* Hover hint — only when not already selected */}
            {hoveredId && hoveredId !== selectedId && (
              <div className="absolute bottom-10 left-1/2 -translate-x-1/2 bg-[#111114]/90 border border-white/10 rounded-md px-3 py-1.5 pointer-events-none flex items-center gap-2">
                <div className="size-1.5 rounded-full" style={{ backgroundColor: (tacticalData.nodes as TacticalNode[]).find(n => n.id === hoveredId)?.color }} />
                <p className="text-[9px] font-black text-white tracking-widest">
                  {(tacticalData.nodes as TacticalNode[]).find(n => n.id === hoveredId)?.name}
                </p>
                <span className="text-[8px] text-white/40">· klik untuk detail</span>
              </div>
            )}
          </main>

          {/* Intel Sidebar */}
          {activeNode && (
            <IntelSidebar
              node={activeNode}
              onClose={() => setSelectedId(null)}
            />
          )}
        </div>
      </div>
    </div>
  )
}