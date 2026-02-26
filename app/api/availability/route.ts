import { NextRequest, NextResponse } from "next/server";
import { fetchAllAvailability } from "@/lib/libcal";
import { LIBRARIES } from "@/lib/rooms";
import { RoomAvailability } from "@/lib/types";

export const dynamic = "force-dynamic";

function timeToMinutes(time: string): number {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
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
      const filterStart = timeToMinutes(startTime);
      const filterEnd = timeToMinutes(endTime);

      rooms = rooms
        .map((room) => ({
          ...room,
          availableSlots: room.availableSlots.filter((slot) => {
            const slotStart = timeToMinutes(slot.start);
            const slotEnd = timeToMinutes(slot.end);
            return slotStart >= filterStart && slotEnd <= filterEnd;
          }),
        }))
        .filter((room) => room.availableSlots.length > 0);
    }

    rooms.sort((a, b) => {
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
