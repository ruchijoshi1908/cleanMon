import {
  AttributionControl,
  Map as MapLibreMap,
  Marker as MapLibreMarker,
  NavigationControl,
  setWorkerUrl,
  type StyleSpecification,
} from 'maplibre-gl'
import { useEffect, useRef, useState } from 'react'
import mapLibreWorkerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?url'
import 'maplibre-gl/dist/maplibre-gl.css'
import {
  demoMapCenter,
  demoMapHotspots,
  demoMapMonsters,
  demoMonsters,
  demoRestoredZones,
} from '../store/demoGameData'
import type { CivicReport, GameMapSelection, MapCoordinates } from '../types/game'

interface InteractiveGameMapProps {
  playerLocation: MapCoordinates | null
  demoPosition: MapCoordinates | null
  reports: CivicReport[]
  onSelect: (selection: GameMapSelection) => void
  onRetry: () => void
}

type MapStatus = 'loading' | 'ready' | 'error'

setWorkerUrl(mapLibreWorkerUrl)

const mapStyle: StyleSpecification = {
  version: 8,
  sources: {
    'open-street-map': {
      type: 'raster',
      tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],
      tileSize: 256,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>',
    },
  },
  layers: [
    {
      id: 'open-street-map-raster',
      type: 'raster',
      source: 'open-street-map',
      paint: {
        'raster-saturation': -0.55,
        'raster-contrast': 0.08,
        'raster-brightness-min': 0.08,
        'raster-brightness-max': 0.82,
      },
    },
  ],
}

export function InteractiveGameMap({
  playerLocation,
  demoPosition,
  reports,
  onSelect,
  onRetry,
}: InteractiveGameMapProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<MapLibreMap | null>(null)
  const mapMarkersRef = useRef<MapLibreMarker[]>([])
  const reportMarkersRef = useRef<MapLibreMarker[]>([])
  const playerMarkerRef = useRef<MapLibreMarker | null>(null)
  const demoMarkerRef = useRef<MapLibreMarker | null>(null)
  const onSelectRef = useRef(onSelect)
  const [mapStatus, setMapStatus] = useState<MapStatus>('loading')
  const [mapError, setMapError] = useState('')
  const [mapReady, setMapReady] = useState(false)

  useEffect(() => {
    onSelectRef.current = onSelect
  }, [onSelect])

  useEffect(() => {
    const container = mapContainerRef.current
    if (!container) return

    let map: MapLibreMap
    try {
      map = new MapLibreMap({
        container,
        style: mapStyle,
        center: demoMapCenter,
        zoom: 13.3,
        minZoom: 10,
        maxZoom: 19,
        attributionControl: false,
        cooperativeGestures: true,
      })
    } catch (error) {
      const message = error instanceof Error ? error.message : 'The map could not be started.'
      queueMicrotask(() => {
        setMapStatus('error')
        setMapError(message)
      })
      return
    }

    mapRef.current = map
    map.addControl(new NavigationControl({ showCompass: false }), 'top-right')
    map.addControl(
      new AttributionControl({
        compact: true,
        customAttribution: 'Demo markers are fictional',
      }),
      'bottom-right',
    )

    const addMarker = (
      element: HTMLButtonElement,
      coordinates: MapCoordinates,
      onClick: () => void,
    ) => {
      element.type = 'button'
      element.addEventListener('click', (event) => {
        event.stopPropagation()
        onClick()
      })
      const marker = new MapLibreMarker({ element, anchor: 'center' })
        .setLngLat(coordinates)
        .addTo(map)
      mapMarkersRef.current.push(marker)
      return marker
    }

    for (const hotspot of demoMapHotspots) {
      const element = document.createElement('button')
      element.className = `map-marker map-marker--hotspot map-marker--${hotspot.severityLevel}`
      element.setAttribute('aria-label', `${hotspot.name}, fictional demo hotspot, ${hotspot.severity} severity`)
      const icon = document.createElement('span')
      icon.className = 'map-marker-symbol'
      icon.setAttribute('aria-hidden', 'true')
      const label = document.createElement('span')
      label.className = 'map-marker-label'
      label.textContent = hotspot.name
      element.append(icon, label)

      addMarker(element, hotspot.coordinates, () => {
        onSelectRef.current({ kind: 'hotspot', item: hotspot })
      })
    }

    for (const markerData of demoMapMonsters) {
      const monster = demoMonsters.find((entry) => entry.id === markerData.monsterId)
      if (!monster) continue

      const element = document.createElement('button')
      element.className = `map-marker map-marker--monster monster-scene--${monster.color}`
      element.setAttribute('aria-label', `${monster.name}, monster field note`)
      const face = document.createElement('span')
      face.className = 'monster-map-face'
      face.setAttribute('aria-hidden', 'true')
      face.innerHTML = '<i></i><i></i>'
      element.append(face)

      addMarker(element, markerData.coordinates, () => {
        onSelectRef.current({ kind: 'monster', item: monster })
      })
    }

    for (const zone of demoRestoredZones) {
      const element = document.createElement('button')
      element.className = 'map-marker map-marker--restored'
      element.setAttribute('aria-label', `${zone.name}, restored demo zone`)
      const icon = document.createElement('span')
      icon.className = 'restored-map-symbol'
      icon.setAttribute('aria-hidden', 'true')
      icon.textContent = '+'
      const label = document.createElement('span')
      label.className = 'map-marker-label'
      label.textContent = zone.name
      element.append(icon, label)

      addMarker(element, zone.coordinates, () => {
        onSelectRef.current({ kind: 'restored', item: zone })
      })
    }

    map.on('load', () => {
      setMapReady(true)
      setMapStatus('ready')
    })
    map.on('error', (event) => {
      const message = event.error?.message || 'Map tiles could not be loaded.'
      if (map.loaded()) {
        setMapError('Some map tiles could not be loaded. Check your connection.')
      } else {
        setMapStatus('error')
        setMapError(message)
      }
    })

    return () => {
      mapMarkersRef.current.forEach((marker) => marker.remove())
      mapMarkersRef.current = []
      reportMarkersRef.current.forEach((marker) => marker.remove())
      reportMarkersRef.current = []
      playerMarkerRef.current?.remove()
      playerMarkerRef.current = null
      demoMarkerRef.current?.remove()
      demoMarkerRef.current = null
      map.remove()
      mapRef.current = null
    }
  }, [])

  useEffect(() => {
    const map = mapRef.current
    if (!map || !mapReady) return

    reportMarkersRef.current.forEach((marker) => marker.remove())
    reportMarkersRef.current = []
    for (const report of reports) {
      if (!report.location.coordinates) continue
      const verified = report.cleanupVerified && report.status === 'resolved'
      const element = document.createElement('button')
      element.type = 'button'
      element.className = verified
        ? 'map-marker map-marker--restored map-marker--civic-report map-marker--verified-cleanup'
        : 'map-marker map-marker--hotspot map-marker--newly-reported map-marker--civic-report'
      element.setAttribute(
        'aria-label',
        verified
          ? `${report.id}, verified cleanup demo, restored status`
          : `${report.id}, civic demo report, ${report.category}, ${report.status.replace('-', ' ')} status`,
      )
      const icon = document.createElement('span')
      if (verified) {
        icon.className = 'restored-map-symbol'
        icon.textContent = '+'
      } else {
        icon.className = 'map-marker-symbol'
      }
      icon.setAttribute('aria-hidden', 'true')
      const label = document.createElement('span')
      label.className = 'map-marker-label'
      label.textContent = verified ? `${report.category} restored` : `${report.category} report`
      element.append(icon, label)
      element.addEventListener('click', (event) => {
        event.stopPropagation()
        onSelectRef.current({ kind: 'report', item: report })
      })
      reportMarkersRef.current.push(
        new MapLibreMarker({ element, anchor: 'center' })
          .setLngLat(report.location.coordinates)
          .addTo(map),
      )
    }
  }, [mapReady, reports])

  useEffect(() => {
    const map = mapRef.current
    if (!map || !mapReady) return

    if (!playerLocation) {
      playerMarkerRef.current?.remove()
      playerMarkerRef.current = null
      return
    }

    if (!playerMarkerRef.current) {
      const element = document.createElement('div')
      element.className = 'player-location-marker'
      element.setAttribute('role', 'img')
      element.setAttribute('aria-label', 'Your current location, shared once with your permission')
      element.innerHTML = '<span class="player-location-pulse"></span><span class="player-location-label">YOU</span>'
      playerMarkerRef.current = new MapLibreMarker({ element, anchor: 'center' })
        .setLngLat(playerLocation)
        .addTo(map)
    } else {
      playerMarkerRef.current.setLngLat(playerLocation)
    }
    map.flyTo({ center: playerLocation, zoom: 15.5, duration: 900 })
  }, [mapReady, playerLocation])

  useEffect(() => {
    const map = mapRef.current
    if (!map || !mapReady) return

    if (!demoPosition) {
      demoMarkerRef.current?.remove()
      demoMarkerRef.current = null
      return
    }

    if (!demoMarkerRef.current) {
      const element = document.createElement('div')
      element.className = 'demo-ranger-marker'
      element.setAttribute('role', 'img')
      element.setAttribute('aria-label', 'Simulated demo ranger position, not GPS')
      element.innerHTML = '<span class="demo-ranger-dot"></span><span class="demo-ranger-label">DEMO</span>'
      demoMarkerRef.current = new MapLibreMarker({ element, anchor: 'center' })
        .setLngLat(demoPosition)
        .addTo(map)
    } else {
      demoMarkerRef.current.setLngLat(demoPosition)
    }
    map.easeTo({ center: demoPosition, duration: 450 })
  }, [demoPosition, mapReady])

  return (
    <div className="map-frame">
      <div ref={mapContainerRef} className="interactive-map" aria-label="Interactive fictional game map" />
      {mapStatus === 'loading' && (
        <div className="map-state-overlay" role="status">
          <span className="map-loader" />
          <strong>Preparing your field map</strong>
          <small>Loading OpenStreetMap tiles…</small>
        </div>
      )}
      {mapStatus === 'error' && (
        <div className="map-state-overlay map-state-overlay--error" role="alert">
          <strong>The field map could not load</strong>
          <small>{mapError}</small>
          <button type="button" onClick={onRetry}>Try again</button>
        </div>
      )}
      {mapStatus === 'ready' && mapError && (
        <div className="map-tile-warning" role="status">{mapError}</div>
      )}
      <div className="map-demo-stamp">FICTIONAL DEMO MAP</div>
    </div>
  )
}
