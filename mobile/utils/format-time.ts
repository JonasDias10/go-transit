import { Nullable } from "@/types/app"

export const formatSeconds = (seconds: number): string => {
  if (seconds <= 0) return "0s"

  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)
  const leftSeconds = seconds % 60

  const formattedHours = hours > 0 ? `${hours}h ` : ""
  const formattedMinutes = minutes > 0 ? `${minutes}m ` : ""
  const formattedSeconds = leftSeconds > 0 ? `${leftSeconds.toFixed(0)}s` : ""

  return `${formattedHours}${formattedMinutes}${formattedSeconds}`.trim()
}

export const fTime = (time: Nullable<string>): string => {
  if (!time) return "Indisponível"

  const [hour, minute] = time.split(":")

  return `${hour}:${minute}`
}
