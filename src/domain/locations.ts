import type { Location, LocationId, MenuItem } from './types';

// Availability per branch: what each one sells and what ran out there today.

export function isSoldAt(item: MenuItem, locationId: LocationId): boolean {
  return item.locations.includes(locationId);
}

export function isSoldOutAt(item: MenuItem, locationId: LocationId): boolean {
  return item.soldOutAt.includes(locationId);
}

export function canOrderAt(item: MenuItem, locationId: LocationId): boolean {
  return isSoldAt(item, locationId) && !isSoldOutAt(item, locationId);
}

/** The branch menu keeps sold-out items in place: they stay visible with "Se acabó por hoy". */
export function menuAt(menu: readonly MenuItem[], locationId: LocationId): MenuItem[] {
  return menu.filter((item) => isSoldAt(item, locationId));
}

export function withSoldOut(
  soldOutAt: readonly LocationId[],
  locationId: LocationId,
  soldOut: boolean,
): LocationId[] {
  const rest = soldOutAt.filter((id) => id !== locationId);
  return soldOut ? [...rest, locationId] : rest;
}

const EARTH_RADIUS_KM = 6371;
const toRad = (deg: number) => (deg * Math.PI) / 180;

/** Great-circle distance, enough to sort three branches by "Usar mi ubicación". */
export function distanceKm(
  a: { lat: number; lng: number },
  b: { lat: number; lng: number },
): number {
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(h));
}

export function sortByDistance(
  locations: readonly Location[],
  from: { lat: number; lng: number },
): Array<Location & { distanceKm: number }> {
  return locations
    .map((location) => ({ ...location, distanceKm: distanceKm(from, location) }))
    .sort((a, b) => a.distanceKm - b.distanceKm);
}
