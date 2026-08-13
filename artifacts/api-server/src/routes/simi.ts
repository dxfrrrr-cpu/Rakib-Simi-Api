import { Router, type IRouter } from "express";
import { eq, sql } from "drizzle-orm";
import { db, simiResponsesTable, teacherStatsTable } from "@workspace/db";

const router: IRouter = Router();

// Emoji are kept in the normalized trigger. This makes an emoji-only trigger
// such as "🙂" teachable while NFKC still makes styled Latin input match.
const emojiPattern = /[\p{Extended_Pictographic}\p{Emoji_Presentation}\uFE0F\u200D\u20E3]/gu;

function extractEmojis(text: string): string {
  return (text.match(emojiPattern) ?? []).join("");
}

function normalize(text: string): string {
  const normalized = text.normalize("NFKC").toLocaleLowerCase();
  const emojis = extractEmojis(normalized);
  const words = normalized
    .replace(emojiPattern, "")
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, " ")
    .trim()
    .replace(/\s+/g, " ");

  return [words, emojis].filter(Boolean).join(" ");
}

function splitTrigger(trigger: string): { words: string; emojis: string } {
  return {
    words: trigger.replace(emojiPattern, "").trim(),
    emojis: extractEmojis(trigger),
  };
}

function levenshtein(a: string, b: string): number {
  const previous = Array.from({ length: b.length + 1 }, (_, index) => index);
  for (let i = 1; i <= a.length; i += 1) {
    let diagonal = previous[0];
    previous[0] = i;
    for (let j = 1; j <= b.length; j += 1) {
      const above = previous[j];
      previous[j] =
        a[i - 1] === b[j - 1]
          ? diagonal
          : 1 + Math.min(diagonal, previous[j - 1], above);
      diagonal = above;
    }
  }
  return previous[b.length];
}

function wordSimilarity(left: string, right: string): number {
  if (!left || !right) return 0;
  if (left === right) return 1;
  if (left.includes(right) || right.includes(left)) {
    return Math.min(left.length, right.length) / Math.max(left.length, right.length);
  }

  const editScore =
    1 - levenshtein(left, right) / Math.max(left.length, right.length);
  const leftWords = new Set(left.split(" "));
  const rightWords = new Set(right.split(" "));
  const sharedWords = [...leftWords].filter((word) => rightWords.has(word)).length;
  const sharedWordScore = sharedWords / Math.max(leftWords.size, rightWords.size);
  return Math.max(editScore, sharedWordScore);
}

function triggerSimilarity(query: string, candidate: string): number {
  const queryParts = splitTrigger(query);
  const candidateParts = splitTrigger(candidate);
  const hasQueryEmoji = Boolean(queryParts.emojis);
  const hasCandidateEmoji = Boolean(candidateParts.emojis);

  // Emoji is meaningful input. A taught "🙂" must not accidentally match every
  // text message, and "hello 🙂" should not match plain "hello".
  if (hasQueryEmoji !== hasCandidateEmoji) return 0;
  if (hasQueryEmoji && queryParts.emojis !== candidateParts.emojis) return 0;

  if (!queryParts.words && !candidateParts.words) return 1;
  if (!queryParts.words || !candidateParts.words) return 0;
  return wordSimilarity(queryParts.words, candidateParts.words);
}

function randomItem<T>(items: T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}

const replyEmojis = [
  "😊", "🥺", "💕", "🌸", "🙈", "😄", "😅", "🤗",
  "✨", "😌", "💙", "🌙", "☕", "👀", "😏", "🥰",
];

const boldLatin: Record<string, string> = {
  A: "𝗔", B: "𝗕", C: "𝗖", D: "𝗗", E: "𝗘", F: "𝗙", G: "𝗚",
  H: "𝗛", I: "𝗜", J: "𝗝", K: "𝗞", L: "𝗟", M: "𝗠", N: "𝗡",
  O: "𝗢", P: "𝗣", Q: "𝗤", R: "𝗥", S: "𝗦", T: "𝗧", U: "𝗨",
  V: "𝗩", W: "𝗪", X: "𝗫", Y: "𝗬", Z: "𝗭",
  a: "𝗮", b: "𝗯", c: "𝗰", d: "𝗱", e: "𝗲", f: "𝗳", g: "𝗴",
  h: "𝗵", i: "𝗶", j: "𝗷", k: "𝗸", l: "𝗹", m: "𝗺", n: "𝗻",
  o: "𝗼", p: "𝗽", q: "𝗾", r: "𝗿", s: "𝘀", t: "𝘁", u: "𝘂",
  v: "𝘃", w: "𝘄", x: "𝘅", y: "𝘆", z: "𝘇",
};

function decorateReply(text: string): string {
  const trimmed = text.trim();
  const nonEmoji = trimmed
    .replace(emojiPattern, "")
    .replace(/[\s\p{P}\p{S}]/gu, "");

  // Preserve emoji-only taught replies exactly: 🙂 -> 💋💋 must remain 💋💋.
  if (!nonEmoji) return trimmed;

  const withoutEmoji = trimmed.replace(emojiPattern, "").replace(/\s+/g, " ").trim();
  const styled = [...withoutEmoji]
    .map((character) => boldLatin[character] ?? character)
    .join("");
  const firstEmoji = randomItem(replyEmojis);
  const secondEmoji = randomItem(replyEmojis.filter((emoji) => emoji !== firstEmoji));
  const suffix = Math.random() < 0.85 ? firstEmoji : `${firstEmoji} ${secondEmoji}`;
  return `${styled} ${suffix}`.trim();
}

async function findDBResponse(trigger: string): Promise<string | null> {
  const query = normalize(trigger);
  if (!query) return null;

  const rows = await db.select().from(simiResponsesTable);
  let best: { score: number; responses: string[] } | null = null;

  for (const row of rows) {
    const score = triggerSimilarity(query, row.trigger);
    if (!best || score > best.score) {
      best = { score, responses: row.responses };
    }
  }

  // This allows small spelling differences while preventing unrelated
  // messages from selecting a taught answer.
  if (!best || best.score < 0.68 || best.responses.length === 0) return null;
  return randomItem(best.responses);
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
    res.status(400).json({ error: "text is required" });
    return;
  }

  const taughtResponse = await findDBResponse(text);
  if (!taughtResponse) {
    res.json({ message: null, found: false });
    return;
  }

  res.json({ message: decorateReply(taughtResponse), found: true });
});

router.post("/simi/teach", async (req, res): Promise<void> => {
  const { trigger, responses, userID, userName } = req.body as {
    trigger?: string;
    responses?: string;
    userID?: string;
    userName?: string;
  };

  if (!trigger || !responses || !userID) {
    res.status(400).json({ error: "trigger, responses, and userID are required" });
    return;
  }

  const key = normalize(trigger);
  if (!key) {
    res.status(400).json({ error: "A text or emoji trigger is required" });
    return;
  }

  const responseList = responses
    .split(",")
    .map((response) => response.trim())
    .filter(Boolean);
  if (responseList.length === 0) {
    res.status(400).json({ error: "At least one response is required" });
    return;
  }

  const name = userName?.trim() || "Unknown";
  const [existing] = await db
    .select()
    .from(simiResponsesTable)
    .where(eq(simiResponsesTable.trigger, key));

  let count: number;
  if (existing) {
    const merged = [...new Set([...existing.responses, ...responseList])];
    await db
      .update(simiResponsesTable)
      .set({ responses: merged, userID, userName: name })
      .where(eq(simiResponsesTable.trigger, key));
    count = merged.length;
  } else {
    await db
      .insert(simiResponsesTable)
      .values({ trigger: key, responses: responseList, userID, userName: name });
    count = responseList.length;
  }

  await upsertTeacherStat(userID, name);
  res.json({ message: "Teach done!", count });
});

router.delete("/simi/remove", async (req, res): Promise<void> => {
  const { trigger, index } = req.body as { trigger?: string; index?: number };
  if (!trigger || index == null) {
    res.status(400).json({ error: "trigger and index are required" });
    return;
  }

  const key = normalize(trigger);
  const [row] = await db
    .select()
    .from(simiResponsesTable)
    .where(eq(simiResponsesTable.trigger, key));
  if (!row) {
    res.status(404).json({ message: "Trigger not found" });
    return;
  }

  const idx = Number(index);
  if (isNaN(idx) || idx < 1 || idx > row.responses.length) {
    res.status(400).json({ message: `Index ${idx} is invalid` });
    return;
  }

  const updated = [...row.responses];
  const removed = updated.splice(idx - 1, 1)[0];
  if (updated.length === 0) {
    await db.delete(simiResponsesTable).where(eq(simiResponsesTable.trigger, key));
  } else {
    await db
      .update(simiResponsesTable)
      .set({ responses: updated })
      .where(eq(simiResponsesTable.trigger, key));
  }

  res.json({ message: `Removed: ${removed}` });
});

router.put("/simi/edit", async (req, res): Promise<void> => {
  const { trigger, index, newResponse } = req.body as {
    trigger?: string;
    index?: number;
    newResponse?: string;
  };
  if (!trigger || !newResponse || index == null) {
    res.status(400).json({ error: "trigger, index, and newResponse are required" });
    return;
  }

  const key = normalize(trigger);
  const [row] = await db
    .select()
    .from(simiResponsesTable)
    .where(eq(simiResponsesTable.trigger, key));
  if (!row) {
    res.status(404).json({ message: "Trigger not found" });
    return;
  }

  const idx = Number(index);
  if (isNaN(idx) || idx < 1 || idx > row.responses.length) {
    res.status(400).json({ message: `Index ${idx} is invalid` });
    return;
  }

  const updated = [...row.responses];
  updated[idx - 1] = newResponse.trim();
  await db
    .update(simiResponsesTable)
    .set({ responses: updated })
    .where(eq(simiResponsesTable.trigger, key));
  res.json({ message: "Response updated" });
});

router.get("/simi/list", async (req, res): Promise<void> => {
  const { trigger } = req.query as { trigger?: string };
  if (!trigger) {
    const rows = await db
      .select({
        trigger: simiResponsesTable.trigger,
        count: sql<number>`array_length(${simiResponsesTable.responses}, 1)`,
      })
      .from(simiResponsesTable)
      .orderBy(simiResponsesTable.trigger);

    if (rows.length === 0) {
      res.json({ message: "No taught triggers" });
      return;
    }

    const lines = rows.map((row, index) => `${index + 1}. "${row.trigger}" — ${row.count} replies`);
    res.json({ message: `Taught triggers:\n\n${lines.join("\n")}` });
    return;
  }

  const key = normalize(trigger);
  const [row] = await db
    .select()
    .from(simiResponsesTable)
    .where(eq(simiResponsesTable.trigger, key));
  if (!row) {
    res.json({ message: "No response for this trigger" });
    return;
  }

  const lines = row.responses.map((response, index) => `${index + 1}. ${response}`);
  res.json({ message: `Replies for "${trigger}":\n\n${lines.join("\n")}` });
});

router.get("/simi/teachers", async (_req, res): Promise<void> => {
  const rows = await db
    .select()
    .from(teacherStatsTable)
    .orderBy(sql`${teacherStatsTable.teachCount} DESC`)
    .limit(50);

  if (rows.length === 0) {
    res.json({ message: "No teachers yet" });
    return;
  }

  const lines = rows.map((row, index) => `${index + 1}. ${row.userName}: ${row.teachCount}`);
  res.json({ message: `Top teachers:\n\n${lines.join("\n")}` });
});

export default router;