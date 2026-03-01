import { LibraryLocation } from "./types";

export const LIBRARIES: LibraryLocation[] = [
  {
    id: "walter",
    name: "Walter Library",
    lid: 17298,
    gid: 36635,
    campus: "East Bank",
    reserveUrl: "https://umn.libcal.com/spaces?lid=17298",
    lat: 44.9753,
    lng: -93.2354,
  },
  {
    id: "hsl",
    name: "Health Sciences Library",
    lid: 17299,
    gid: 36644,
    campus: "East Bank",
    reserveUrl: "https://umn.libcal.com/reserve/hsl",
    lat: 44.9736,
    lng: -93.2279,
  },
  {
    id: "architecture",
    name: "Architecture Library",
    lid: 17300,
    gid: 36640,
    campus: "East Bank",
    reserveUrl: "https://umn.libcal.com/booking/architecturegroup",
    lat: 44.9777,
    lng: -93.2328,
  },
  {
    id: "wilson",
    name: "Wilson Library",
    lid: 17301,
    gid: 36637,
    campus: "West Bank",
    reserveUrl: "https://umn.libcal.com/booking/wilsongroup",
    lat: 44.9719,
    lng: -93.2437,
  },
  {
    id: "music",
    name: "Music Library",
    lid: 17302,
    gid: 36632,
    campus: "West Bank",
    reserveUrl: "https://umn.libcal.com/booking/musicgroup",
    lat: 44.9708,
    lng: -93.2432,
  },
  {
    id: "magrath",
    name: "Magrath Library",
    lid: 17303,
    gid: 36636,
    campus: "Saint Paul",
    reserveUrl: "https://umn.libcal.com/booking/magrathgroup",
    lat: 44.9849,
    lng: -93.1784,
  },
];

export function getLibraryById(id: string): LibraryLocation | undefined {
  return LIBRARIES.find((lib) => lib.id === id);
}

function toRadians(degrees: number): number {
  return (degrees * Math.PI) / 180;
}

function distanceMiles(
  fromLat: number,
  fromLng: number,
  toLat: number,
  toLng: number
): number {
  const earthRadiusMiles = 3958.8;
  const dLat = toRadians(toLat - fromLat);
  const dLng = toRadians(toLng - fromLng);
  const lat1 = toRadians(fromLat);
  const lat2 = toRadians(toLat);

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;

  return 2 * earthRadiusMiles * Math.asin(Math.sqrt(a));
}

export function findNearestLibrary(
  lat: number,
  lng: number
): LibraryLocation | null {
  if (LIBRARIES.length === 0) {
    return null;
  }

  return LIBRARIES.reduce((nearest, library) => {
    const currentDistance = distanceMiles(lat, lng, library.lat, library.lng);
    const nearestDistance = distanceMiles(
      lat,
      lng,
      nearest.lat,
      nearest.lng
    );

    return currentDistance < nearestDistance ? library : nearest;
  });
}

export function extractFloor(roomName: string): string {
  const match = roomName.match(/\b(\d+)-\d+\b/);
  if (match) return match[1];

  const basementMatch = roomName.match(/\bB\d+/i);
  if (basementMatch) return "B";

  const plainMatch = roomName.match(/\b(\d)\d{2}[A-Z]?\b/);
  if (plainMatch) return plainMatch[1];

  return "";
}

export function extractBuilding(roomName: string): string {
  if (roomName.includes("HSEC")) return "HSEC";
  if (roomName.includes("PWB")) return "PWB";
  return "";
}
