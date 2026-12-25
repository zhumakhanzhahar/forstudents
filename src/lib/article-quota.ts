export function getCurrentArticleUsage(
  used: number | null | undefined,
  resetAt: string | null | undefined,
  now = Date.now(),
): number {
  if (resetAt) {
    const resetTimestamp = Date.parse(resetAt)
    if (Number.isFinite(resetTimestamp) && resetTimestamp <= now) return 0
  }

  return used ?? 0
}
