import { useEffect } from "react";
import { useAuth } from "./useAuth";
import { calculateDistanceKM, getCurrentGpsPosition } from "../utils/geoDistance";
import { getLastSyncLocation, sendUserLocation } from "../../modules/operations/attendance/services/AttendanceService";
import { sendUserTripLocation } from "../../modules/operations/trips/services/TripService";

const DEFAULT_SYNC_INTERVAL_MS = 5 * 60 * 1000;

/**
 * Periodically syncs the logged-in user's GPS location and Haversine MapKM
 * to Attendance/Trip location endpoints when an active punch-in or trip exists.
 */
export function useBackgroundGpsSync() {
  const { user } = useAuth();
  const userId = Number(
    (user as Record<string, unknown> | null)?.userID ??
      (user as Record<string, unknown> | null)?.userId ??
      0
  );

  useEffect(() => {
    if (!userId || typeof navigator === "undefined" || !navigator.geolocation) return;

    let cancelled = false;
    let timerId: number | undefined;

    const syncOnce = async () => {
      if (cancelled) return;
      try {
        const res = await getLastSyncLocation(userId);
        const info = Array.isArray(res) && res.length > 0 ? res[0] : null;
        if (!info || cancelled) return;

        const stopBackgroundService = Boolean(info.stopBackgroundService);
        const attendanceId = Number(info.attendanceId ?? 0);
        const tripId = Number(info.tripId ?? 0);
        if (stopBackgroundService || (attendanceId <= 0 && tripId <= 0)) {
          return;
        }

        const coords = await getCurrentGpsPosition();
        if (!coords || cancelled) return;

        const lastLat = Number(info.lastSyncLatitude ?? 0);
        const lastLng = Number(info.lastSyncLongitude ?? 0);
        const mapKM = calculateDistanceKM(lastLat, lastLng, coords.lat, coords.lng);
        const location = `${coords.lat}, ${coords.lng}`;

        if (attendanceId > 0) {
          await sendUserLocation({
            userId,
            attendanceId,
            latitude: coords.lat,
            longitude: coords.lng,
            location,
            mapKM,
          });
        }

        if (tripId > 0) {
          await sendUserTripLocation({
            userId,
            tripId,
            latitude: coords.lat,
            longitude: coords.lng,
            location,
            mapKM,
          });
        }
      } catch {
        // Silent background sync — never interrupt user workflow
      }
    };

    const scheduleNext = (intervalMs: number) => {
      if (cancelled) return;
      timerId = window.setTimeout(async () => {
        await syncOnce();
        scheduleNext(intervalMs);
      }, intervalMs);
    };

    void syncOnce().then(() => {
      scheduleNext(DEFAULT_SYNC_INTERVAL_MS);
    });

    return () => {
      cancelled = true;
      if (timerId !== undefined) window.clearTimeout(timerId);
    };
  }, [userId]);
}
