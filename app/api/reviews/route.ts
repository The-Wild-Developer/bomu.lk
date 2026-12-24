import {
  getReviewStore,
  getReviewSummary,
  isReaction,
  saveReview,
  saveVote,
} from "@/lib/reviews";

export const dynamic = "force-dynamic";

export async function GET() {
  const store = await getReviewStore();
  return Response.json(getReviewSummary(store));
}

export async function POST(request: Request) {
  const body = (await request.json()) as {
    action?: unknown;
    previousAction?: unknown;
    stars?: unknown;
    reviewId?: unknown;
  };

  if (isReaction(body.action)) {
    const previousAction = isReaction(body.previousAction)
      ? body.previousAction
      : undefined;
    const summary = await saveVote(body.action, previousAction);
    return Response.json(summary);
  }

  const stars = Number(body.stars);

  if (!Number.isInteger(stars) || stars < 1 || stars > 5) {
    return Response.json(
      { error: "Choose a star rating from 1 to 5." },
      { status: 400 },
    );
  }

  const reviewId =
    typeof body.reviewId === "string" && body.reviewId.trim()
      ? body.reviewId.trim()
      : undefined;
  const summary = await saveReview(stars, reviewId);
  return Response.json(summary);
}
