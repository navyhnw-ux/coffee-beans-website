import { prisma } from "@/lib/prisma";
import {
  PaginationParams,
  PaginatedResult,
  normalizePaginationParams,
  createPaginatedResult,
} from "./pagination";

export type Category = {
  id: string;
  name: string;
  nameEn: string;
  sortOrder: number;
};

export type Product = {
  id: string;
  slug: string;
  name: string;
  intro: string | null;
  price: number;
  spec: string;
  origin: string;
  flavor: string[];
  categoryId: string;
  image: string;
  sortOrder: number;
  published: boolean;
};

function toProduct(row: {
  id: string;
  slug: string;
  name: string;
  intro: string | null;
  price: number;
  spec: string;
  origin: string;
  flavor: string;
  categoryId: string;
  image: string;
  sortOrder: number;
  published: boolean;
}): Product {
  return {
    ...row,
    price: Math.round(row.price * 100) / 100, // Round to 2 decimal places
    flavor: JSON.parse(row.flavor || "[]") as string[],
  };
}

export async function getCategories(): Promise<Category[]> {
  const list = await prisma.category.findMany({
    orderBy: { sortOrder: "asc" },
  });
  return list;
}

export async function getProducts(): Promise<Product[]> {
  const list = await prisma.product.findMany({
    where: { published: true },
    orderBy: { sortOrder: "asc" },
  });
  return list.map(toProduct);
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  const row = await prisma.product.findFirst({
    where: { slug, published: true },
  });
  return row ? toProduct(row) : null;
}

export async function getProductsByCategoryId(
  categoryId: string
): Promise<Product[]> {
  const list = await prisma.product.findMany({
    where: { categoryId, published: true },
    orderBy: { sortOrder: "asc" },
  });
  return list.map(toProduct);
}

export async function getCategoryById(
  id: string
): Promise<Category | null> {
  const row = await prisma.category.findUnique({ where: { id } });
  return row;
}

/**
 * Get paginated products
 */
export async function getProductsPaginated(
  params: PaginationParams = {}
): Promise<PaginatedResult<Product>> {
  const { page, limit, skip } = normalizePaginationParams(params);

  const [products, total] = await Promise.all([
    prisma.product.findMany({
      where: { published: true },
      skip,
      take: limit,
      orderBy: { sortOrder: "asc" },
    }),
    prisma.product.count({ where: { published: true } }),
  ]);

  return createPaginatedResult(
    products.map(toProduct),
    total,
    page,
    limit
  );
}

/**
 * Search params for products
 */
export interface ProductSearchParams {
  query?: string;
  categoryId?: string;
  minPrice?: number;
  maxPrice?: number;
  sortBy?: "price_asc" | "price_desc" | "name" | "newest";
  page?: number;
  limit?: number;
}

/**
 * Search products with filters, sorting, and pagination
 */
export async function searchProducts(
  params: ProductSearchParams = {}
): Promise<PaginatedResult<Product>> {
  const {
    query,
    categoryId,
    minPrice,
    maxPrice,
    sortBy = "newest",
    page = 1,
    limit = 12,
  } = params;

  const skip = (Math.max(1, page) - 1) * Math.min(100, Math.max(1, limit));

  // Build where clause
  const where: {
    published: boolean;
    categoryId?: string;
    OR?: Array<{ name?: { contains: string }; intro?: { contains: string }; origin?: { contains: string } }>;
    price?: { gte?: number; lte?: number };
  } = {
    published: true,
  };

  if (categoryId) {
    where.categoryId = categoryId;
  }

  if (query && query.trim()) {
    const searchTerm = query.trim();
    where.OR = [
      { name: { contains: searchTerm } },
      { intro: { contains: searchTerm } },
      { origin: { contains: searchTerm } },
    ];
  }

  if (minPrice !== undefined || maxPrice !== undefined) {
    where.price = {};
    if (minPrice !== undefined) {
      where.price.gte = minPrice;
    }
    if (maxPrice !== undefined) {
      where.price.lte = maxPrice;
    }
  }

  // Build orderBy clause
  let orderBy: { price?: "asc" | "desc"; name?: "asc"; createdAt?: "desc" };
  switch (sortBy) {
    case "price_asc":
      orderBy = { price: "asc" };
      break;
    case "price_desc":
      orderBy = { price: "desc" };
      break;
    case "name":
      orderBy = { name: "asc" };
      break;
    case "newest":
    default:
      orderBy = { createdAt: "desc" };
      break;
  }

  const [products, total] = await Promise.all([
    prisma.product.findMany({
      where,
      skip,
      take: limit,
      orderBy,
    }),
    prisma.product.count({ where }),
  ]);

  return createPaginatedResult(
    products.map(toProduct),
    total,
    page,
    limit
  );
}
