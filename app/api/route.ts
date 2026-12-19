import {
  db,
  session,
  secret,
  digest,
  snapshot,
  refresh,
} from "../../lib/server";
import { categories, due, done, species, shift } from "../../lib/growth";
import { cookies } from "next/headers";
import { z } from "zod";
import bcrypt from "bcryptjs";
import nodemailer from "nodemailer";
import { Prisma } from "@prisma/client";
const name = z.string().trim().min(1).max(64),
  uuid = z.uuid(),
  zone = z
    .string()
    .max(80)
    .refine((v) => {
      try {
        new Intl.DateTimeFormat("en", { timeZone: v });
        return true;
      } catch {
        return false;
      }
    });
const password = z
  .string()
  .min(10)
  .max(72)
  .refine((s) => Buffer.byteLength(s) <= 72, "Use up to 72 bytes");
const emailField = z.email().max(254).toLowerCase();
const bad = (message: string, status = 400) =>
  Response.json({ error: message }, { status });
class Invalid extends Error {}
function check(ok: unknown, message = "This item is unavailable.") {
  if (!ok) throw new Invalid(message);
}
async function limit(key: string, n: number) {
  const now = Date.now(),
    slot = Math.floor(now / 900000);
  const keyHash = digest(key + ":" + slot);
  const row = await db.limit.upsert({
    where: { key: keyHash },
    create: { key: keyHash, count: 1, expires: new Date(now + 900000) },
    update: { count: { increment: 1 } },
  });
  if (row.count > n)
    throw new Invalid("Too many attempts. Please try again in 15 minutes.");
  if (Math.random() < 0.05)
    await db.limit.deleteMany({ where: { expires: { lt: new Date() } } });
}
export async function POST(req: Request) {
  try {
    const url = process.env.APP_URL;
    if (
      !url ||
      req.headers.get("origin") !== new URL(url).origin ||
      !req.headers.get("content-type")?.startsWith("application/json")
    )
      return bad("Check APP_URL and request origin.", 403);
    if (Number(req.headers.get("content-length")) > 32000)
      return bad("Request too large");
    const body = z.record(z.string(), z.unknown()).parse(await req.json());
    const action = name.parse(body.action),
      jar = await cookies();
    if (["register", "login", "forgot", "reset"].includes(action)) {
      const token = secret(),
        expires = new Date(Date.now() + 1800000);
      await limit("auth", 300);
      if (action === "reset") {
        const key = digest(z.string().length(64).parse(body.token));
        const hash = await bcrypt.hash(password.parse(body.password), 12);
        await db.$transaction(async (tx) => {
          const r = await tx.reset.findFirst({
            where: { token: key, expires: { gt: new Date() } },
          });
          if (!r) throw new Invalid("This link expired. Request another one.");
          await tx.reset.delete({ where: { id: r.id } });
          await tx.user.update({
            where: { id: r.userId },
            data: {
              hash,
              sessions: { deleteMany: {} },
              resets: { deleteMany: {} },
            },
          });
        });
        jar.delete("bloom");
        return Response.json({ ok: true });
      }
      const email = emailField.parse(body.email);
      await limit(action + email, action === "forgot" ? 4 : 12);
      const u = await db.user.findUnique({ where: { email } });
      if (action === "forgot") {
        const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, MAIL_FROM } =
          process.env;
        if (!SMTP_HOST || !MAIL_FROM)
          return bad(
            "Reset email needs SMTP configuration on the server.",
            503,
          );
        if (u) {
          await db.reset.create({
            data: { userId: u.id, token: digest(token), expires },
          });
          const port = Number(SMTP_PORT || 587);
          await nodemailer
            .createTransport({
              host: SMTP_HOST,
              port,
              secure: port === 465,
              requireTLS: port !== 465,
              auth: SMTP_USER
                ? { user: SMTP_USER, pass: SMTP_PASS }
                : undefined,
            })
            .sendMail({
              to: email,
              from: MAIL_FROM,
              subject: "Reset your HabitBloom password",
              text:
                "Open this link within 30 minutes to choose a new password. " +
                url +
                "/reset#" +
                token,
            });
        }
        return Response.json({ ok: true });
      }
      const pass = password.parse(body.password);
      const sessionData = {
        token: digest(token),
        expires: new Date(Date.now() + 1209600000),
      };
      if (action === "register") {
        const data = {
          email,
          hash: await bcrypt.hash(pass, 12),
          name: name.parse(body.name),
          prefs: { create: { zone: zone.parse(body.zone) } },
          garden: { create: {} },
          sessions: { create: sessionData },
        };
        await db.user.create({ data });
      } else {
        const matches = await bcrypt.compare(
          pass,
          u?.hash || "$2b$12$" + "a".repeat(53),
        );
        if (!u || !matches) return bad("Check your email and password.", 401);
        await db.user.update({
          where: { id: u.id, hash: u.hash },
          data: { sessions: { create: sessionData } },
        });
      }
      jar.set("bloom", token, {
        httpOnly: true,
        secure: url.startsWith("https:"),
        sameSite: "lax",
        path: "/",
        expires: sessionData.expires,
      });
      return Response.json({ ok: true });
    }
    const auth = await session();
    if (!auth) return bad("Please sign in again.", 401);
    const userId = auth.userId;
    if (action === "logout") {
      await db.session.deleteMany({ where: { id: auth.id } });
      jar.delete("bloom");
      return Response.json({ ok: true });
    }
    const state = await db.$transaction(
      async (tx) => {
        await tx.$queryRaw`SELECT id FROM "User" WHERE id=${userId} FOR UPDATE`;
        await tx.session.findUniqueOrThrow({ where: { id: auth.id } });
        if (action === "load") return refresh(tx, userId);
        const u = await snapshot(tx, userId),
          date = u.today;
        const id = uuid.optional().parse(body.id);
        const h = u.habits.find((x) => x.id === id && !x.deleted);
        switch (action) {
          case "habit": {
            const { days, target, flower, ...data } = z
              .object({
                title: name,
                description: z.string().max(500),
                category: z.enum(categories),
                icon: z.enum(["Book", "Heart", "Sun", "Leaf", "Run", "Cup"]),
                color: z.string().regex(/^#[a-f0-9]{6}$/i),
                days: z.array(z.number().int().min(0).max(6)).max(7),
                target: z.number().int().min(1).max(99999),
                flower: z.enum(species),
              })
              .parse(body);
            check(new Set(days).size === days.length);
            check(
              days.length > 0 || (id && body.paused === true),
              "Choose at least one day.",
            );
            check(
              species.indexOf(flower) < 2 ||
                u.count >= (flower === "Sunflower" ? 3 : 7) ||
                h?.plant?.species === flower,
              "Keep growing to unlock this plant.",
            );
            const schedule = { since: date, days, target };
            if (id) {
              if (!h) throw new Invalid("Habit unavailable");
              check(
                !done(h, date) ||
                  days.includes((new Date(date).getUTCDay() + 6) % 7),
                "Undo today’s check-in before removing this day.",
              );
              await tx.habit.update({
                where: { id, userId },
                data: {
                  ...data,
                  plant: { update: { species: flower } },
                  schedules: {
                    upsert: {
                      where: { habitId_since: { habitId: id, since: date } },
                      create: schedule,
                      update: schedule,
                    },
                  },
                },
              });
            } else
              await tx.habit.create({
                data: {
                  ...data,
                  userId,
                  schedules: { create: schedule },
                  plant: { create: { species: flower, gardenId: u.garden.id } },
                },
              });
            break;
          }
          case "delete":
            check(h);
            await tx.habit.update({
              where: { id, userId },
              data: { deleted: h && done(h, date) ? shift(date, 1) : date },
            });
            break;
          case "complete":
          case "undo":
          case "water": {
            if (!h) throw new Invalid("Habit unavailable");
            const habitId = h.id,
              plantId = h.id;
            if (action === "water") {
              check(u.balance >= 1, "Complete a habit to earn drops.");
              await tx.waterTransaction.create({
                data: { userId, plantId, amount: -1, date, reason: "Watered" },
              });
            } else {
              check(due(h, date), "This habit is not scheduled today.");
              if (action === "complete") {
                check(!done(h, date), "Already checked in.");
                await tx.completion.create({ data: { habitId, date } });
                await tx.waterTransaction.create({
                  data: {
                    userId,
                    plantId,
                    amount: 2,
                    date,
                    reason: "Check-in",
                  },
                });
              } else {
                check(done(h, date));
                await tx.completion.delete({
                  where: { habitId_date: { habitId, date } },
                });
                await tx.waterTransaction.deleteMany({
                  where: { userId, plantId, date, reason: "Check-in" },
                });
                if (u.balance < 2)
                  await tx.waterTransaction.deleteMany({
                    where: {
                      userId,
                      id: {
                        in: u.ledger
                          .filter((x) => x.amount < 0)
                          .slice(0, 2 - u.balance)
                          .map((x) => x.id),
                      },
                    },
                  });
              }
            }
            break;
          }
          case "garden": {
            const data = z
              .object({
                theme: z.enum(["Meadow", "Sunset", "Twilight"]),
                decor: z.boolean(),
              })
              .parse(body);
            check(
              u.count >= { Meadow: 0, Sunset: 3, Twilight: 10 }[data.theme],
            );
            await tx.garden.update({ where: { userId }, data });
            break;
          }
          case "challenge": {
            const data = z
              .object({
                title: name,
                target: z.number().int().min(1).max(500),
                habitId: uuid.nullable(),
              })
              .parse(body);
            check(
              !data.habitId ||
                u.habits.some((x) => !x.deleted && x.id === data.habitId),
            );
            check(
              u.challenges.filter((c) => c.week === u.week).length < 5,
              "Three custom challenges per week.",
            );
            await tx.challenge.create({
              data: { ...data, userId, week: u.week },
            });
            break;
          }
          case "journal": {
            const data = z
              .object({
                title: name,
                content: z.string().trim().min(1).max(6000),
                date: z.iso.date().max(10),
                mood: z.string().max(24),
              })
              .parse(body);
            check(data.date <= date, "Choose today or a past date.");
            if (id)
              await tx.journalEntry.update({ where: { id, userId }, data });
            else await tx.journalEntry.create({ data: { ...data, userId } });
            break;
          }
          case "removeEntry":
            await tx.journalEntry.delete({
              where: { id: uuid.parse(id), userId },
            });
            break;
          case "focus": {
            const data = z
              .object({
                mode: z.number().int().min(0).max(2),
                minutes: z.number().int().min(1).max(180),
                run: uuid,
              })
              .parse(body);
            await tx.focusSession.createMany({
              data: [{ userId, ...data }],
              skipDuplicates: true,
            });
            break;
          }
          case "prefs": {
            const { name: display, ...data } = z
              .object({
                name,
                zone,
                dark: z.boolean(),
                alerts: z.boolean(),
                minutes: z.array(z.number().int().min(1).max(180)).length(3),
              })
              .parse(body);
            await tx.user.update({
              where: { id: userId },
              data: { name: display, prefs: { update: data } },
            });
            break;
          }
          case "read":
            await tx.notification.updateMany({
              where: { userId },
              data: { seen: true },
            });
            break;
          default:
            throw new Invalid("Unknown action");
        }
        return refresh(tx, userId);
      },
      { timeout: 15000 },
    );
    return Response.json(state);
  } catch (e) {
    if (e instanceof Invalid) return bad(e.message);
    if (e instanceof z.ZodError)
      return bad(e.issues[0].path.join(" ") + " " + e.issues[0].message);
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002")
      return bad("Already exists. Check your details or refresh.", 409);
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2025")
      return bad("Item unavailable.", 404);
    if (e instanceof SyntaxError) return bad("Invalid input");
    console.error(e instanceof Error ? e.name : "Request failed");
    return bad("Could not save changes. Check the connection and retry.", 500);
  }
}
