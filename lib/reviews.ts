import { promises as fs } from "fs";
import path from "path";

export const reactions = ["like", "dislike", "love", "sad", "angry"] as const;

export type Reaction = (typeof reactions)[number];

export type Review = {
  id: string;
  stars: number;
  name: string;
  comment: string;
  createdAt: string;
};

export type ReviewStore = {
  defaultCount: number;
  likes: number;
  dislikes: number;
  loves: number;
  sads: number;
  angries: number;
  reviews: Review[];
};

export type ReviewSummary = {
  count: number;
  average: number;
  likes: number;
  dislikes: number;
  loves: number;
  sads: number;
  angries: number;
  defaultCount: number;
  reviews: Review[];
};

const reviewsFile = path.join(process.cwd(), "data", "reviews.json");

const reactionField: Record<
  Reaction,
  "likes" | "dislikes" | "loves" | "sads" | "angries"
> = {
  like: "likes",
  dislike: "dislikes",
  love: "loves",
  sad: "sads",
  angry: "angries",
};

const emptyStore: ReviewStore = {
  defaultCount: 0,
  likes: 0,
  dislikes: 0,
  loves: 0,
  sads: 0,
  angries: 0,
  reviews: [],
};

function asCount(value: unknown) {
  return typeof value === "number" && Number.isFinite(value) && value >= 0
    ? Math.floor(value)
    : 0;
}

export function isReaction(value: unknown): value is Reaction {
  return reactions.includes(value as Reaction);
}

export async function getReviewStore(): Promise<ReviewStore> {
  try {
    const raw = await fs.readFile(reviewsFile, "utf8");
    const parsed = JSON.parse(raw) as Partial<ReviewStore>;

    return {
      defaultCount: asCount(parsed.defaultCount),
      likes: asCount(parsed.likes),
      dislikes: asCount(parsed.dislikes),
      loves: asCount(parsed.loves),
      sads: asCount(parsed.sads),
      angries: asCount(parsed.angries),
      reviews: Array.isArray(parsed.reviews) ? parsed.reviews : [],
    };
  } catch {
    return { ...emptyStore, reviews: [] };
  }
}

export function getReviewCount(store: ReviewStore) {
  return store.defaultCount + store.reviews.length;
}

export function getReviewAverage(store: ReviewStore) {
  if (store.reviews.length === 0) return 0;

  const total = store.reviews.reduce((sum, review) => sum + review.stars, 0);
  return Math.round((total / store.reviews.length) * 10) / 10;
}

export function getReviewSummary(store: ReviewStore): ReviewSummary {
  return {
    count: getReviewCount(store),
    average: getReviewAverage(store),
    likes: store.likes,
    dislikes: store.dislikes,
    loves: store.loves,
    sads: store.sads,
    angries: store.angries,
    defaultCount: store.defaultCount,
    reviews: store.reviews,
  };
}

async function writeStore(store: ReviewStore) {
  await fs.writeFile(reviewsFile, `${JSON.stringify(store, null, 2)}\n`, "utf8");
}

export async function saveReview(
  stars: number,
  reviewId?: string,
): Promise<ReviewSummary & { reviewId: string }> {
  const store = await getReviewStore();
  const existing = reviewId
    ? store.reviews.find((review) => review.id === reviewId)
    : undefined;

  let savedId: string;

  if (existing) {
    existing.stars = stars;
    savedId = existing.id;
  } else {
    savedId = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    store.reviews.push({
      id: savedId,
      stars,
      name: "",
      comment: "",
      createdAt: new Date().toISOString(),
    });
  }

  await writeStore(store);
  return { ...getReviewSummary(store), reviewId: savedId };
}

export async function saveVote(
  reaction: Reaction,
  previousReaction?: Reaction,
): Promise<ReviewSummary> {
  const store = await getReviewStore();

  if (previousReaction && previousReaction !== reaction) {
    const prevField = reactionField[previousReaction];
    store[prevField] = Math.max(0, store[prevField] - 1);
  }

  if (previousReaction !== reaction) {
    store[reactionField[reaction]] += 1;
  }

  await writeStore(store);
  return getReviewSummary(store);
}
