import { test } from "node:test";
import assert from "node:assert/strict";
import { due, stage, streak, progress, monday, shift } from "../lib/growth.ts";
const h = {
  id: "reading",
  deleted: null,
  schedules: [{ since: "2026-01-01", target: 1, days: [0, 2, 4] }],
  records: ["2026-01-02", "2026-01-05", "2026-01-07"].map((date) => ({ date })),
};
test("scheduled streaks tolerate weekends, reset after missed days and preserve best", () => {
  assert.equal(due(h, "2026-01-03"), false);
  assert.deepEqual(streak([h], "2026-01-09"), { current: 3, best: 3 });
  assert.deepEqual(streak([h], "2026-01-10"), { current: 0, best: 3 });
  assert.equal(progress([h], { week: "2026-01-05", habitId: null }), 2);
  assert.equal(monday("2026-01-01"), "2025-12-29");
  assert.equal(shift("2024-02-28", 1), "2024-02-29");
});
test("six stages and bounded watering", () => {
  assert.deepEqual(
    [0, 1, 3, 6, 10, 15].map((n) => stage(n, 0)),
    [0, 1, 2, 3, 4, 5],
  );
  assert.equal(stage(0, 100), 0);
  assert.equal(stage(2, 2), 2);
});
