/** Human-friendly closing time: relative when near, absolute date otherwise. */
export function formatCloses(iso: string): string {
  const d = new Date(iso);
  const now = Date.now();
  const diffMs = d.getTime() - now;
  const absMs = Math.abs(diffMs);
  const hour = 3600 * 1000;
  const day = 24 * hour;

  if (diffMs > 0 && absMs < day) {
    const hours = Math.max(1, Math.round(diffMs / hour));
    return `in ${hours}h`;
  }
  if (diffMs > 0 && absMs < 7 * day) {
    const days = Math.round(diffMs / day);
    return `in ${days}d`;
  }
  return d.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: absMs > 300 * day ? "numeric" : undefined,
  });
}

export function formatDate(iso: string | null): string {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}
