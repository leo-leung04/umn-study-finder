import * as cheerio from "cheerio";
import { LibraryLocation, RoomAvailability, TimeSlot } from "./types";
import { extractFloor, extractBuilding } from "./rooms";

function formatTimeFromDatetime(datetime: string): string {
  const match = datetime.match(/(\d{2}):(\d{2}):\d{2}$/);
  if (!match) return "";
  return `${match[1]}:${match[2]}`;
}

const cache = new Map<string, { data: RoomAvailability[]; ts: number }>();
const CACHE_TTL = 5 * 60 * 1000;

export async function fetchLibraryAvailability(
  library: LibraryLocation,
  date: string
): Promise<RoomAvailability[]> {
  const cacheKey = `${library.id}:${date}`;
  const cached = cache.get(cacheKey);
  if (cached && Date.now() - cached.ts < CACHE_TTL) {
    return cached.data;
  }

  const url = `https://umn.libcal.com/r/accessible/availability?lid=${library.lid}&gid=${library.gid}&date=${date}&cap=0`;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);
  let res: Response;
  try {
    res = await fetch(url, {
      headers: {
        "User-Agent": "UMN-StudySpace-Finder/1.0",
        Accept: "text/html",
      },
      signal: controller.signal,
    });
  } catch (err) {
    console.error(`Fetch error for ${library.name}:`, err);
    return [];
  } finally {
    clearTimeout(timeout);
  }

  if (!res.ok) {
    console.error(
      `Failed to fetch ${library.name}: ${res.status} ${res.statusText}`
    );
    return [];
  }

  const html = await res.text();
  const rooms = parseAvailabilityHtml(html, library, date);
  cache.set(cacheKey, { data: rooms, ts: Date.now() });
  return rooms;
}

function parseAvailabilityHtml(
  html: string,
  library: LibraryLocation,
  date: string
): RoomAvailability[] {
  const $ = cheerio.load(html);
  const rooms: RoomAvailability[] = [];

  $("h2.panel-title").each((_, heading) => {
    const headingEl = $(heading);

    const roomName = headingEl.contents().first().text().trim();
    if (!roomName) return;

    const capSpan = headingEl.find(".s-lc-eqw-rcap");
    const capText = capSpan.text().replace(/Capacity/i, "").trim();
    const capacity = parseInt(capText, 10) || 0;

    const panelBody = headingEl.closest(".panel").find(".panel-body");
    const panelBodyId = panelBody.attr("id") || "";
    const roomIdMatch = panelBodyId.match(/^slots-(\d+)$/);
    let roomId = roomIdMatch ? parseInt(roomIdMatch[1], 10) : null;

    let description = "";
    const descP = panelBody.children("p").first();
    if (descP.length) {
      description = descP.text().trim();
    }

    const slots: TimeSlot[] = [];
    panelBody.find("input.booking-checkbox").each((_, input) => {
      const el = $(input);
      if (roomId === null) {
        const slotRoomId = parseInt(el.attr("data-eid") || "", 10);
        if (!Number.isNaN(slotRoomId)) {
          roomId = slotRoomId;
        }
      }

      const startStr = el.attr("data-start") || "";
      const endStr = el.attr("data-end") || "";
      const start = formatTimeFromDatetime(startStr);
      const end = formatTimeFromDatetime(endStr);
      if (start && end) {
        slots.push({ start, end });
      }
    });

    rooms.push({
      roomName,
      roomId,
      libraryId: library.id,
      libraryName: library.name,
      capacity,
      floor: extractFloor(roomName),
      building: extractBuilding(roomName),
      description,
      date,
      availableSlots: slots,
      reserveUrl: library.reserveUrl,
    });
  });

  return rooms;
}

export async function fetchAllAvailability(
  libraries: LibraryLocation[],
  date: string
): Promise<RoomAvailability[]> {
  const results = await Promise.all(
    libraries.map((lib) => fetchLibraryAvailability(lib, date))
  );
  return results.flat();
}
