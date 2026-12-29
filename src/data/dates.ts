/** Lokalna data w formacie RRRR-MM-DD. Daty w tym formacie można porównywać jak tekst. */
export function toDateKey(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}
