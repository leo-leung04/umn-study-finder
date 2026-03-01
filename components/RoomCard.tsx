"use client";

import { RoomAvailability } from "@/lib/types";
import TimeSlotBar from "./TimeSlotBar";

interface RoomCardProps {
  room: RoomAvailability;
  preferredStartTime: string;
}

const LIBRARY_COLORS: Record<string, string> = {
  walter: "bg-blue-100 text-blue-800",
  hsl: "bg-rose-100 text-rose-800",
  architecture: "bg-violet-100 text-violet-800",
  wilson: "bg-teal-100 text-teal-800",
  music: "bg-orange-100 text-orange-800",
  magrath: "bg-lime-100 text-lime-800",
};

function totalAvailableMinutes(room: RoomAvailability): number {
  return room.availableSlots.reduce((acc, s) => {
    const [sh, sm] = s.start.split(":").map(Number);
    const [eh, em] = s.end.split(":").map(Number);
    return acc + (eh * 60 + em - (sh * 60 + sm));
  }, 0);
}

function buildReserveUrl(
  room: RoomAvailability,
  preferredStartTime: string
): string {
  if (room.roomId === null) {
    return room.reserveUrl;
  }

  const hasPreferredStart = room.availableSlots.some(
    (slot) => slot.start === preferredStartTime
  );
  const chosenStart =
    hasPreferredStart && preferredStartTime
      ? preferredStartTime
      : room.availableSlots[0]?.start;

  if (!chosenStart) {
    return `https://umn.libcal.com/space/${room.roomId}`;
  }

  const url = new URL(`https://umn.libcal.com/space/${room.roomId}`);
  url.searchParams.set("start", `${room.date}T${chosenStart}:00`);

  return url.toString();
}

export default function RoomCard({
  room,
  preferredStartTime,
}: RoomCardProps) {
  const totalMin = totalAvailableMinutes(room);
  const hours = Math.floor(totalMin / 60);
  const mins = totalMin % 60;
  const reserveUrl = buildReserveUrl(room, preferredStartTime);

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-4 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="min-w-0">
          <h3 className="font-semibold text-gray-900 truncate">
            {room.roomName}
          </h3>
          <div className="flex flex-wrap items-center gap-2 mt-1">
            <span
              className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${
                LIBRARY_COLORS[room.libraryId] || "bg-gray-100 text-gray-800"
              }`}
            >
              {room.libraryName.replace(" Library", "")}
            </span>
            {room.floor && (
              <span className="text-xs text-gray-500">
                {room.floor === "B" ? "Basement" : `Floor ${room.floor}`}
              </span>
            )}
            <span className="text-xs text-gray-500">
              Cap: {room.capacity}
            </span>
          </div>
        </div>
        <a
          href={reserveUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="shrink-0 bg-[#7A0019] hover:bg-[#5a0013] text-white text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors"
        >
          Reserve
        </a>
      </div>

      <div className="mb-2">
        <div className="flex items-center justify-between mb-1">
          <span className="text-xs font-medium text-gray-500">
            Available Slots
          </span>
          <span className="text-xs text-gray-400">
            {hours > 0 && `${hours}h `}
            {mins > 0 && `${mins}m `}
            total
          </span>
        </div>
        <TimeSlotBar slots={room.availableSlots} />
      </div>

      {room.description && (
        <p className="text-xs text-gray-400 mt-2 line-clamp-2">
          {room.description}
        </p>
      )}
    </div>
  );
}
