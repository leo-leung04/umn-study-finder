"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import FilterPanel from "@/components/FilterPanel";
import RoomGrid from "@/components/RoomGrid";
import { Filters, RoomAvailability } from "@/lib/types";
import { findNearestLibrary } from "@/lib/rooms";

function todayStr(): string {
  return new Date().toISOString().split("T")[0];
}

export default function Home() {
  const [filters, setFilters] = useState<Filters>({
    libraries: [],
    date: todayStr(),
    startTime: "",
    endTime: "",
    minCapacity: 0,
    floor: "",
  });

  const [rooms, setRooms] = useState<RoomAvailability[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const geolocationAttemptedRef = useRef(false);
  const userChangedLibrariesRef = useRef(false);

  const availableFloors = Array.from(
    new Set(rooms.map((r) => r.floor).filter(Boolean))
  ).sort((a, b) => {
    if (a === "B") return -1;
    if (b === "B") return 1;
    return a.localeCompare(b, undefined, { numeric: true });
  });

  const handleSearch = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      params.set("date", filters.date);
      if (filters.libraries.length > 0) {
        params.set("libraries", filters.libraries.join(","));
      }
      if (filters.minCapacity > 0) {
        params.set("minCapacity", filters.minCapacity.toString());
      }
      if (filters.floor) {
        params.set("floor", filters.floor);
      }
      if (filters.startTime && filters.endTime) {
        params.set("startTime", filters.startTime);
        params.set("endTime", filters.endTime);
      }

      const res = await fetch(`/api/availability?${params.toString()}`);
      if (!res.ok) throw new Error("Failed to fetch availability");
      const data = await res.json();
      setRooms(data.rooms || []);
      setSearched(true);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "An unexpected error occurred"
      );
      setRooms([]);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  const handleFiltersChange = useCallback(
    (nextFilters: Filters) => {
      const previousLibraries = filters.libraries.join(",");
      const nextLibraries = nextFilters.libraries.join(",");

      if (previousLibraries !== nextLibraries) {
        userChangedLibrariesRef.current = true;
      }

      setFilters(nextFilters);
    },
    [filters]
  );

  useEffect(() => {
    if (geolocationAttemptedRef.current) {
      return;
    }

    geolocationAttemptedRef.current = true;

    if (
      typeof navigator === "undefined" ||
      !("geolocation" in navigator)
    ) {
      return;
    }

    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        if (userChangedLibrariesRef.current) {
          return;
        }

        const nearestLibrary = findNearestLibrary(
          coords.latitude,
          coords.longitude
        );
        if (!nearestLibrary) {
          return;
        }

        setFilters((current) => {
          if (
            userChangedLibrariesRef.current ||
            current.libraries.length > 0
          ) {
            return current;
          }

          return {
            ...current,
            libraries: [nearestLibrary.id],
          };
        });
      },
      () => {},
      {
        maximumAge: 5 * 60 * 1000,
        timeout: 10000,
      }
    );
  }, []);

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="bg-[#7A0019] text-white">
        <div className="max-w-7xl mx-auto px-4 py-6 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <svg
              className="h-8 w-8 text-[#FFCC33]"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 6.042A8.967 8.967 0 006 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 016 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 016-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0018 18a8.967 8.967 0 00-6 2.292m0-14.25v14.25"
              />
            </svg>
            <div>
              <h1 className="text-2xl font-bold">
                UMN Study Space Finder
              </h1>
              <p className="text-sm text-white/80">
                Find available study rooms across all University of Minnesota
                libraries
              </p>
            </div>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="max-w-7xl mx-auto px-4 py-6 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row gap-6">
          {/* Sidebar filters */}
          <aside className="lg:w-80 shrink-0">
            <div className="lg:sticky lg:top-6">
              <FilterPanel
                filters={filters}
                onChange={handleFiltersChange}
                onSearch={handleSearch}
                loading={loading}
                availableFloors={availableFloors}
              />
              <p className="text-xs text-gray-400 mt-3 px-1">
                Data sourced from{" "}
                <a
                  href="https://umn.libcal.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline hover:text-gray-600"
                >
                  UMN LibCal
                </a>
                . Availability may change — click Reserve to confirm on
                the official site.
              </p>
            </div>
          </aside>

          {/* Results */}
          <section className="flex-1 min-w-0">
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-4 mb-4">
                <p className="font-medium">Error</p>
                <p className="text-sm">{error}</p>
              </div>
            )}
            <RoomGrid
              rooms={rooms}
              loading={loading}
              searched={searched}
              preferredStartTime={filters.startTime}
            />
          </section>
        </div>
      </main>
    </div>
  );
}
