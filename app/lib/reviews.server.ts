import { prisma } from "~/lib/db.server"; 
const RATING_MIN = 1;
const RATING_MAX = 5;

export type ReviewInput = {
  productId: string;
  productSlug: string;
  name: string;
  email: string;
  rating: number;
  title?: string;
  body: string;
  honeypot?: string;
};

export type ReviewStats = {
  average: number;
  count: number;
  breakdown: Record<1 | 2 | 3 | 4 | 5, number>;
};

export async function getProductReviews(productId: string) {
  const [reviews, agg, grouped] = await Promise.all([
    prisma.review.findMany({
      where: { productId },
      orderBy: { createdAt: "desc" },
      select: { id: true, name: true, rating: true, title: true, body: true, createdAt: true },
    }),
    prisma.review.aggregate({
      where: { productId },
      _avg: { rating: true },
      _count: true,
    }),
    prisma.review.groupBy({
      by: ["rating"],
      where: { productId },
      _count: true,
    }),
  ]);

  const breakdown: ReviewStats["breakdown"] = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  for (const g of grouped) {
    breakdown[g.rating as 1 | 2 | 3 | 4 | 5] = g._count;
  }

  return {
    reviews: reviews.map((r) => ({...r, createdAt: r.createdAt.toISOString() })),
    stats: {
      average: agg._avg.rating ?? 0,
      count: agg._count,
      breakdown,
    } as ReviewStats,
  };
}

export async function createReview(input: ReviewInput) {
  if (input.honeypot) {
    return { ok: true as const };
  }

  const name = input.name.trim();
  const email = input.email.trim().toLowerCase();
  const body = input.body.trim();
  const title = input.title?.trim() || null;

  if (!name || name.length > 80) {
    return { ok: false as const, error: "Please enter a valid name." };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { ok: false as const, error: "Please enter a valid email address." };
  }
  if (!Number.isInteger(input.rating) || input.rating < RATING_MIN || input.rating > RATING_MAX) {
    return { ok: false as const, error: "Please select a rating between 1 and 5." };
  }
  if (!body || body.length < 5) {
    return { ok: false as const, error: "Please write a short review." };
  }
  if (body.length > 3000) {
    return { ok: false as const, error: "Review is too long." };
  }

  try {
    await prisma.review.create({
      data: { productId: input.productId, productSlug: input.productSlug, name, email, rating: input.rating, title, body },
    });
    return { ok: true as const };
  } catch (err: any) {
    if (err?.code === "P2002") {
      return { ok: false as const, error: "You've already reviewed this product with that email." };
    }
    throw err;
  }
}