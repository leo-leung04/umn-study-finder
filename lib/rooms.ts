import { LibraryLocation } from "./types";

export const LIBRARIES: LibraryLocation[] = [
  {
    id: "walter",
    name: "Walter Library",
    lid: 17298,
    gid: 36635,
    campus: "East Bank",
    reserveUrl: "https://umn.libcal.com/spaces?lid=17298",
  },
  {
    id: "hsl",
    name: "Health Sciences Library",
    lid: 17299,
    gid: 36644,
    campus: "East Bank",
    reserveUrl: "https://umn.libcal.com/reserve/hsl",
  },
  {
    id: "architecture",
    name: "Architecture Library",
    lid: 17300,
    gid: 36640,
    campus: "East Bank",
    reserveUrl: "https://umn.libcal.com/booking/architecturegroup",
  },
  {
    id: "wilson",
    name: "Wilson Library",
    lid: 17301,
    gid: 36637,
    campus: "West Bank",
    reserveUrl: "https://umn.libcal.com/booking/wilsongroup",
  },
  {
    id: "music",
    name: "Music Library",
    lid: 17302,
    gid: 36632,
    campus: "West Bank",
    reserveUrl: "https://umn.libcal.com/booking/musicgroup",
  },
  {
    id: "magrath",
    name: "Magrath Library",
    lid: 17303,
    gid: 36636,
    campus: "Saint Paul",
    reserveUrl: "https://umn.libcal.com/booking/magrathgroup",
  },
];

export function getLibraryById(id: string): LibraryLocation | undefined {
  return LIBRARIES.find((lib) => lib.id === id);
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
