"use client";
import Link from "next/link";
import {
  useState,
  useEffect,
  useRef,
  type ReactNode,
  type FormEvent,
} from "react";
import { motion } from "framer-motion";
import {
  Sprout,
  ArrowRight,
  Sun,
  Moon,
  LayoutDashboard,
  ListChecks,
  TreeDeciduous,
  CalendarDays,
  ChartNoAxesCombined,
  Award,
  Trophy,
  BookOpen,
  Timer,
  Settings,
  LogOut,
  Bell,
  Menu,
  X,
  Plus,
  Check,
  Flame,
  Droplets,
  Star,
  Pencil,
  Trash2,
  Heart,
  Footprints,
  Leaf,
  Coffee,
  ChevronLeft,
  ChevronRight,
  Play,
  Pause,
  RotateCcw,
  Flower2,
  LockKeyhole,
} from "lucide-react";
import {
  BarChart,
  Bar,
  ResponsiveContainer,
  XAxis,
  YAxis,
  Tooltip,
  LineChart,
  Line,
  CartesianGrid,
} from "recharts";
import type { State } from "../lib/server";
import {
  categories,
  species,
  stages,
  stage,
  shift,
  dates,
  weekday,
  due,
  done,
  progress,
  milestones,
  badges,
} from "../lib/growth";
import { Plant, Scene } from "./art";
const menu = [
  ["dashboard", "Dashboard", LayoutDashboard],
  ["habits", "My Habits", ListChecks],
  ["garden", "My Garden", TreeDeciduous],
  ["calendar", "Calendar", CalendarDays],
  ["analytics", "Analytics", ChartNoAxesCombined],
  ["achievements", "Achievements", Award],
  ["challenges", "Weekly Challenges", Trophy],
  ["journal", "Journal", BookOpen],
  ["focus", "Focus Timer", Timer],
  ["settings", "Profile & Settings", Settings],
] as const;
const icons = {
  Book: BookOpen,
  Heart,
  Sun,
  Leaf,
  Run: Footprints,
  Cup: Coffee,
};
const weekdays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const modes = ["Focus", "Short break", "Long break"];
const quotes = [
  "Every leaf begins with one small choice.",
  "A little care today becomes tomorrow’s shade.",
  "Let small wins take root.",
  "Keep a pace you can return to.",
  "Make room for one good thing today.",
  "Your garden grows at your own pace.",
  "A fresh start fits inside a minute.",
  "Tend to the things you want to keep.",
  "Small steps make a well-worn path.",
];
const pct = (a: number, b: number) => (b ? Math.round((a / b) * 100) : 0);
const label = (
  d: string,
  options: Intl.DateTimeFormatOptions = { month: "short", day: "numeric" },
) => new Date(d).toLocaleDateString("en-US", { ...options, timeZone: "UTC" });
type Habit = State["habits"][number];
type Note = State["journal"][number];
type Fields = Record<string, unknown>;
async function request(action: string, data: Fields = {}) {
  const r = await fetch("/api", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action, ...data }),
  });
  const body = await r.json();
  if (!r.ok) {
    if (r.status === 401 && action !== "login") location.replace("/login");
    throw Error(body.error);
  }
  return body as State;
}
function Brand() {
  return (
    <Link prefetch={false} href="/" className="brand">
      <i>
        <Sprout size={26} />
      </i>
      HabitBloom
    </Link>
  );
}
function Meter({ value }: { value: number }) {
  return (
    <div className="meter">
      <div style={{ width: Math.min(value, 100) + "%" }} />
    </div>
  );
}
function Card({
  title,
  children,
  extra,
}: {
  title: string;
  children: ReactNode;
  extra?: ReactNode;
}) {
  return (
    <section className="card">
      <div className="row">
        <h2>{title}</h2>
        {extra}
      </div>
      {children}
    </section>
  );
}
function Welcome({ page }: { page: string }) {
  const [error, setError] = useState(""),
    [busy, setBusy] = useState(false),
    [sent, setSent] = useState(false);
  const titles: Record<string, string> = {
    register: "Create your garden",
    login: "Welcome back",
    forgot: "Forgot your password?",
    reset: "Choose a new password",
  };
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await request(page, {
        ...Object.fromEntries(new FormData(e.currentTarget)),
        zone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        token: location.hash.slice(1),
      });
      if (page === "forgot" || page === "reset") setSent(true);
      else location.replace("/dashboard");
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="welcome">
      <nav className="row">
        <Brand />
        <div className="flex gap-3 items-center">
          <Link prefetch={false} href="/login">
            Log in
          </Link>
          <Link prefetch={false} className="btn" href="/register">
            Get started <ArrowRight />
          </Link>
        </div>
      </nav>
      <main className="intro">
        <div>
          {!page ? (
            <>
              <span className="tag">
                <Sprout /> Your personal habit garden
              </span>
              <h1>
                Small habits.
                <br />
                <em>Big blooms.</em>
              </h1>
              <p>
                Build routines you love, one day at a time. Every check-in grows
                a plant in your own little garden.
              </p>
              <Link prefetch={false} className="btn large" href="/register">
                Start growing <ArrowRight />
              </Link>
            </>
          ) : (
            <form onSubmit={submit}>
              <h1>{titles[page]}</h1>
              {sent ? (
                <p role="status">
                  {page === "forgot"
                    ? "If your account exists, check your email for a reset link."
                    : "Password updated. You can sign in now."}
                </p>
              ) : (
                <>
                  {page === "register" && (
                    <label>
                      Your name
                      <input
                        name="name"
                        required
                        maxLength={64}
                        autoComplete="name"
                      />
                    </label>
                  )}
                  {page !== "reset" && (
                    <label>
                      Email
                      <input
                        type="email"
                        required
                        name="email"
                        autoComplete="email"
                      />
                    </label>
                  )}
                  {page !== "forgot" && (
                    <label>
                      Password
                      <input
                        name="password"
                        type="password"
                        autoComplete={
                          page === "login" ? "current-password" : "new-password"
                        }
                        minLength={10}
                        maxLength={72}
                        required
                        placeholder="At least 10 characters"
                      />
                    </label>
                  )}
                  {page === "login" && (
                    <Link prefetch={false} href="/forgot">
                      Forgot password?
                    </Link>
                  )}
                  {error && <p role="alert">{error}</p>}
                  <button disabled={busy}>
                    {busy
                      ? "Please wait…"
                      : page === "login"
                        ? "Log in"
                        : page === "forgot"
                          ? "Send reset link"
                          : page === "reset"
                            ? "Update password"
                            : "Create account"}{" "}
                    <ArrowRight />
                  </button>
                </>
              )}
              <Link
                prefetch={false}
                href={page === "login" ? "/register" : "/login"}
              >
                {page === "login"
                  ? "New here? Create an account"
                  : "Back to log in"}
              </Link>
            </form>
          )}
        </div>
        <div className="picture">
          <Scene />
          <span className="sticker">
            <Flower2 /> Grow at your own pace
          </span>
        </div>
      </main>
      {!page && (
        <div className="features">
          {[
            [
              ListChecks,
              "Build routines",
              "Pick the days and goals that fit your life.",
            ],
            [
              Sprout,
              "Grow a garden",
              "Earn drops and nurture a plant for every habit.",
            ],
            [
              ChartNoAxesCombined,
              "See your progress",
              "Explore streaks, milestones and weekly trends.",
            ],
          ].map(([Icon, t, p]) => (
            <article key={String(t)}>
              <i>
                <Icon />
              </i>
              <div>
                <h3>{String(t)}</h3>
                <p>{String(p)}</p>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
export default function App({
  page,
  publicView,
}: {
  page: string;
  publicView: boolean;
}) {
  return publicView ? (
    <Welcome key={page} page={page} />
  ) : (
    <Private key={page} page={page} />
  );
}
function Private({ page }: { page: string }) {
  const [u, set] = useState<State>(),
    [error, fail] = useState("");
  useEffect(() => {
    request("load")
      .then(set)
      .catch((e) => fail(e.message));
  }, []);
  if (!u)
    return (
      <main className="center">
        <Brand />
        {error ? (
          <>
            <p role="alert">{error}</p>
            <button onClick={() => location.reload()}>Retry</button>
          </>
        ) : (
          <p role="status">Opening your garden…</p>
        )}
      </main>
    );
  return <Dashboard page={page} u={u} set={set} />;
}
function Dashboard({
  page,
  u,
  set,
}: {
  page: string;
  u: State;
  set: (s: State) => void;
}) {
  const [drawer, open] = useState(false),
    [modal, show] = useState(""),
    [edit, select] = useState(""),
    [busy, wait] = useState(false),
    [error, fail] = useState(""),
    [toast, say] = useState(""),
    [water, splash] = useState("");
  const { today, week, habits, prefs } = u;
  const [day, pick] = useState(() => {
    const d = new URLSearchParams(location.search).get("day");
    if (
      d &&
      /^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(d) &&
      Number.isFinite(Date.parse(d))
    )
      return d;
    return today;
  });
  const active = habits.filter((h) => !h.deleted),
    list = active.filter((h) => due(h, today)),
    checked = list.filter((h) => done(h, today)).length,
    percent = pct(checked, list.length);
  const plants = active.map((h) => ({
    step: stage(
      h.records.length,
      u.ledger.filter((x) => x.amount < 0 && x.plantId === h.id).length,
    ),
    kind: h.plant?.species,
  }));
  const level = 1 + Math.floor(u.xp / 100);
  const alert = prefs.alerts && checked < list.length;
  const submitting = useRef(false);
  function dialog(name = "", id = "") {
    show(name);
    select(id);
    fail("");
    open(false);
  }
  async function send(action: string, data: Fields = {}, msg = "Saved") {
    if (submitting.current) return false;
    submitting.current = true;
    wait(true);
    fail("");
    try {
      const next = await request(action, data);
      if (action === "logout") {
        location.replace("/login");
        return true;
      }
      set(next);
      if (action === "water") {
        splash(String(data.id));
        setTimeout(() => splash(""), 2000);
      }
      if (action !== "focus") dialog();
      say(
        action === "complete"
          ? ["Lovely work", "Another leaf", "Keep growing"][next.count % 3] +
              "! +" +
              (next.xp - u.xp) +
              " XP · +2 drops"
          : msg,
      );
      return true;
    } catch (e) {
      fail((e as Error).message);
      return false;
    } finally {
      wait(false);
      submitting.current = false;
    }
  }
  useEffect(() => {
    const t = setTimeout(() => say(""), 3500);
    return () => clearTimeout(t);
  }, [toast, u]);
  useEffect(() => {
    const t = setInterval(() => {
      if (
        new Intl.DateTimeFormat("sv-SE", { timeZone: prefs.zone }).format(
          new Date(),
        ) !== today
      )
        location.reload();
    }, 30000);
    return () => clearInterval(t);
  }, [today, prefs.zone]);
  const timer = useClock(u, send);
  const habit = habits.find((h) => h.id === edit),
    note = u.journal.find((j) => j.id === edit);
  const add = (
    <button onClick={() => dialog("New habit")}>
      <Plus /> Add habit
    </button>
  );
  const stats = (days: string[]) =>
    days.map((date) => {
      const items = habits.filter((h) => due(h, date)),
        n = items.filter((h) => done(h, date)).length;
      return {
        date,
        name: label(date),
        scheduled: items.length,
        completed: n,
        rate: pct(n, items.length),
      };
    });
  const weekly = stats(dates(week, 7)),
    monthly = stats(dates(today.slice(0, 8) + "01", Number(today.slice(-2))));
  function ratio(data: typeof weekly) {
    return pct(
      data.reduce((n, d) => n + d.completed, 0),
      data.filter((d) => d.date <= today).reduce((n, d) => n + d.scheduled, 0),
    );
  }
  const panel = (
    <div className="metrics">
      {(
        [
          [
            Flame,
            "Current streak",
            u.current + (u.current === 1 ? " day" : " days"),
          ],
          [Star, "Total XP", u.xp + " XP"],
          [Droplets, "Water drops", u.balance],
          [Sprout, "Plants", active.length],
        ] as const
      ).map(([Icon, t, n]) => (
        <article key={t}>
          <i>
            <Icon />
          </i>
          <div>
            <small>{t}</small>
            <h2>{n}</h2>
          </div>
        </article>
      ))}
    </div>
  );
  function row(h: Habit, d = today) {
    const Icon = icons[h.icon as keyof typeof icons],
      ok = done(h, d),
      scheduled = due(h, d),
      target = h.schedules.find((s) => s.since <= d)?.target;
    return (
      <div className="item" key={h.id}>
        <i style={{ background: h.color }}>
          <Icon />
        </i>
        <div className="grow min-w-0">
          <h3 className={ok ? "strike" : ""}>{h.title}</h3>
          <small>
            {h.category} ·{" "}
            {target && target > 1 ? "Goal " + target + " · " : ""}
            {page === "habits"
              ? !h.schedules[0].days.length
                ? "Paused"
                : h.schedules[0].days.length === 7
                  ? "Daily"
                  : h.schedules[0].days.map((n) => weekdays[n]).join(", ")
              : ok
                ? "Completed"
                : d < today
                  ? "Missed"
                  : d > today
                    ? "Upcoming"
                    : "+10 XP"}
          </small>
          {page === "habits" && <p>{h.description}</p>}
        </div>
        {page === "habits" && (
          <>
            <button
              className="ghost"
              aria-label={"Edit " + h.title}
              onClick={() => dialog("Edit habit", h.id)}
            >
              <Pencil />
            </button>
            <button
              className="ghost"
              aria-label={"Delete " + h.title}
              onClick={() => {
                if (
                  confirm(
                    "Delete this habit and its plant? Past progress stays in your history.",
                  )
                )
                  send("delete", { id: h.id }, "Habit deleted");
              }}
            >
              <Trash2 />
            </button>
          </>
        )}
        {scheduled && d === today && !h.deleted && (
          <button
            className={"tick " + (ok ? "ok" : "")}
            aria-label={(ok ? "Undo " : "Complete ") + h.title}
            aria-pressed={ok}
            disabled={busy}
            onClick={() => {
              if (
                !ok ||
                u.balance >= 2 ||
                confirm(
                  "Undo will reverse the latest watering needed to cover the spent drops. Continue?",
                )
              )
                send(ok ? "undo" : "complete", { id: h.id }, "Check-in undone");
            }}
          >
            <Check />
          </button>
        )}
      </div>
    );
  }
  const empty = (
    <div className="center">
      <Sprout size={38} />
      <p>
        {active.length
          ? "No habits scheduled today."
          : "Plant your first habit to start growing."}
      </p>
      {add}
    </div>
  );
  const chart = (line = false) => (
    <div className="chart">
      <ResponsiveContainer width="100%" height="100%">
        {line ? (
          <LineChart data={monthly}>
            <CartesianGrid vertical={false} strokeDasharray="4 5" />
            <XAxis dataKey="name" minTickGap={18} />
            <YAxis width={30} allowDecimals={false} />
            <Tooltip />
            <Line
              type="monotone"
              dataKey="completed"
              stroke="#65ac78"
              strokeWidth={3}
            />
          </LineChart>
        ) : (
          <BarChart data={weekly.map((x, i) => ({ ...x, name: weekdays[i] }))}>
            <XAxis dataKey="name" tickLine={false} axisLine={false} />
            <YAxis width={24} allowDecimals={false} />
            <Tooltip />
            <Bar dataKey="scheduled" fill="#d3e7d7" radius={5} />
            <Bar dataKey="completed" fill="#418566" radius={5} />
          </BarChart>
        )}
      </ResponsiveContainer>
    </div>
  );
  const month = day.slice(0, 8) + "01",
    next = shift(month, 32).slice(0, 8) + "01";
  const heading = menu.find((x) => x[0] === page)?.[1];
  return (
    <div className={"shell " + (prefs.dark ? "dark" : "")}>
      {drawer && (
        <button
          className="shade"
          aria-label="Close navigation"
          onClick={() => open(false)}
        />
      )}
      <aside className={drawer ? "visible" : ""}>
        <Brand />
        <nav>
          {menu.map(([path, title, Icon]) => (
            <Link
              prefetch={false}
              key={path}
              href={"/" + path}
              className={page === path ? "active" : ""}
            >
              <Icon />
              {title}
            </Link>
          ))}
        </nav>
        <div className="mt-auto">
          <div className="row">
            <b>Level {level}</b>
            <small>{u.xp % 100} / 100 XP</small>
          </div>
          <Meter value={u.xp % 100} />
          <button className="ghost" onClick={() => send("logout")}>
            <LogOut /> Log out
          </button>
        </div>
      </aside>
      <main className="workspace">
        <header className="row">
          <button
            className="mobile ghost"
            aria-label="Menu"
            onClick={() => open(true)}
          >
            <Menu />
          </button>
          <span className="date">
            {label(today, { weekday: "long", month: "long", day: "numeric" })}
          </span>
          <div className="flex items-center gap-2 ml-auto">
            <button
              className="ghost"
              aria-label="Switch theme"
              onClick={() =>
                send(
                  "prefs",
                  { ...prefs, name: u.name, dark: !prefs.dark },
                  "Theme updated",
                )
              }
            >
              {prefs.dark ? <Sun /> : <Moon />}
            </button>
            <button
              aria-label="Notifications"
              className={
                "ghost " +
                (alert || u.notices.some((n) => !n.seen) ? "dot" : "")
              }
              onClick={() => dialog("Notifications")}
            >
              <Bell />
            </button>
            <Link
              prefetch={false}
              className="avatar"
              href="/settings"
              aria-label="Profile"
            >
              {u.name[0].toUpperCase()}
            </Link>
          </div>
        </header>
        <div className="row title">
          <h1>
            {page === "dashboard"
              ? "Hello, " + u.name.split(" ")[0] + "!"
              : heading}
          </h1>
          {["habits", "dashboard"].includes(page) && add}
          {page === "journal" && (
            <button onClick={() => dialog("New entry")}>
              <Plus /> New entry
            </button>
          )}
          {page === "challenges" && (
            <button onClick={() => dialog("New challenge")}>
              <Plus /> New challenge
            </button>
          )}
        </div>
        {page === "dashboard" && (
          <>
            <div className="banner">
              <div>
                <span className="tag">
                  <Leaf /> Daily inspiration
                </span>
                <h2>
                  {
                    quotes[
                      Math.floor(Date.parse(today) / 86400000) % quotes.length
                    ]
                  }
                </h2>
                <Link prefetch={false} href="/garden">
                  Visit my garden <ArrowRight />
                </Link>
              </div>
              <Scene
                theme={u.garden.theme}
                level={u.count}
                plants={plants}
                decor={u.garden.decor}
              />
            </div>
            {panel}
            <div className="cols">
              <Card
                title="Today’s habits"
                extra={
                  <Link prefetch={false} href="/habits">
                    View all →
                  </Link>
                }
              >
                <div className="row">
                  <small>
                    {checked} of {list.length} completed
                  </small>
                  <b>{percent}%</b>
                </div>
                <Meter value={percent} />
                {list.length ? list.map((h) => row(h)) : empty}
              </Card>
              <Card
                title="This week"
                extra={
                  <Link prefetch={false} href="/analytics">
                    {ratio(weekly)}% done
                  </Link>
                }
              >
                {chart()}
                <small>
                  Light green shows scheduled habits. Dark green shows
                  completions.
                </small>
              </Card>
            </div>
          </>
        )}
        {page === "habits" && (
          <Card title={"All habits · " + active.length}>
            {active.length ? active.map((h) => row(h)) : empty}
          </Card>
        )}
        {page === "garden" && (
          <>
            <div className="banner">
              <div>
                <span className="tag">
                  <Droplets /> {u.balance} drops
                </span>
                <h2>
                  {u.garden.theme} · Level {level}
                </h2>
                <p>
                  {u.count} check-ins · {active.length} plants
                </p>
                <button onClick={() => dialog("Customize garden")}>
                  Customize
                </button>
              </div>
              <Scene
                theme={u.garden.theme}
                level={u.count}
                plants={plants}
                decor={u.garden.decor}
              />
            </div>
            <p>
              Each check-in earns 2 drops. Water once per plant each day for a
              half-step boost. Growth pauses when you take a break.
            </p>
            <div className="tiles">
              {active.length
                ? active.map((h) => {
                    const w = u.ledger.filter(
                        (l) => l.plantId === h.id && l.amount < 0,
                      ),
                      wet = w.some((l) => l.date === today),
                      s = stage(h.records.length, w.length);
                    return (
                      <section className="card pot" key={h.id}>
                        <h2>{h.title}</h2>
                        <small>
                          {h.plant?.species} · {h.records.length} check-ins
                        </small>
                        <Plant step={s} kind={h.plant?.species} />
                        {water === h.id &&
                          [0, 1, 2, 3, 4].map((i) => (
                            <motion.span
                              className="rain"
                              key={i}
                              style={{ left: 30 + i * 10 + "%" }}
                              animate={{ y: [0, 110], opacity: [0, 1, 0] }}
                              transition={{ duration: 1, delay: i * 0.15 }}
                            >
                              <Droplets />
                            </motion.span>
                          ))}
                        <b>{stages[s]}</b>
                        <Meter value={s * 20} />
                        <button
                          disabled={wet || !u.balance || busy}
                          onClick={() =>
                            send("water", { id: h.id }, "Watered!")
                          }
                        >
                          <Droplets />
                          {wet ? "Watered today" : "Water · 1 drop"}
                        </button>
                      </section>
                    );
                  })
                : empty}
            </div>
            <Card title="Drop history">
              {!u.ledger.length && <p>Your first check-in will appear here.</p>}
              {u.ledger.map((l) => (
                <div key={l.id} className="item">
                  <Droplets />
                  <div className="grow">
                    {habits.find((h) => h.id === l.plantId)?.title}
                    <small>
                      {l.reason} · {l.date}
                    </small>
                  </div>
                  <b>
                    {l.amount > 0 ? "+" : ""}
                    {l.amount}
                  </b>
                </div>
              ))}
            </Card>
          </>
        )}
        {page === "calendar" && (
          <div className="cols">
            <Card
              title={label(month, { month: "long", year: "numeric" })}
              extra={
                <div className="flex">
                  <button
                    className="ghost"
                    aria-label="Previous month"
                    onClick={() => pick(shift(month, -1).slice(0, 8) + "01")}
                  >
                    <ChevronLeft />
                  </button>
                  <button
                    className="ghost"
                    aria-label="Next month"
                    onClick={() => pick(next)}
                  >
                    <ChevronRight />
                  </button>
                </div>
              }
            >
              <div className="calendar">
                {weekdays.map((x) => (
                  <small key={x}>{x}</small>
                ))}
                {Array.from({ length: weekday(month) }, (_, i) => (
                  <span key={i} />
                ))}
                {stats(dates(month, 31).filter((x) => x < next)).map((x) => (
                  <button
                    key={x.date}
                    aria-pressed={day === x.date}
                    onClick={() => pick(x.date)}
                    className={
                      !x.scheduled
                        ? ""
                        : x.rate === 100
                          ? "full"
                          : x.date < today
                            ? "miss"
                            : "soon"
                    }
                  >
                    {Number(x.date.slice(-2))}
                    {!!x.scheduled && (
                      <small>
                        {x.completed}/{x.scheduled}
                      </small>
                    )}
                  </button>
                ))}
              </div>
              <p>
                Green · complete &nbsp; Peach · missed or partial &nbsp; Blue ·
                scheduled
              </p>
              <button className="ghost" onClick={() => pick(today)}>
                Today
              </button>
            </Card>
            <Card title={label(day)}>
              {habits.filter((h) => due(h, day)).map((h) => row(h, day))}
              {!habits.some((h) => due(h, day)) && <p>No habits scheduled.</p>}
            </Card>
          </div>
        )}
        {page === "analytics" && (
          <>
            {panel}
            <div className="cols">
              <Card title="Week to date" extra={<b>{ratio(weekly)}%</b>}>
                {chart()}
                <small>Scheduled and completed habits</small>
              </Card>
              <Card title="Month to date" extra={<b>{ratio(monthly)}%</b>}>
                {chart(true)}
                <small>Daily completions</small>
              </Card>
              <Card title="Garden growth">
                <p>
                  {u.count} lifetime check-ins · {u.best} days longest streak
                </p>
                {!active.length && empty}
                {active.map((h) => {
                  const n = h.records.length,
                    v = pct(n, statsFor(h)),
                    s = stage(
                      n,
                      u.ledger.filter((l) => l.plantId === h.id && l.amount < 0)
                        .length,
                    );
                  return (
                    <div key={h.id}>
                      <div className="row">
                        <b>{h.title}</b>
                        <small>
                          {stages[s]} · {v}%
                        </small>
                      </div>
                      <Meter value={v} />
                    </div>
                  );
                  function statsFor(a: Habit) {
                    let count = 0;
                    for (
                      let d = a.schedules.at(-1)!.since;
                      d <= today;
                      d = shift(d, 1)
                    )
                      if (due(a, d)) count++;
                    return count;
                  }
                })}
              </Card>
              <Card title="Consistency" extra={<b>Today · {percent}%</b>}>
                <p>Last 12 weeks · darker means more complete</p>
                <div className="heat">
                  {stats(dates(shift(today, -83), 84)).map((x) => (
                    <Link
                      prefetch={false}
                      key={x.date}
                      href={"/calendar?day=" + x.date}
                      aria-label={x.date + " " + x.rate + "%"}
                      title={x.date + " · " + x.completed + "/" + x.scheduled}
                      style={{
                        background: x.scheduled
                          ? "rgba(59,157,95," + (0.15 + x.rate * 0.0085) + ")"
                          : undefined,
                      }}
                    />
                  ))}
                </div>
              </Card>
            </div>
          </>
        )}
        {page === "achievements" && (
          <>
            {panel}
            <p>
              Each milestone earns 25 XP. Your longest streak is {u.best} days.
              Days off don’t break a streak.
            </p>
            <div className="tiles">
              {badges.map((b, i) => {
                const n = milestones[i],
                  a = u.badges.find((x) => x.days === n);
                return (
                  <section className="card pot" key={b}>
                    <i>{a ? <Trophy /> : <LockKeyhole />}</i>
                    <h2>{b}</h2>
                    <p>
                      Check in on {n} scheduled{" "}
                      {n === 1 ? "day" : "days in a row"}
                    </p>
                    <Meter value={pct(u.best, n)} />
                    <b>
                      {a ? "Earned " + a.date : u.best + " / " + n + " days"}
                    </b>
                  </section>
                );
              })}
            </div>
          </>
        )}
        {page === "challenges" && (
          <>
            <p>
              Earn 50 XP per challenge. All check-ins this week count, including
              earlier ones.
            </p>
            <div className="tiles">
              {u.challenges.map((c) => {
                const n = progress(habits, c);
                return (
                  <Card key={c.id} title={c.title}>
                    <span className="tag">
                      {c.earned
                        ? "Completed"
                        : week === c.week
                          ? "Active"
                          : "Ended"}{" "}
                      · 50 XP
                    </span>
                    <p>
                      {label(c.week)} – {label(shift(c.week, 6))}
                    </p>
                    <p>
                      {c.habitId
                        ? habits.find((x) => x.id === c.habitId)?.title
                        : "Any habit"}{" "}
                      · {n} / {c.target} check-ins
                    </p>
                    <Meter value={pct(n, c.target)} />
                  </Card>
                );
              })}
            </div>
          </>
        )}
        {page === "journal" && (
          <>
            {!u.journal.length && (
              <section className="card center">
                <BookOpen />
                <h2>What went well today?</h2>
                <p>Save your first private reflection.</p>
              </section>
            )}
            {u.journal.map((j) => (
              <Card
                key={j.id}
                title={j.title}
                extra={
                  <div className="flex">
                    <button
                      className="ghost"
                      aria-label="Edit entry"
                      onClick={() => dialog("Edit entry", j.id)}
                    >
                      <Pencil />
                    </button>
                    <button
                      className="ghost"
                      aria-label="Delete entry"
                      onClick={() =>
                        confirm("Delete this reflection?") &&
                        send("removeEntry", { id: j.id }, "Entry deleted")
                      }
                    >
                      <Trash2 />
                    </button>
                  </div>
                }
              >
                <small>
                  {j.date} · {j.mood}
                </small>
                <p className="whitespace-pre-wrap">{j.content}</p>
              </Card>
            ))}
          </>
        )}
        {page === "focus" && (
          <div className="cols">
            <Card title="Pomodoro">
              <div className="flex flex-wrap justify-center gap-1">
                {modes.map((m, i) => (
                  <button
                    className={timer.mode === i ? "" : "ghost"}
                    key={m}
                    onClick={() => timer.reset(i)}
                  >
                    {m}
                  </button>
                ))}
              </div>
              <div
                className="clock"
                style={{
                  background:
                    "conic-gradient(var(--green) " +
                    timer.percent +
                    "%,var(--soft) 0)",
                }}
              >
                <div>
                  <Sprout />
                  {timer.display}
                </div>
              </div>
              <div className="flex justify-center gap-2">
                <button onClick={timer.toggle}>
                  {timer.running ? <Pause /> : <Play />}
                  {timer.running ? "Pause" : timer.percent ? "Resume" : "Start"}
                </button>
                <button
                  className="ghost"
                  onClick={() => timer.reset(timer.mode)}
                >
                  <RotateCcw />
                  Reset
                </button>
              </div>
              <Link
                prefetch={false}
                className="block mt-6 text-center"
                href="/settings"
              >
                Change durations
              </Link>
            </Card>
            <Card title="Session history">
              {!u.focus.length && <p>Completed sessions will appear here.</p>}
              {u.focus.map((f) => (
                <div key={f.id} className="item">
                  <Timer />
                  <div>
                    {modes[f.mode]} · {f.minutes} min
                    <small>
                      {new Date(f.created).toLocaleString(undefined, {
                        timeZone: prefs.zone,
                      })}
                    </small>
                  </div>
                </div>
              ))}
            </Card>
          </div>
        )}
        {page === "settings" && (
          <Card title={u.email}>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const f = new FormData(e.currentTarget);
                send("prefs", {
                  name: f.get("name"),
                  zone: f.get("zone"),
                  alerts: f.has("alerts"),
                  dark: f.has("dark"),
                  minutes: f.getAll("minutes").map(Number),
                });
              }}
            >
              <label>
                Display name
                <input
                  name="name"
                  required
                  maxLength={64}
                  defaultValue={u.name}
                />
              </label>
              <label>
                Time zone
                <select name="zone" defaultValue={prefs.zone}>
                  {[
                    ...new Set([
                      prefs.zone,
                      "UTC",
                      ...Intl.supportedValuesOf("timeZone"),
                    ]),
                  ].map((z) => (
                    <option key={z}>{z}</option>
                  ))}
                </select>
              </label>
              <label>
                <input
                  name="dark"
                  key={String(prefs.dark)}
                  type="checkbox"
                  defaultChecked={prefs.dark}
                />{" "}
                Dark mode
              </label>
              <label>
                <input
                  type="checkbox"
                  name="alerts"
                  defaultChecked={prefs.alerts}
                />{" "}
                In-app reminders and reward alerts
              </label>
              <h3>Timer durations in minutes</h3>
              <div className="flex gap-3">
                {modes.map((m, i) => (
                  <label key={m}>
                    {m}
                    <input
                      type="number"
                      min="1"
                      max="180"
                      name="minutes"
                      defaultValue={prefs.minutes[i]}
                      required
                    />
                  </label>
                ))}
              </div>
              <button disabled={busy}>Save changes</button>
            </form>
          </Card>
        )}
      </main>
      {modal && (
        <Popup key={modal} title={modal} close={() => dialog()}>
          {modal === "Notifications" ? (
            <>
              {alert && (
                <Link prefetch={false} href="/habits">
                  {list.length - checked} habits ready for a check-in today
                </Link>
              )}
              {!u.notices.length && !alert && <p>You’re all caught up.</p>}
              {u.notices.map((x) => (
                <p className="item" key={x.id}>
                  {x.message} · {new Date(x.created).toLocaleDateString()}
                </p>
              ))}
              {u.notices.some((x) => !x.seen) && (
                <button onClick={() => send("read")}>Mark as read</button>
              )}
            </>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const f = new FormData(e.currentTarget),
                  data = Object.fromEntries(f);
                if (modal.endsWith("habit"))
                  send("habit", {
                    ...data,
                    id: habit?.id,
                    target: Number(data.target),
                    days: f.getAll("days").map(Number),
                    paused: !!habit && !f.has("days"),
                  });
                if (modal.endsWith("entry"))
                  send("journal", { ...data, id: note?.id });
                if (modal === "Customize garden")
                  send("garden", { ...data, decor: f.has("decor") });
                if (modal === "New challenge")
                  send("challenge", {
                    ...data,
                    target: Number(data.target),
                    habitId: data.habitId || null,
                  });
              }}
            >
              {modal.endsWith("habit") && (
                <HabitFields h={habit} count={u.count} />
              )}
              {modal.endsWith("entry") && (
                <NoteFields note={note} today={today} />
              )}
              {modal === "Customize garden" && (
                <>
                  <label>
                    Landscape
                    <select name="theme" defaultValue={u.garden.theme}>
                      {["Meadow", "Sunset", "Twilight"].map((t, i) => (
                        <option
                          key={t}
                          value={t}
                          disabled={u.count < [0, 3, 10][i]}
                        >
                          {t} · {[0, 3, 10][i]} check-ins
                        </option>
                      ))}
                    </select>
                  </label>
                  <label>
                    <input
                      name="decor"
                      type="checkbox"
                      defaultChecked={u.garden.decor}
                    />{" "}
                    Wildflowers · bee unlocks at 2 check-ins
                  </label>
                </>
              )}
              {modal === "New challenge" && (
                <>
                  <label>
                    Challenge name
                    <input name="title" required maxLength={64} />
                  </label>
                  <label>
                    Habit
                    <select name="habitId">
                      <option value="">Any habit</option>
                      {active.map((x) => (
                        <option key={x.id} value={x.id}>
                          {x.title}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Check-ins by Sunday
                    <input
                      type="number"
                      name="target"
                      required
                      min={1}
                      max={500}
                    />
                  </label>
                </>
              )}
              <button disabled={busy}>{busy ? "Saving…" : "Save"}</button>
            </form>
          )}
          {error && <p role="alert">{error}</p>}
        </Popup>
      )}
      {error && !modal && (
        <button role="alert" className="toast" onClick={() => fail("")}>
          {error} <X />
        </button>
      )}
      {toast && !error && (
        <div role="status" className="toast">
          {toast}
        </div>
      )}
    </div>
  );
}
function Popup({
  children,
  title,
  close,
}: {
  children: ReactNode;
  title: string;
  close: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    ref.current?.showModal();
  }, []);
  return (
    <dialog aria-label={title} ref={ref} onCancel={close}>
      <div className="row">
        <h2>{title}</h2>
        <button className="ghost" onClick={close} aria-label="Close">
          <X />
        </button>
      </div>
      {children}
    </dialog>
  );
}
function HabitFields({ h, count }: { h?: Habit; count: number }) {
  const [days, choose] = useState(
    h?.schedules[0].days || [0, 1, 2, 3, 4, 5, 6],
  );
  return (
    <>
      <label>
        Habit name
        <input
          required
          maxLength={64}
          name="title"
          defaultValue={h?.title}
          placeholder="Read 10 pages"
        />
      </label>
      <label>
        Description
        <input
          name="description"
          maxLength={500}
          defaultValue={h?.description}
        />
      </label>
      <div className="pair">
        <label>
          Category
          <select name="category" defaultValue={h?.category}>
            {categories.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
        <label>
          Daily goal
          <input
            type="number"
            name="target"
            required
            min={1}
            max={99999}
            defaultValue={h?.schedules[0].target || 1}
          />
        </label>
        <label>
          Icon
          <select name="icon" defaultValue={h?.icon}>
            {Object.keys(icons).map((k) => (
              <option key={k}>{k}</option>
            ))}
          </select>
        </label>
        <label>
          Color
          <input
            type="color"
            name="color"
            defaultValue={h?.color || "#cbead5"}
          />
        </label>
      </div>
      <label>
        Plant
        <select name="flower" defaultValue={h?.plant?.species}>
          {species.map((x, i) => (
            <option
              key={x}
              value={x}
              disabled={count < [0, 0, 3, 7][i] && h?.plant?.species !== x}
            >
              {x}
              {i > 1 ? " · " + [0, 0, 3, 7][i] + " check-ins" : ""}
            </option>
          ))}
        </select>
      </label>
      <fieldset>
        <legend>Schedule · choose one or more days</legend>
        <div className="flex gap-2">
          <button
            type="button"
            className="ghost"
            onClick={() => choose([0, 1, 2, 3, 4, 5, 6])}
          >
            Daily
          </button>
          <button type="button" className="ghost" onClick={() => choose([0])}>
            Weekly
          </button>
          <button
            type="button"
            className="ghost"
            onClick={() => choose([0, 1, 2, 3, 4])}
          >
            Weekdays
          </button>
        </div>
        <div className="row">
          {weekdays.map((x, i) => (
            <label key={x} className="day">
              {x}
              <input
                name="days"
                type="checkbox"
                checked={days.includes(i)}
                value={i}
                onChange={(e) =>
                  choose(
                    e.target.checked
                      ? [...days, i]
                      : days.filter((v) => v !== i),
                  )
                }
              />
            </label>
          ))}
        </div>
        {h && (
          <button type="button" className="ghost" onClick={() => choose([])}>
            {days.length ? "Pause habit" : "Paused · select days to resume"}
          </button>
        )}
      </fieldset>
    </>
  );
}
function NoteFields({ note, today }: { note?: Note; today: string }) {
  return (
    <>
      <label>
        Title
        <input
          name="title"
          required
          maxLength={64}
          defaultValue={note?.title}
        />
      </label>
      <label>
        Date
        <input
          name="date"
          type="date"
          required
          max={today}
          defaultValue={note?.date || today}
        />
      </label>
      <label>
        Mood
        <select name="mood" defaultValue={note?.mood}>
          {["Reflective", "Joyful", "Calm", "Tired", "Anxious", "Hopeful"].map(
            (x) => (
              <option key={x}>{x}</option>
            ),
          )}
        </select>
      </label>
      <label>
        Reflection
        <textarea
          required
          maxLength={6000}
          rows={6}
          name="content"
          defaultValue={note?.content}
          placeholder="What did you accomplish or learn today?"
        />
      </label>
    </>
  );
}
type Clock = {
  mode: number;
  minutes: number;
  left: number;
  end: number;
  run: string;
};
function useClock(
  u: State,
  send: (a: string, d: Fields, m: string) => Promise<boolean>,
) {
  const key = "clock-" + u.id;
  function fresh(mode: number) {
    const minutes = u.prefs.minutes[mode];
    return { mode, minutes, left: minutes * 60000, end: 0, run: "" };
  }
  const [c, update] = useState<Clock>(() => {
    const cached = JSON.parse(localStorage.getItem(key) || "null");
    return cached?.run ? cached : fresh(cached?.mode ?? 0);
  });
  const [now, tick] = useState(Date.now);
  function save(v: Clock) {
    localStorage.setItem(key, JSON.stringify(v));
    update(v);
    tick(Date.now());
  }
  function reset(i: number) {
    if (!c.run || confirm("Reset this session?")) save(fresh(i));
  }
  const left = c.end ? Math.max(0, c.end - now) : c.left;
  const sending = useRef(false),
    retry = useRef(0);
  useEffect(() => {
    const interval = c.end
      ? setInterval(() => tick(Date.now()), 500)
      : undefined;
    function sync(e: StorageEvent) {
      if (e.key === key && e.newValue) update(JSON.parse(e.newValue));
    }
    window.addEventListener("storage", sync);
    return () => {
      clearInterval(interval);
      window.removeEventListener("storage", sync);
    };
  }, [key, c.end]);
  useEffect(() => {
    if (
      c.end &&
      left === 0 &&
      !sending.current &&
      Date.now() >= retry.current
    ) {
      sending.current = true;
      send(
        "focus",
        { mode: c.mode, minutes: c.minutes, run: c.run },
        modes[c.mode] + " complete!",
      ).then((ok) => {
        if (ok) save(fresh(c.mode));
        else retry.current = Date.now() + 15000;
        sending.current = false;
      });
    }
  });
  const sec = Math.ceil(left / 1000);
  return {
    mode: c.mode,
    running: !!c.end,
    display:
      String(Math.floor(sec / 60)).padStart(2, "0") +
      ":" +
      String(sec % 60).padStart(2, "0"),
    percent: 100 - left / (c.minutes * 600),
    reset,
    toggle: () =>
      save({
        ...c,
        run: c.run || crypto.randomUUID(),
        end: c.end ? 0 : Date.now() + left,
        left,
      }),
  };
}
