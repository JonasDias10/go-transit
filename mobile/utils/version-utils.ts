export const isVersionOutdated = (currentVersion: string, minimumVersion: string): boolean => {
  const current = currentVersion.split(".").map(Number)
  const minimum = minimumVersion.split(".").map(Number)

  for (let i = 0; i < Math.max(current.length, minimum.length); i++) {
    const currentPart = current[i] ?? 0
    const minimumPart = minimum[i] ?? 0

    if (currentPart !== minimumPart) return currentPart < minimumPart
  }

  return false
}
