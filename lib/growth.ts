export const categories = [
  "Health",
  "Fitness",
  "Education",
  "Spirituality",
  "Productivity",
  "Personal Growth",
] as const;
export const species = ["Daisy", "Tulip", "Sunflower", "Cherry tree"] as const;
export const badges = [
  "First roots",
  "Seedling",
  "Bloom",
  "Garden master",
  "Legendary gardener",
];
export const milestones = [1, 3, 7, 30, 100];
export const stages = [
  "Seed",
  "Sprout",
  "Small plant",
  "Growing plant",
  "Mature plant",
  "Bloomed plant",
];
export const shift = (date: string, n: number) =>
  new Date(Date.parse(date) + 86400000 * n).toISOString().slice(0, 10);
export const weekday = (date: string) => (new Date(date).getUTCDay() + 6) % 7;
export const monday = (d: string) => shift(d, -weekday(d));
export const dates = (d: string, n: number) =>
  Array.from({ length: n }, (_, i) => shift(d, i));
export const todayIn = (timeZone: string) =>
  new Intl.DateTimeFormat("sv-SE", { timeZone }).format(new Date());
export type History = {
  id: string;
  deleted: string | null;
  schedules: { since: string; days: number[]; target: number }[];
  records: { date: string }[];
};
export function due(h: History, d: string) {
  const s = h.schedules.find((x) => x.since <= d);
  return !!s && (!h.deleted || d < h.deleted) && s.days.includes(weekday(d));
}
export const done = (h: History, d: string) =>
  h.records.some((r) => r.date === d);
export function streak(h: History[], today: string) {
  let current = 0,
    best = 0;
  const byDay = new Set(h.flatMap((x) => x.records.map((r) => r.date)));
  const start = [...byDay].sort()[0];
  for (let d = start; d && d <= today; d = shift(d, 1)) {
    if (byDay.has(d)) current++;
    else if (d < today && h.some((x) => due(x, d))) current = 0;
    best = Math.max(best, current);
  }
  return { current, best };
}
export function progress(
  h: History[],
  c: { week: string; habitId: string | null },
) {
  return h
    .filter((x) => !c.habitId || x.id === c.habitId)
    .reduce(
      (n, x) => n + x.records.filter((r) => monday(r.date) === c.week).length,
      0,
    );
}
export function stage(n: number, w: number) {
  return [1, 3, 6, 10, 15].filter((x) => n + Math.min(n, w) * 0.5 >= x).length;
}
