"use client";

import { useRef } from "react";
import { LIBRARIES } from "@/lib/rooms";
import { Filters } from "@/lib/types";

interface FilterPanelProps {
  filters: Filters;
  onChange: (filters: Filters) => void;
  onSearch: () => void;
  loading: boolean;
  availableFloors: string[];
}

function todayDate(): Date {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

function formatDateStr(d: Date): string {
  return d.toISOString().split("T")[0];
}

function buildNext14Days(): {
  date: Date;
  dayNum: number;
  weekday: string;
  monthLabel: string;
  isToday: boolean;
}[] {
  const today = todayDate();
  const weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const months = [
    "Jan", "Feb", "Mar", "Apr", "May", "Jun",
    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
  ];
  const days = [];
  for (let i = 0; i < 14; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() + i);
    days.push({
      date: d,
      dayNum: d.getDate(),
      weekday: i === 0 ? "Today" : weekdays[d.getDay()],
      monthLabel: d.getDate() === 1 || i === 0 ? months[d.getMonth()] : "",
      isToday: i === 0,
    });
  }
  return days;
}

const TIME_PRESETS = [
  { label: "Morning", sub: "8am–12pm", start: "08:00", end: "12:00" },
  { label: "Afternoon", sub: "12–5pm", start: "12:00", end: "17:00" },
  { label: "Evening", sub: "5–9pm", start: "17:00", end: "21:00" },
  { label: "Night", sub: "9pm–12am", start: "21:00", end: "23:59" },
];

function buildTimeOptions(): { value: string; label: string }[] {
  const opts: { value: string; label: string }[] = [];
  for (let h = 7; h < 24; h++) {
    for (const m of [0, 30]) {
      const val = `${h.toString().padStart(2, "0")}:${m.toString().padStart(2, "0")}`;
      const period = h >= 12 ? "PM" : "AM";
      const displayH = h === 0 ? 12 : h > 12 ? h - 12 : h;
      const displayM = m === 0 ? "" : ":30";
      opts.push({ value: val, label: `${displayH}${displayM} ${period}` });
    }
  }
  opts.push({ value: "23:59", label: "12 AM" });
  return opts;
}

const TIME_OPTIONS = buildTimeOptions();

const CAPACITY_OPTIONS = [
  { label: "Any", value: 0 },
  { label: "1–4", value: 1 },
  { label: "5–8", value: 5 },
  { label: "9+", value: 9 },
];

export default function FilterPanel({
  filters,
  onChange,
  onSearch,
  loading,
  availableFloors,
}: FilterPanelProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const days = buildNext14Days();

  const toggleLibrary = (id: string) => {
    const current = filters.libraries;
    const updated = current.includes(id)
      ? current.filter((l) => l !== id)
      : [...current, id];
    onChange({ ...filters, libraries: updated });
  };

  const activePreset = TIME_PRESETS.find(
    (p) => p.start === filters.startTime && p.end === filters.endTime
  );

  const applyPreset = (preset: (typeof TIME_PRESETS)[number]) => {
    if (activePreset === preset) {
      onChange({ ...filters, startTime: "", endTime: "" });
    } else {
      onChange({ ...filters, startTime: preset.start, endTime: preset.end });
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 space-y-5 min-w-0 overflow-hidden">
      <h2 className="text-lg font-semibold text-gray-900">Filters</h2>

      {/* Libraries */}
      <fieldset>
        <legend className="text-sm font-medium text-gray-700 mb-2">
          Library
        </legend>
        <div className="flex flex-wrap gap-2">
          {LIBRARIES.map((lib) => {
            const active = filters.libraries.includes(lib.id);
            return (
              <button
                key={lib.id}
                onClick={() => toggleLibrary(lib.id)}
                className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
                  active
                    ? "bg-[#7A0019] text-white"
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
              >
                {lib.name.replace(" Library", "")}
              </button>
            );
          })}
          {filters.libraries.length > 0 && (
            <button
              onClick={() => onChange({ ...filters, libraries: [] })}
              className="px-3 py-1.5 rounded-full text-sm font-medium text-gray-500 hover:text-gray-700 underline"
            >
              Clear
            </button>
          )}
        </div>
        <p className="text-xs text-gray-500 mt-1">
          {filters.libraries.length === 0
            ? "All libraries selected"
            : `${filters.libraries.length} selected`}
        </p>
      </fieldset>

      {/* Date - scrollable chips */}
      <fieldset className="min-w-0">
        <legend className="text-sm font-medium text-gray-700 mb-2">
          Date
        </legend>
        <div
          ref={scrollRef}
          className="flex gap-1 overflow-x-auto pb-1 scrollbar-hide"
        >
          {days.map((day) => {
            const dateStr = formatDateStr(day.date);
            const active = filters.date === dateStr;
            const isWeekend =
              day.date.getDay() === 0 || day.date.getDay() === 6;
            return (
              <button
                key={dateStr}
                onClick={() => onChange({ ...filters, date: dateStr })}
                className={`flex flex-col items-center w-10 shrink-0 py-1.5 rounded-lg text-center transition-all ${
                  active
                    ? "bg-[#7A0019] text-white shadow-md"
                    : isWeekend
                      ? "bg-amber-50 text-gray-700 hover:bg-amber-100"
                      : "text-gray-700 hover:bg-gray-100"
                }`}
              >
                {day.monthLabel && (
                  <span
                    className={`text-[9px] font-medium leading-none ${active ? "text-white/70" : "text-gray-400"}`}
                  >
                    {day.monthLabel}
                  </span>
                )}
                <span
                  className={`text-base font-bold leading-tight ${active ? "text-white" : ""}`}
                >
                  {day.dayNum}
                </span>
                <span
                  className={`text-[10px] leading-none ${
                    active
                      ? "text-white/80"
                      : day.isToday
                        ? "text-[#7A0019] font-semibold"
                        : "text-gray-400"
                  }`}
                >
                  {day.weekday}
                </span>
              </button>
            );
          })}
        </div>
      </fieldset>

      {/* Time - presets + custom */}
      <fieldset>
        <legend className="text-sm font-medium text-gray-700 mb-2">
          Time Range
        </legend>
        <div className="grid grid-cols-4 gap-1.5 mb-3">
          {TIME_PRESETS.map((preset) => {
            const active = activePreset === preset;
            return (
              <button
                key={preset.label}
                onClick={() => applyPreset(preset)}
                className={`flex flex-col items-center px-1 py-2 rounded-lg text-center transition-all ${
                  active
                    ? "bg-[#7A0019] text-white shadow-md"
                    : "bg-gray-50 text-gray-700 hover:bg-gray-100 border border-gray-200"
                }`}
              >
                <span className="text-xs font-semibold">{preset.label}</span>
                <span
                  className={`text-[10px] mt-0.5 ${active ? "text-white/70" : "text-gray-400"}`}
                >
                  {preset.sub}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <select
            value={filters.startTime}
            onChange={(e) =>
              onChange({ ...filters, startTime: e.target.value })
            }
            className="flex-1 rounded-lg border border-gray-300 px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#7A0019] focus:border-transparent"
          >
            <option value="">From</option>
            {TIME_OPTIONS.map((t) => (
              <option key={`s-${t.value}`} value={t.value}>
                {t.label}
              </option>
            ))}
          </select>
          <span className="text-gray-400 text-sm">–</span>
          <select
            value={filters.endTime}
            onChange={(e) =>
              onChange({ ...filters, endTime: e.target.value })
            }
            className="flex-1 rounded-lg border border-gray-300 px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#7A0019] focus:border-transparent"
          >
            <option value="">To</option>
            {TIME_OPTIONS.map((t) => (
              <option key={`e-${t.value}`} value={t.value}>
                {t.label}
              </option>
            ))}
          </select>
        </div>

        {(filters.startTime || filters.endTime) && (
          <button
            onClick={() =>
              onChange({ ...filters, startTime: "", endTime: "" })
            }
            className="text-xs text-gray-500 hover:text-gray-700 underline mt-1.5"
          >
            Clear time filter
          </button>
        )}
      </fieldset>

      {/* Capacity */}
      <fieldset>
        <legend className="text-sm font-medium text-gray-700 mb-2">
          Minimum Capacity
        </legend>
        <div className="flex gap-2">
          {CAPACITY_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              onClick={() =>
                onChange({ ...filters, minCapacity: opt.value })
              }
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                filters.minCapacity === opt.value
                  ? "bg-[#7A0019] text-white"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </fieldset>

      {/* Floor */}
      {availableFloors.length > 0 && (
        <div>
          <label
            htmlFor="floor"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            Floor
          </label>
          <select
            id="floor"
            value={filters.floor}
            onChange={(e) => onChange({ ...filters, floor: e.target.value })}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#7A0019] focus:border-transparent"
          >
            <option value="">All floors</option>
            {availableFloors.map((f) => (
              <option key={f} value={f}>
                {f === "B" ? "Basement" : `Floor ${f}`}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Search button */}
      <button
        onClick={onSearch}
        disabled={loading}
        className="w-full bg-[#7A0019] hover:bg-[#5a0013] disabled:bg-gray-400 text-white font-semibold py-2.5 px-4 rounded-lg transition-colors"
      >
        {loading ? (
          <span className="flex items-center justify-center gap-2">
            <svg
              className="animate-spin h-4 w-4"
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
            Loading...
          </span>
        ) : (
          "Search Availability"
        )}
      </button>
    </div>
  );
}

function formatTimeLabel(time: string): string {
  if (!time) return "";
  const [h, m] = time.split(":").map(Number);
  const period = h >= 12 ? "PM" : "AM";
  const displayH = h === 0 ? 12 : h > 12 ? h - 12 : h;
  return m === 0 ? `${displayH} ${period}` : `${displayH}:${m.toString().padStart(2, "0")} ${period}`;
}
