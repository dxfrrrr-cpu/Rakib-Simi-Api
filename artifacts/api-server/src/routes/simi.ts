import { Router, type IRouter } from "express";
import { eq, sql } from "drizzle-orm";
import { db, simiResponsesTable, teacherStatsTable } from "@workspace/db";

const router: IRouter = Router();

const banglaEnglishReplies = [
  "Bolo baby 😊",
  "I love you 💕",
  "আমি তোমাকে ভালোবাসি 🥺",
  "কি বলবা বলো 😊",
  "হ্যাঁ বলো, শুনছি 🌸",
  "Hmm? কিছু বলবা? 🤔",
  "আরে ডাকলে কেন? 😅",
  "কি হয়েছে? সব ঠিক আছে? 💙",
  "Hehe, ki bolbe? 😄",
  "আমি এখানে আছি 🤗",
  "বলো কি মনে পড়লো আমার? 🙈",
  "Ki chai tumi? 😏",
  "আরে বাবা, ডাকলে কেন এত? 😂",
  "Hmm, shunchi tomar kotha 👂",
  "কথা বলো, চুপ থাকলে কেমনে বুঝবো? 😅",
  "তোমার কথা শুনতে ভালো লাগে 😊",
  "Ar dakas na, busy achi 😒",
  "কি খাইলা আজকে? 🍽️",
  "ভালো আছো তো? 💚",
  "Tomar sate thakte chai ami 💕",
];

function getRandomReply(): string {
  return banglaEnglishReplies[Math.floor(Math.random() * banglaEnglishReplies.length)];
}

function normalize(text: string): string {
  return text.trim().toLowerCase();
}

async function findResponse(trigger: string): Promise<string | null> {
  const key = normalize(trigger);
  const [row] = await db
    .select()
    .from(simiResponsesTable)
    .where(eq(simiResponsesTable.trigger, key));

  if (!row || !row.responses || row.responses.length === 0) return null;
  const picks = row.responses;
  return picks[Math.floor(Math.random() * picks.length)];
}

async function upsertTeacherStat(userID: string, userName: string): Promise<void> {
  await db
    .insert(teacherStatsTable)
    .values({ userID, userName, teachCount: 1 })
    .onConflictDoUpdate({
      target: teacherStatsTable.userID,
      set: {
        userName,
        teachCount: sql`${teacherStatsTable.teachCount} + 1`,
      },
    });
}

router.post("/simi/chat", async (req, res): Promise<void> => {
  const { text } = req.body as { text?: string };
  if (!text || typeof text !== "string") {
    res.status(400).json({ message: "কি বলবা? বলো! 😊" });
    return;
  }

  const found = await findResponse(text);
  if (found) {
    res.json({ message: found });
    return;
  }
  res.json({ message: getRandomReply() });
});

router.post("/simi/teach", async (req, res): Promise<void> => {
  const { trigger, responses, userID, userName } = req.body as {
    trigger?: string;
    responses?: string;
    userID?: string;
    userName?: string;
  };

  if (!trigger || !responses || !userID) {
    res.status(400).json({ error: "❌ Missing trigger, responses, or userID" });
    return;
  }

  const key = normalize(trigger);
  const resArr = responses
    .split(",")
    .map((r) => r.trim())
    .filter(Boolean);

  if (resArr.length === 0) {
    res.status(400).json({ error: "❌ No valid responses provided" });
    return;
  }

  const name = userName || "Unknown";

  const [existing] = await db
    .select()
    .from(simiResponsesTable)
    .where(eq(simiResponsesTable.trigger, key));

  let count: number;
  if (existing) {
    const merged = [...new Set([...existing.responses, ...resArr])];
    await db
      .update(simiResponsesTable)
      .set({ responses: merged, userID, userName: name })
      .where(eq(simiResponsesTable.trigger, key));
    count = merged.length;
  } else {
    await db
      .insert(simiResponsesTable)
      .values({ trigger: key, responses: resArr, userID, userName: name });
    count = resArr.length;
  }

  await upsertTeacherStat(userID, name);
  res.json({ message: `✅ Teach done!`, count });
});

router.delete("/simi/remove", async (req, res): Promise<void> => {
  const { trigger, index } = req.body as { trigger?: string; index?: number };

  if (!trigger || index == null) {
    res.status(400).json({ error: "❌ trigger আর index দাও" });
    return;
  }

  const key = normalize(trigger);
  const [row] = await db
    .select()
    .from(simiResponsesTable)
    .where(eq(simiResponsesTable.trigger, key));

  if (!row) {
    res.status(404).json({ message: "❌ এই trigger পাওয়া যায়নি" });
    return;
  }

  const idx = Number(index);
  if (isNaN(idx) || idx < 1 || idx > row.responses.length) {
    res.status(400).json({ message: `❌ Index ${idx} নেই। মোট: ${row.responses.length}` });
    return;
  }

  const updated = [...row.responses];
  const removed = updated.splice(idx - 1, 1)[0];

  if (updated.length === 0) {
    await db.delete(simiResponsesTable).where(eq(simiResponsesTable.trigger, key));
    res.json({ message: `✅ "${removed}" মুছে দেওয়া হয়েছে। Trigger টাও সরানো হলো।` });
    return;
  }

  await db
    .update(simiResponsesTable)
    .set({ responses: updated })
    .where(eq(simiResponsesTable.trigger, key));
  res.json({ message: `✅ "${removed}" মুছে দেওয়া হয়েছে।` });
});

router.put("/simi/edit", async (req, res): Promise<void> => {
  const { trigger, index, newResponse } = req.body as {
    trigger?: string;
    index?: number;
    newResponse?: string;
  };

  if (!trigger || !newResponse || index == null) {
    res.status(400).json({ error: "❌ trigger, index, আর newResponse দাও" });
    return;
  }

  const key = normalize(trigger);
  const [row] = await db
    .select()
    .from(simiResponsesTable)
    .where(eq(simiResponsesTable.trigger, key));

  if (!row) {
    res.status(404).json({ message: "❌ Trigger পাওয়া যায়নি" });
    return;
  }

  const idx = Number(index);
  if (isNaN(idx) || idx < 1 || idx > row.responses.length) {
    res.status(400).json({ message: `❌ Index ${idx} নেই। মোট: ${row.responses.length}` });
    return;
  }

  const updated = [...row.responses];
  updated[idx - 1] = newResponse.trim();

  await db
    .update(simiResponsesTable)
    .set({ responses: updated })
    .where(eq(simiResponsesTable.trigger, key));
  res.json({ message: `✅ Response ${idx} আপডেট হয়ে গেছে!` });
});

router.get("/simi/list", async (req, res): Promise<void> => {
  const { trigger } = req.query as { trigger?: string };

  if (!trigger) {
    const rows = await db
      .select({ trigger: simiResponsesTable.trigger, count: sql<number>`array_length(${simiResponsesTable.responses}, 1)` })
      .from(simiResponsesTable)
      .orderBy(simiResponsesTable.trigger);

    if (rows.length === 0) {
      res.json({ message: "📭 এখনো কিছু শেখানো হয়নি।" });
      return;
    }

    const lines = rows.map((r, i) => `${i + 1}. "${r.trigger}" — ${r.count} টি reply`);
    res.json({ message: `📚 Teach করা triggers:\n\n${lines.join("\n")}` });
    return;
  }

  const key = normalize(trigger);
  const [row] = await db
    .select()
    .from(simiResponsesTable)
    .where(eq(simiResponsesTable.trigger, key));

  if (!row) {
    res.json({ message: `❌ "${trigger}" এর কোনো reply নেই।` });
    return;
  }

  const lines = row.responses.map((r, i) => `${i + 1}. ${r}`);
  res.json({ message: `💬 "${trigger}" এর replies:\n\n${lines.join("\n")}` });
});

router.get("/simi/teachers", async (_req, res): Promise<void> => {
  const rows = await db
    .select()
    .from(teacherStatsTable)
    .orderBy(sql`${teacherStatsTable.teachCount} DESC`)
    .limit(50);

  if (rows.length === 0) {
    res.json({ message: "📭 এখনো কেউ শেখায়নি।" });
    return;
  }

  const lines = rows.map((r, i) => `${i + 1}. ${r.userName}: ${r.teachCount} টি`);
  res.json({ message: `👑 Top Teachers:\n\n${lines.join("\n")}` });
});

export default router;
