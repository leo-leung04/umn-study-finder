export interface LibraryLocation {
  id: string;
  name: string;
  lid: number;
  gid: number;
  campus: "East Bank" | "West Bank" | "Saint Paul";
  reserveUrl: string;
}

export interface TimeSlot {
  start: string; // "HH:MM" 24h format
  end: string;
}

export interface RoomAvailability {
  roomName: string;
  libraryId: string;
  libraryName: string;
  capacity: number;
  floor: string;
  building: string;
  description: string;
  date: string; // "YYYY-MM-DD"
  availableSlots: TimeSlot[];
  reserveUrl: string;
}

export interface Filters {
  libraries: string[];
  date: string;
  startTime: string;
  endTime: string;
  minCapacity: number;
  floor: string;
}
