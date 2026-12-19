import test from "node:test";
import assert from "node:assert/strict";
const origin = process.env.TEST_URL || "http://localhost:3000";
const password = "test-password-" + crypto.randomUUID();
function client() {
  let cookie = "";
  const email = crypto.randomUUID() + "@example.com";
  return async (action, data = {}, error = false) => {
    const r = await fetch(origin + "/api", {
      method: "POST",
      headers: { origin, cookie, "content-type": "application/json" },
      body: JSON.stringify({ action, email, password, ...data }),
    });
    const body = await r.json();
    if (r.headers.get("set-cookie"))
      cookie = r.headers.get("set-cookie").split(";")[0];
    assert.equal(r.ok, !error, action + " " + body.error);
    return body;
  };
}
test(
  "accounts, history, garden and rewards",
  { skip: process.env.TEST_DB !== "yes" },
  async () => {
    const a = client(),
      b = client();
    await a("load", {}, true);
    for (const c of [a, b])
      await c("register", { name: "Test", zone: "Asia/Kolkata" });
    await a("logout");
    await a("login");
    const habit = {
      title: "Reading",
      days: [0, 1, 2, 3, 4, 5, 6],
      target: 1,
      flower: "Daisy",
      description: "",
      category: "Education",
      icon: "Book",
      color: "#ffeeaa",
    };
    const {
      habits: [{ id }],
    } = await a("habit", habit);
    assert.equal(
      (await a("habit", { ...habit, id, title: "Books" })).habits[0].title,
      "Books",
    );
    await b("complete", { id }, true);
    await b("delete", { id }, true);
    await a("challenge", { title: "First", target: 1, habitId: id });
    const u = await a("complete", { id });
    assert.deepEqual(
      [u.count, u.current, u.best, u.xp, u.balance, u.badges.length],
      [1, 1, 1, 85, 2, 1],
    );
    assert(u.challenges.some((x) => x.earned));
    assert.equal(u.habits[0].records[0].date, u.today);
    await a("complete", { id }, true);
    assert.equal((await a("water", { id })).balance, 1);
    await a("water", { id }, true);
    assert.equal((await a("load")).xp, 85);
    const undo = await a("undo", { id });
    assert.deepEqual([undo.balance, undo.count, undo.xp], [0, 0, 0]);
    const note = {
      title: "A day",
      content: "private",
      date: u.today,
      mood: "Calm",
    };
    const j = (await a("journal", note)).journal[0].id;
    await b("journal", { ...note, id: j }, true);
    assert.equal((await b("load")).journal.length, 0);
    assert.equal(
      (await a("journal", { ...note, id: j, title: "New" })).journal[0].title,
      "New",
    );
    await a("removeEntry", { id: j });
    await a("focus", { minutes: 25, mode: 0, run: crypto.randomUUID() });
    assert.equal((await a("load")).focus.length, 1);
    assert((await a("delete", { id })).habits[0].deleted);
  },
);
