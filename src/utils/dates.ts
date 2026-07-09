export function formatDisplayDate(iso: string) {
  return new Date(`${iso}T12:00:00`).toLocaleDateString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric"
  });
}

export function todayIso() {
  return new Date().toISOString().slice(0, 10);
}
