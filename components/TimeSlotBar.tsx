"use client";

import { TimeSlot } from "@/lib/types";

interface TimeSlotBarProps {
  slots: TimeSlot[];
}

function timeToMinutes(t: string): number {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
}

function formatTime(t: string): string {
  const [h, m] = t.split(":").map(Number);
  const period = h >= 12 ? "PM" : "AM";
  const displayH = h === 0 ? 12 : h > 12 ? h - 12 : h;
  return `${displayH}:${m.toString().padStart(2, "0")}${period}`;
}

function mergeConsecutiveSlots(slots: TimeSlot[]): TimeSlot[] {
  if (slots.length === 0) return [];
  const sorted = [...slots].sort(
    (a, b) => timeToMinutes(a.start) - timeToMinutes(b.start)
  );
  const merged: TimeSlot[] = [{ ...sorted[0] }];
  for (let i = 1; i < sorted.length; i++) {
    const prev = merged[merged.length - 1];
    if (sorted[i].start === prev.end) {
      prev.end = sorted[i].end;
    } else {
      merged.push({ ...sorted[i] });
    }
  }
  return merged;
}

export default function TimeSlotBar({ slots }: TimeSlotBarProps) {
  const merged = mergeConsecutiveSlots(slots);

  if (merged.length === 0) {
    return (
      <p className="text-sm text-gray-400 italic">No available slots</p>
    );
  }

  return (
    <div className="flex flex-wrap gap-1.5">
      {merged.map((slot, i) => {
        const duration = timeToMinutes(slot.end) - timeToMinutes(slot.start);
        const isLong = duration >= 60;
        return (
          <span
            key={i}
            className={`inline-flex items-center px-2 py-1 rounded text-xs font-medium ${
              isLong
                ? "bg-emerald-100 text-emerald-800 border border-emerald-200"
                : "bg-amber-50 text-amber-800 border border-amber-200"
            }`}
            title={`${duration} min available`}
          >
            {formatTime(slot.start)} – {formatTime(slot.end)}
            {isLong && (
              <span className="ml-1 text-[10px] opacity-70">
                ({duration}m)
              </span>
            )}
          </span>
        );
      })}
    </div>
  );
}
