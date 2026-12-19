import { PrismaClient, Prisma } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { cookies } from "next/headers";
import { createHash, randomBytes } from "node:crypto";
import {
  todayIn,
  streak,
  monday,
  milestones,
  badges,
  progress,
} from "./growth";
const singleton = globalThis as typeof globalThis & { bloom?: PrismaClient };
export const db = (singleton.bloom ??= new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL, max: 6 }),
}));
export const digest = (s: string) =>
  createHash("sha256").update(s).digest("hex");
export const secret = () => randomBytes(32).toString("hex");
export async function session() {
  const token = digest((await cookies()).get("bloom")?.value || "");
  return db.session.findFirst({
    where: { token, expires: { gt: new Date() } },
  });
}
export type Tx = Prisma.TransactionClient;
export async function snapshot(tx: Tx, userId: string) {
  const { prefs, garden, ...user } = await tx.user.findUniqueOrThrow({
    where: { id: userId },
    select: {
      id: true,
      name: true,
      email: true,
      prefs: true,
      garden: true,
      habits: {
        orderBy: { created: "asc" },
        include: {
          plant: true,
          records: { select: { date: true } },
          schedules: { orderBy: { since: "desc" } },
        },
      },
      journal: { orderBy: { created: "desc" } },
      focus: { orderBy: { created: "desc" } },
      badges: true,
      challenges: { orderBy: { created: "desc" } },
      ledger: { orderBy: { created: "desc" } },
      notices: { orderBy: { created: "desc" }, take: 30 },
    },
  });
  const today = todayIn(prefs!.zone);
  const count = user.habits.reduce((n, h) => n + h.records.length, 0);
  return {
    ...user,
    garden: garden!,
    prefs: prefs!,
    today,
    week: monday(today),
    count,
    ...streak(user.habits, today),
    balance: user.ledger.reduce((n, l) => n + l.amount, 0),
    xp:
      count * 10 +
      user.badges.length * 25 +
      user.challenges.filter((x) => x.earned).length * 50,
  };
}
export type State = Awaited<ReturnType<typeof snapshot>>;
export async function refresh(tx: Tx, id: string) {
  let u = await snapshot(tx, id);
  const userId = u.id,
    week = u.week;
  if (!u.challenges.some((c) => c.week === week)) {
    await tx.challenge.createMany({
      data: [
        { userId, week, title: "A little momentum", target: 3 },
        { userId, week, title: "Ten tiny wins", target: 10 },
      ],
      skipDuplicates: true,
    });
    u = await snapshot(tx, id);
  }
  const messages: string[] = [];
  for (const [i, days] of milestones.entries()) {
    const unlocked = u.badges.some((b) => b.days === days);
    if (u.best >= days && !unlocked) {
      await tx.achievement.create({ data: { userId, days, date: u.today } });
      messages.push(badges[i] + " unlocked · +25 XP");
    } else if (u.best < days && unlocked)
      await tx.achievement.deleteMany({ where: { userId, days } });
  }
  for (const c of u.challenges.filter((x) => x.week === week)) {
    const earned = progress(u.habits, c) >= c.target;
    if (earned !== c.earned) {
      await tx.challenge.update({ where: { id: c.id }, data: { earned } });
      if (earned) messages.push(c.title + " · +50 XP");
    }
  }
  if (messages.length && u.prefs.alerts)
    await tx.notification.createMany({
      data: messages.map((message) => ({ userId, message })),
    });
  return snapshot(tx, id);
}
