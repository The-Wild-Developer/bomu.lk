import { existsSync, mkdirSync, readFileSync } from "fs";
import path from "path";
import { createClient, type Client, type Row } from "@libsql/client";

export const reactions = ["like", "dislike", "love", "sad", "angry"] as const;

export type Reaction = (typeof reactions)[number];

export type Review = {
  id: string;
  stars: number;
  name: string;
  comment: string;
  createdAt: string;
};

export type ReviewSummary = {
  count: number;
  average: number;
  likes: number;
  dislikes: number;
  loves: number;
  sads: number;
  angries: number;
  reviews: Review[];
};

type JsonStore = {
  likes?: number;
  dislikes?: number;
  loves?: number;
  sads?: number;
  angries?: number;
  reviews?: Array<Partial<Review>>;
};

const dataDir = path.join(process.cwd(), "data");
const dbFile = path.join(dataDir, "reviews.sqlite");
const jsonFile = path.join(dataDir, "reviews.json");

const globalForDb = globalThis as typeof globalThis & {
  reviewsDbReady?: Promise<Client>;
};

function asCount(value: unknown) {
  const numeric =
    typeof value === "bigint"
      ? Number(value)
      : typeof value === "number"
        ? value
        : Number(value);

  return Number.isFinite(numeric) && numeric >= 0 ? Math.floor(numeric) : 0;
}

function asString(value: unknown) {
  return typeof value === "string" ? value : "";
}

function newId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function nowIso() {
  return new Date().toISOString();
}

export function isReaction(value: unknown): value is Reaction {
  return reactions.includes(value as Reaction);
}

function localFileUrl() {
  return `file:${dbFile.replace(/\\/g, "/")}`;
}

function createReviewsClient() {
  const remoteUrl = process.env.TURSO_DATABASE_URL?.trim();
  const authToken = process.env.TURSO_AUTH_TOKEN?.trim();

  if (remoteUrl) {
    if (!authToken) {
      throw new Error("TURSO_AUTH_TOKEN is required when TURSO_DATABASE_URL is set.");
    }

    return createClient({
      url: remoteUrl,
      authToken,
    });
  }

  if (process.env.VERCEL) {
    throw new Error(
      "Set TURSO_DATABASE_URL and TURSO_AUTH_TOKEN in Vercel so reviews can persist.",
    );
  }

  mkdirSync(dataDir, { recursive: true });
  return createClient({ url: localFileUrl() });
}

async function openDatabase() {
  const client = createReviewsClient();

  await client.executeMultiple(`
    CREATE TABLE IF NOT EXISTS reviews (
      id TEXT PRIMARY KEY,
      stars INTEGER NOT NULL CHECK (stars >= 1 AND stars <= 5),
      name TEXT NOT NULL DEFAULT '',
      comment TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS votes (
      voter_id TEXT PRIMARY KEY,
      reaction TEXT NOT NULL CHECK (reaction IN ('like', 'dislike', 'love', 'sad', 'angry')),
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS meta (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );
  `);

  await migrateFromJson(client);
  return client;
}

async function getDb() {
  if (!globalForDb.reviewsDbReady) {
    globalForDb.reviewsDbReady = openDatabase();
  }

  return globalForDb.reviewsDbReady;
}

async function getMeta(client: Client, key: string) {
  const result = await client.execute({
    sql: "SELECT value FROM meta WHERE key = ?",
    args: [key],
  });

  return result.rows[0] ? asString(result.rows[0].value) : "";
}

async function setMeta(client: Client, key: string, value: string) {
  await client.execute({
    sql: "INSERT OR REPLACE INTO meta (key, value) VALUES (?, ?)",
    args: [key, value],
  });
}

async function migrateFromJson(client: Client) {
  if ((await getMeta(client, "json_migrated")) === "1") return;

  const reviewCount = await client.execute(
    "SELECT COUNT(*) AS total FROM reviews",
  );
  const voteCount = await client.execute("SELECT COUNT(*) AS total FROM votes");

  if (
    asCount(reviewCount.rows[0]?.total) > 0 ||
    asCount(voteCount.rows[0]?.total) > 0
  ) {
    await setMeta(client, "json_migrated", "1");
    return;
  }

  if (!existsSync(jsonFile)) {
    await setMeta(client, "json_migrated", "1");
    return;
  }

  try {
    const parsed = JSON.parse(readFileSync(jsonFile, "utf8")) as JsonStore;

    for (const review of parsed.reviews ?? []) {
      const stars = Number(review.stars);
      if (!review.id || !Number.isInteger(stars) || stars < 1 || stars > 5) {
        continue;
      }

      const createdAt =
        typeof review.createdAt === "string" && review.createdAt
          ? review.createdAt
          : nowIso();

      await client.execute({
        sql: `
          INSERT OR IGNORE INTO reviews (id, stars, name, comment, created_at, updated_at)
          VALUES (?, ?, ?, ?, ?, ?)
        `,
        args: [
          review.id,
          stars,
          typeof review.name === "string" ? review.name : "",
          typeof review.comment === "string" ? review.comment : "",
          createdAt,
          createdAt,
        ],
      });
    }

    const voteTotals: Record<Reaction, number> = {
      like: asCount(parsed.likes),
      dislike: asCount(parsed.dislikes),
      love: asCount(parsed.loves),
      sad: asCount(parsed.sads),
      angry: asCount(parsed.angries),
    };

    const createdAt = nowIso();
    for (const reaction of reactions) {
      for (let index = 1; index <= voteTotals[reaction]; index += 1) {
        await client.execute({
          sql: `
            INSERT OR IGNORE INTO votes (voter_id, reaction, created_at, updated_at)
            VALUES (?, ?, ?, ?)
          `,
          args: [`migrated-${reaction}-${index}`, reaction, createdAt, createdAt],
        });
      }
    }
  } catch {
    // Keep an empty database if the old JSON file cannot be read.
  }

  await setMeta(client, "json_migrated", "1");
}

function mapReview(row: Row): Review {
  return {
    id: asString(row.id),
    stars: asCount(row.stars),
    name: asString(row.name),
    comment: asString(row.comment),
    createdAt: asString(row.created_at),
  };
}

async function readReviews(client: Client): Promise<Review[]> {
  const result = await client.execute(
    "SELECT id, stars, name, comment, created_at FROM reviews ORDER BY created_at ASC",
  );

  return result.rows.map(mapReview);
}

async function readVoteCounts(client: Client) {
  const counts = {
    likes: 0,
    dislikes: 0,
    loves: 0,
    sads: 0,
    angries: 0,
  };

  const result = await client.execute(
    "SELECT reaction, COUNT(*) AS total FROM votes GROUP BY reaction",
  );

  for (const row of result.rows) {
    const reaction = asString(row.reaction);
    const total = asCount(row.total);
    if (reaction === "like") counts.likes = total;
    if (reaction === "dislike") counts.dislikes = total;
    if (reaction === "love") counts.loves = total;
    if (reaction === "sad") counts.sads = total;
    if (reaction === "angry") counts.angries = total;
  }

  return counts;
}

export async function getReviewSummary(): Promise<ReviewSummary> {
  const client = await getDb();
  const reviews = await readReviews(client);
  const votes = await readVoteCounts(client);
  const count = reviews.length;
  const average =
    count === 0
      ? 0
      : Math.round(
          (reviews.reduce((sum, review) => sum + review.stars, 0) / count) * 10,
        ) / 10;

  return {
    count,
    average,
    ...votes,
    reviews,
  };
}

export async function saveReview(
  stars: number,
  reviewId?: string,
): Promise<ReviewSummary & { reviewId: string }> {
  const client = await getDb();
  const savedId = reviewId?.trim() || newId();
  const timestamp = nowIso();
  const existing = await client.execute({
    sql: "SELECT id FROM reviews WHERE id = ?",
    args: [savedId],
  });

  if (existing.rows[0]) {
    await client.execute({
      sql: "UPDATE reviews SET stars = ?, updated_at = ? WHERE id = ?",
      args: [stars, timestamp, savedId],
    });
  } else {
    await client.execute({
      sql: `
        INSERT INTO reviews (id, stars, name, comment, created_at, updated_at)
        VALUES (?, ?, '', '', ?, ?)
      `,
      args: [savedId, stars, timestamp, timestamp],
    });
  }

  return { ...(await getReviewSummary()), reviewId: savedId };
}

export async function saveVote(
  reaction: Reaction,
  voterId?: string,
  previousReaction?: Reaction,
): Promise<ReviewSummary & { voterId: string }> {
  const client = await getDb();
  const savedVoterId = voterId?.trim() || newId();
  const timestamp = nowIso();
  const existing = await client.execute({
    sql: "SELECT reaction FROM votes WHERE voter_id = ?",
    args: [savedVoterId],
  });

  if (existing.rows[0]) {
    if (asString(existing.rows[0].reaction) !== reaction) {
      await client.execute({
        sql: "UPDATE votes SET reaction = ?, updated_at = ? WHERE voter_id = ?",
        args: [reaction, timestamp, savedVoterId],
      });
    }
  } else if (previousReaction) {
    const migrated = await client.execute({
      sql: "SELECT voter_id FROM votes WHERE voter_id LIKE 'migrated-%' AND reaction = ? LIMIT 1",
      args: [previousReaction],
    });

    if (migrated.rows[0]) {
      await client.execute({
        sql: "UPDATE votes SET voter_id = ?, reaction = ?, updated_at = ? WHERE voter_id = ?",
        args: [
          savedVoterId,
          reaction,
          timestamp,
          asString(migrated.rows[0].voter_id),
        ],
      });
    } else {
      await client.execute({
        sql: `
          INSERT INTO votes (voter_id, reaction, created_at, updated_at)
          VALUES (?, ?, ?, ?)
        `,
        args: [savedVoterId, reaction, timestamp, timestamp],
      });
    }
  } else {
    await client.execute({
      sql: `
        INSERT INTO votes (voter_id, reaction, created_at, updated_at)
        VALUES (?, ?, ?, ?)
      `,
      args: [savedVoterId, reaction, timestamp, timestamp],
    });
  }

  return { ...(await getReviewSummary()), voterId: savedVoterId };
}
