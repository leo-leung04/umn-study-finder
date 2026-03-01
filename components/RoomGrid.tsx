"use client";

import { RoomAvailability } from "@/lib/types";
import RoomCard from "./RoomCard";

interface RoomGridProps {
  rooms: RoomAvailability[];
  loading: boolean;
  searched: boolean;
  preferredStartTime: string;
}

export default function RoomGrid({
  rooms,
  loading,
  searched,
  preferredStartTime,
}: RoomGridProps) {
  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <svg
          className="animate-spin h-8 w-8 text-[#7A0019] mb-4"
          viewBox="0 0 24 24"
          fill="none"
        >
          <circle
            className="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="4"
          />
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
          />
        </svg>
        <p className="text-gray-500">
          Fetching availability across all libraries...
        </p>
      </div>
    );
  }

  if (!searched) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <div className="text-5xl mb-4">📚</div>
        <h3 className="text-lg font-semibold text-gray-700 mb-2">
          Find Your Study Space
        </h3>
        <p className="text-gray-500 max-w-md">
          Set your filters and click &quot;Search Availability&quot; to see
          available study rooms across all UMN libraries.
        </p>
      </div>
    );
  }

  if (rooms.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <div className="text-5xl mb-4">😔</div>
        <h3 className="text-lg font-semibold text-gray-700 mb-2">
          No Rooms Available
        </h3>
        <p className="text-gray-500 max-w-md">
          Try adjusting your filters &mdash; different date, time range,
          or capacity &mdash; to find available spaces.
        </p>
      </div>
    );
  }

  return (
    <div>
      <p className="text-sm text-gray-500 mb-4">
        {rooms.length} room{rooms.length !== 1 && "s"} with availability
      </p>
      <div className="grid gap-4 sm:grid-cols-1 lg:grid-cols-2">
        {rooms.map((room, i) => (
          <RoomCard
            key={`${room.libraryId}-${room.roomName}-${i}`}
            room={room}
            preferredStartTime={preferredStartTime}
          />
        ))}
      </div>
    </div>
  );
}
