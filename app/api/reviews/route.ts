import {
  getReviewSummary,
  isReaction,
  saveReview,
  saveVote,
} from "@/lib/reviews";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET() {
  try {
    return Response.json(await getReviewSummary());
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Could not load reviews.";
    return Response.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      action?: unknown;
      previousAction?: unknown;
      stars?: unknown;
      reviewId?: unknown;
      voterId?: unknown;
    };

    if (isReaction(body.action)) {
      const previousAction = isReaction(body.previousAction)
        ? body.previousAction
        : undefined;
      const voterId =
        typeof body.voterId === "string" && body.voterId.trim()
          ? body.voterId.trim()
          : undefined;
      const summary = await saveVote(body.action, voterId, previousAction);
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
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Could not save reviews.";
    return Response.json({ error: message }, { status: 500 });
  }
}
