import type { OfficeGeofence } from '../types/hrms'

const EARTH_RADIUS_METERS = 6371000

function toRad(deg: number): number {
  return (deg * Math.PI) / 180
}

/** Pure Haversine distance between two WGS84 coordinates, in meters. */
export function calculateDistanceMeters(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const dLat = toRad(lat2 - lat1)
  const dLon = toRad(lon2 - lon1)
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  return Math.round(EARTH_RADIUS_METERS * c)
}

export interface GeofenceEvaluation {
  nearest: OfficeGeofence
  distanceMeters: number
  isInside: boolean
}

export function evaluateLocationAgainstGeofences(
  latitude: number,
  longitude: number,
  geofences: OfficeGeofence[]
): GeofenceEvaluation | null {
  if (geofences.length === 0) return null
  let nearest = geofences[0]
  let minDistance = calculateDistanceMeters(
    latitude,
    longitude,
    nearest.latitude,
    nearest.longitude
  )

  for (let i = 1; i < geofences.length; i++) {
    const gf = geofences[i]
    const d = calculateDistanceMeters(latitude, longitude, gf.latitude, gf.longitude)
    if (d < minDistance) {
      minDistance = d
      nearest = gf
    }
  }

  return {
    nearest,
    distanceMeters: minDistance,
    isInside: minDistance <= nearest.radiusMeters,
  }
}

export function formatDistance(meters: number | null): string {
  if (meters === null) return '—'
  if (meters < 1000) return `~${meters} m away`
  return `~${(meters / 1000).toFixed(1)} km away`
}

export function formatAccuracy(meters: number): string {
  if (meters >= 1000) return `±${(meters / 1000).toFixed(0)} km`
  return `±${Math.round(meters)} m`
}

export function formatCoordPair(lat: number, lng: number): string {
  const latDir = lat >= 0 ? 'N' : 'S'
  const lngDir = lng >= 0 ? 'E' : 'W'
  return `${Math.abs(lat).toFixed(5)}° ${latDir}, ${Math.abs(lng).toFixed(5)}° ${lngDir}`
}

export async function reverseGeocodeLocation(
  latitude: number,
  longitude: number
): Promise<string> {
  // Primary: OpenStreetMap Nominatim (street-level zoom=18)
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}&zoom=18&addressdetails=1`,
      { headers: { Accept: 'application/json' } }
    )
    if (res.ok) {
      const data = (await res.json()) as {
        display_name?: string
        address?: Record<string, string | undefined>
      }
      if (data.display_name) {
        const formatted = data.display_name
          .split(',')
          .slice(0, 5)
          .map((p) => p.trim())
          .filter(Boolean)
          .join(', ')
        if (formatted) return formatted
      }
      const addr = data.address
      if (addr) {
        const parts = [
          addr.house_number || addr.building,
          addr.road || addr.neighbourhood,
          addr.suburb || addr.quarter,
          addr.city || addr.town || addr.village || addr.state_district,
          addr.postcode,
          addr.state,
        ].filter(Boolean)
        if (parts.length > 0) return parts.join(', ')
      }
    }
  } catch {
    // Fall through to secondary provider
  }

  // Fallback: BigDataCloud client-side reverse geocoder (CORS-friendly, no key)
  try {
    const res = await fetch(
      `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${latitude}&longitude=${longitude}&localityLanguage=en`
    )
    if (!res.ok) return ''
    const data = (await res.json()) as {
      locality?: string
      city?: string
      principalSubdivision?: string
      postcode?: string
      countryName?: string
    }
    const parts = [
      data.locality,
      data.city && data.city !== data.locality ? data.city : '',
      data.principalSubdivision,
      data.postcode,
      data.countryName,
    ].filter(Boolean)
    return parts.join(', ')
  } catch {
    return ''
  }
}

export function formatDurationSince(isoStart: string): string {
  const diffMs = Math.max(0, Date.now() - new Date(isoStart).getTime())
  const totalMin = Math.floor(diffMs / 60000)
  const hrs = Math.floor(totalMin / 60)
  const mins = totalMin % 60
  if (hrs === 0) return `${mins}m`
  return `${hrs}h ${mins}m`
}

export interface GeoCoordsResult {
  latitude: number
  longitude: number
  accuracyMeters: number
  altitudeMeters: number | null
}

export function getCurrentPositionHighAccuracy(): Promise<GeoCoordsResult> {
  return new Promise((resolve, reject) => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      reject(new Error('Geolocation is not supported in this browser.'))
      return
    }

    let best: GeoCoordsResult | null = null
    let settled = false
    let watchId: number | null = null
    let timer: ReturnType<typeof setTimeout> | null = null

    const finish = (result: GeoCoordsResult | null, err?: Error) => {
      if (settled) return
      settled = true
      if (timer) clearTimeout(timer)
      if (watchId !== null) navigator.geolocation.clearWatch(watchId)
      if (result) resolve(result)
      else reject(err ?? new Error('Unable to retrieve GPS location.'))
    }

    watchId = navigator.geolocation.watchPosition(
      (pos) => {
        const candidate: GeoCoordsResult = {
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
          accuracyMeters: Math.round(pos.coords.accuracy),
          altitudeMeters:
            pos.coords.altitude !== null ? Math.round(pos.coords.altitude) : null,
        }
        if (!best || candidate.accuracyMeters < best.accuracyMeters) {
          best = candidate
        }
        // Good hardware/Wi-Fi fix achieved — return immediately
        if (candidate.accuracyMeters <= 50) {
          finish(candidate)
        }
      },
      (err) => {
        if (best) finish(best)
        else finish(null, new Error(err.message || 'Unable to retrieve GPS location.'))
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    )

    // Keep watching briefly for a sharper fix, otherwise return best reading received
    timer = setTimeout(() => {
      finish(best, new Error('Location timed out. Please retry GPS.'))
    }, 6000)
  })
}
