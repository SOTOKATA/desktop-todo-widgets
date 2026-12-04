export function getTaskTime(startsAt?: string | null): number {
  const match = startsAt?.match(/^\s*(\d{1,2}):(\d{2})\b/)

  if (!match) return Infinity

  const hours = Number(match[1])
  const minutes = Number(match[2])

  if (hours > 23 || minutes > 59) return Infinity

  return hours * 60 + minutes
}
