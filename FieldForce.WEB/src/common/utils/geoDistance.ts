const EARTH_RADIUS_KM = 6371;

function deg2rad(deg: number): number {
  return deg * (Math.PI / 180);
}

/**
 * Calculates great-circle distance in kilometers between two GPS points using the Haversine formula (R = 6371 km).
 * Returns 0 if either coordinate pair is missing or invalid.
 */
export function calculateDistanceKM(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  if (
    !Number.isFinite(lat1) ||
    !Number.isFinite(lon1) ||
    !Number.isFinite(lat2) ||
    !Number.isFinite(lon2) ||
    lat1 === 0 ||
    lon1 === 0 ||
    lat2 === 0 ||
    lon2 === 0
  ) {
    return 0;
  }

  const dLat = deg2rad(lat2 - lat1);
  const dLon = deg2rad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(deg2rad(lat1)) *
      Math.cos(deg2rad(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distanceKm = EARTH_RADIUS_KM * c;

  return Number(distanceKm.toFixed(2));
}

/**
 * Captures the browser's current GPS coordinates, returning null if unavailable or denied.
 */
export function getCurrentGpsPosition(
  timeoutMs = 8000
): Promise<{ lat: number; lng: number } | null> {
  return new Promise((resolve) => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      resolve(null);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        resolve({
          lat: Number(pos.coords.latitude.toFixed(6)),
          lng: Number(pos.coords.longitude.toFixed(6)),
        });
      },
      () => resolve(null),
      { enableHighAccuracy: true, timeout: timeoutMs }
    );
  });
}
