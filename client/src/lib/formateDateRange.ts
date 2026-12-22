
export function formatEventDateRange(
  startDate: string | null,
  endDate?: string | null
): string {
  if (!startDate) return "TBA";

  const start = new Date(`${startDate}T00:00:00`);
  if (Number.isNaN(start.getTime())) return startDate;

  if (!endDate) {
    return start.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  }

  const end = new Date(`${endDate}T00:00:00`);
  if (Number.isNaN(end.getTime())) return startDate;

  const sameYear = start.getFullYear() === end.getFullYear();
  const sameMonth = sameYear && start.getMonth() === end.getMonth();

  if (sameMonth) {
    const monthYear = end.toLocaleDateString("en-GB", {
      month: "short",
      year: "numeric",
    });
    return `${start.getDate()}–${end.getDate()} ${monthYear}`;
  }

  const startStr = start.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    ...(sameYear ? {} : { year: "numeric" }),
  });

  const endStr = end.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

  return `${startStr} – ${endStr}`;
}
