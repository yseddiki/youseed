/** From 15 November to 31 December: the holiday season. Decide it after mount: prerendered pages never depend on the build date. */
export function inSeason(now: Date): boolean {
  const month = now.getMonth()
  return month === 11 || (month === 10 && now.getDate() >= 15)
}
