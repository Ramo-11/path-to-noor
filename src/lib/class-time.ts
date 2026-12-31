interface ClassSlot {
  startTime: string;
  durationMinutes: number;
  timeZone: string;
}

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function wallClock(at: number, timeZone: string) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hourCycle: "h23",
    weekday: "short",
    year: "numeric",
    month: "numeric",
    day: "numeric",
    hour: "numeric",
    minute: "numeric",
    second: "numeric",
  }).formatToParts(at);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  const num = (type: string) => Number(get(type));
  return {
    weekday: WEEKDAYS.indexOf(get("weekday")),
    year: num("year"),
    month: num("month"),
    day: num("day"),
    asUtc: Date.UTC(num("year"), num("month") - 1, num("day"), num("hour"), num("minute"), num("second")),
  };
}

function toInstant(wallUtc: number, timeZone: string): number {
  const offset = (at: number) => wallClock(at, timeZone).asUtc - Math.floor(at / 1000) * 1000;
  const guess = wallUtc - offset(wallUtc);
  return wallUtc - offset(guess);
}

export function isTimeZone(value: string): boolean {
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: value });
    return value !== "";
  } catch {
    return false;
  }
}

export function nextSundayClass(slot: ClassSlot, now: number): { start: number; end: number } {
  const [hour, minute] = slot.startTime.split(":").map(Number);
  const today = wallClock(now, slot.timeZone);
  const at = (days: number) => {
    const start = toInstant(
      Date.UTC(today.year, today.month - 1, today.day + days, hour, minute),
      slot.timeZone
    );
    return { start, end: start + slot.durationMinutes * 60_000 };
  };
  const days = (7 - today.weekday) % 7;
  const coming = at(days);
  return coming.end > now ? coming : at(days + 7);
}

export function classHours(slot: ClassSlot, locale: string): { start: string; end: string; zone: string } {
  const { start, end } = nextSundayClass(slot, Date.now());
  const clock = new Intl.DateTimeFormat(locale, {
    hour: "numeric",
    minute: "2-digit",
    timeZone: slot.timeZone,
  });
  const zone = new Intl.DateTimeFormat(locale, { timeZone: slot.timeZone, timeZoneName: "longGeneric" })
    .formatToParts(start)
    .find((part) => part.type === "timeZoneName")?.value;
  return { start: clock.format(start), end: clock.format(end), zone: zone ?? slot.timeZone };
}
