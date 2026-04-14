import { prisma } from "@/lib/prisma";

export interface Review {
  id: string;
  productId: string;
  rating: number;
  name: string;
  content: string | null;
  createdAt: Date;
  approved: boolean;
}

export interface ReviewWithStats {
  reviews: Review[];
  stats: {
    averageRating: number;
    totalReviews: number;
    ratingDistribution: Record<number, number>;
  };
}

/**
 * Get approved reviews for a product
 */
export async function getProductReviews(
  productId: string,
  options?: { limit?: number; offset?: number }
): Promise<ReviewWithStats> {
  const limit = options?.limit || 10;
  const offset = options?.offset || 0;

  const [reviews, statsResult] = await Promise.all([
    prisma.review.findMany({
      where: { productId, approved: true },
      orderBy: { createdAt: "desc" },
      take: limit,
      skip: offset,
    }),
    prisma.review.aggregate({
      where: { productId, approved: true },
      _avg: { rating: true },
      _count: { id: true },
    }),
  ]);

  // Get rating distribution
  const distribution = await prisma.review.groupBy({
    by: ["rating"],
    where: { productId, approved: true },
    _count: { rating: true },
  });

  const ratingDistribution: Record<number, number> = {
    1: 0,
    2: 0,
    3: 0,
    4: 0,
    5: 0,
  };
  distribution.forEach((d) => {
    ratingDistribution[d.rating] = d._count.rating;
  });

  return {
    reviews,
    stats: {
      averageRating: statsResult._avg.rating || 0,
      totalReviews: statsResult._count.id,
      ratingDistribution,
    },
  };
}

/**
 * Create a new review
 */
export async function createReview(data: {
  productId: string;
  rating: number;
  name: string;
  content?: string | null;
}): Promise<Review> {
  // Validate rating
  if (data.rating < 1 || data.rating > 5) {
    throw new Error("Rating must be between 1 and 5");
  }

  // Check if product exists
  const product = await prisma.product.findUnique({
    where: { id: data.productId },
  });
  if (!product) {
    throw new Error("Product not found");
  }

  const review = await prisma.review.create({
    data: {
      productId: data.productId,
      rating: data.rating,
      name: data.name,
      content: data.content || null,
      approved: false, // Reviews need approval by default
    },
  });

  return review;
}

/**
 * Get all reviews for admin (including unapproved)
 */
export async function getAllReviews(options?: {
  approved?: boolean;
  limit?: number;
  offset?: number;
}): Promise<{ reviews: Review[]; total: number }> {
  const where = options?.approved !== undefined
    ? { approved: options.approved }
    : {};

  const [reviews, total] = await Promise.all([
    prisma.review.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take: options?.limit || 20,
      skip: options?.offset || 0,
      include: {
        product: {
          select: { name: true, slug: true },
        },
      },
    }),
    prisma.review.count({ where }),
  ]);

  return { reviews: reviews as unknown as Review[], total };
}

/**
 * Approve a review
 */
export async function approveReview(reviewId: string): Promise<Review> {
  return prisma.review.update({
    where: { id: reviewId },
    data: { approved: true },
  });
}

/**
 * Delete a review
 */
export async function deleteReview(reviewId: string): Promise<void> {
  await prisma.review.delete({
    where: { id: reviewId },
  });
}
