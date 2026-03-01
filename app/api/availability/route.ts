import { NextRequest, NextResponse } from "next/server";
import { fetchAllAvailability } from "@/lib/libcal";
import { LIBRARIES } from "@/lib/rooms";
import { RoomAvailability, TimeSlot } from "@/lib/types";

export const dynamic = "force-dynamic";

function timeToMinutes(time: string): number {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
}

function slotIsWithinRange(
  slot: TimeSlot,
  filterStart: number,
  filterEnd: number
): boolean {
  const slotStart = timeToMinutes(slot.start);
  const slotEnd = timeToMinutes(slot.end);
  return slotStart >= filterStart && slotEnd <= filterEnd;
}

function coversFullRange(
  slots: TimeSlot[],
  filterStart: number,
  filterEnd: number
): boolean {
  let coveredUntil = filterStart;

  const sortedSlots = [...slots].sort(
    (a, b) => timeToMinutes(a.start) - timeToMinutes(b.start)
  );

  for (const slot of sortedSlots) {
    const slotStart = timeToMinutes(slot.start);
    const slotEnd = timeToMinutes(slot.end);

    if (slotEnd <= coveredUntil) {
      continue;
    }

    if (slotStart > coveredUntil) {
      return false;
    }

    coveredUntil = slotEnd;
    if (coveredUntil >= filterEnd) {
      return true;
    }
  }

  return coveredUntil >= filterEnd;
}

function totalMatchedMinutes(slots: TimeSlot[]): number {
  return slots.reduce((total, slot) => {
    const slotStart = timeToMinutes(slot.start);
    const slotEnd = timeToMinutes(slot.end);
    return total + Math.max(0, slotEnd - slotStart);
  }, 0);
}

function closestStartDistance(
  slots: TimeSlot[],
  filterStart: number
): number {
  if (slots.length === 0) {
    return Number.POSITIVE_INFINITY;
  }

  const earliestStart = Math.min(
    ...slots.map((slot) => timeToMinutes(slot.start))
  );

  return Math.abs(earliestStart - filterStart);
}

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;

  const date =
    params.get("date") || new Date().toISOString().split("T")[0];
  const libraryIds = params.get("libraries")?.split(",").filter(Boolean) || [];
  const minCapacity = parseInt(params.get("minCapacity") || "0", 10);
  const floor = params.get("floor") || "";
  const startTime = params.get("startTime") || "";
  const endTime = params.get("endTime") || "";
  let filterStart: number | null = null;
  let filterEnd: number | null = null;

  const targetLibraries =
    libraryIds.length > 0
      ? LIBRARIES.filter((lib) => libraryIds.includes(lib.id))
      : LIBRARIES;

  try {
    let rooms: RoomAvailability[] = await fetchAllAvailability(
      targetLibraries,
      date
    );

    if (minCapacity > 0) {
      rooms = rooms.filter((r) => r.capacity >= minCapacity);
    }

    if (floor) {
      rooms = rooms.filter(
        (r) => r.floor.toLowerCase() === floor.toLowerCase()
      );
    }

    if (startTime && endTime) {
      filterStart = timeToMinutes(startTime);
      filterEnd = timeToMinutes(endTime);

      rooms = rooms
        .map((room) => {
          const matchingSlots = room.availableSlots.filter((slot) =>
            slotIsWithinRange(slot, filterStart!, filterEnd!)
          );

          if (matchingSlots.length === 0) {
            return null;
          }

          return {
            ...room,
            availableSlots: matchingSlots,
          };
        })
        .filter((room): room is RoomAvailability => room !== null);
    }

    rooms.sort((a, b) => {
      if (filterStart !== null && filterEnd !== null) {
        const aCoversFullRange = coversFullRange(
          a.availableSlots,
          filterStart,
          filterEnd
        );
        const bCoversFullRange = coversFullRange(
          b.availableSlots,
          filterStart,
          filterEnd
        );

        if (aCoversFullRange !== bCoversFullRange) {
          return aCoversFullRange ? -1 : 1;
        }

        const matchedMinutesDiff =
          totalMatchedMinutes(b.availableSlots) -
          totalMatchedMinutes(a.availableSlots);
        if (matchedMinutesDiff !== 0) {
          return matchedMinutesDiff;
        }

        const startDistanceDiff =
          closestStartDistance(a.availableSlots, filterStart) -
          closestStartDistance(b.availableSlots, filterStart);
        if (startDistanceDiff !== 0) {
          return startDistanceDiff;
        }
      }

      const slotsB = b.availableSlots.length - a.availableSlots.length;
      if (slotsB !== 0) return slotsB;
      return a.roomName.localeCompare(b.roomName);
    });

    return NextResponse.json({
      date,
      totalRooms: rooms.length,
      rooms,
    });
  } catch (error) {
    console.error("Availability fetch error:", error);
    return NextResponse.json(
      { error: "Failed to fetch availability data" },
      { status: 500 }
    );
  }
}
