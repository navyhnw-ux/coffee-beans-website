import { NextRequest } from "next/server";

export const dynamic = "force-dynamic";
import {
  getCategoryById,
  searchProducts,
  getProducts,
  getProductsByCategoryId,
} from "@/lib/data";
import { mpJsonFail, mpJsonOk, MP_ERR_INTERNAL } from "@/lib/mp-api-response";
import { serializeProductListItem } from "@/lib/mp-helpers";

export async function GET(request: NextRequest) {
  try {
    const origin = request.nextUrl.origin;
    const searchParams = request.nextUrl.searchParams;

    // Get parameters
    const categoryParam = searchParams.get("category");
    const limitParam = searchParams.get("limit");
    const pageParam = searchParams.get("page");
    const searchQuery = searchParams.get("search");
    const minPriceParam = searchParams.get("minPrice");
    const maxPriceParam = searchParams.get("maxPrice");
    const sortByParam = searchParams.get("sortBy");

    // Check if we're using search/filter functionality
    const hasSearch = searchQuery && searchQuery.trim();
    const hasPriceFilter = minPriceParam || maxPriceParam;
    const hasSorting = sortByParam && ["price_asc", "price_desc", "name", "newest"].includes(sortByParam);

    if (hasSearch || hasPriceFilter || hasSorting || pageParam) {
      // Use search functionality
      const page = pageParam ? parseInt(pageParam, 10) : 1;
      const limit = limitParam ? Math.min(50, parseInt(limitParam, 10)) : 12;

      const result = await searchProducts({
        query: searchQuery || undefined,
        categoryId: categoryParam || undefined,
        minPrice: minPriceParam ? parseFloat(minPriceParam) : undefined,
        maxPrice: maxPriceParam ? parseFloat(maxPriceParam) : undefined,
        sortBy: (sortByParam as "price_asc" | "price_desc" | "name" | "newest") || "newest",
        page,
        limit,
      });

      const data = result.data.map((p) => serializeProductListItem(p, origin));
      return mpJsonOk({
        list: data,
        pagination: result.pagination,
      });
    }

    // Legacy behavior for backward compatibility
    const hasCategory = categoryParam != null && categoryParam !== "";

    let list;
    if (hasCategory) {
      const categoryInfo = await getCategoryById(categoryParam!);
      list = categoryInfo
        ? await getProductsByCategoryId(categoryParam!)
        : [];
    } else {
      list = await getProducts();
    }

    if (limitParam != null && limitParam !== "") {
      const n = parseInt(limitParam, 10);
      if (!Number.isNaN(n) && n > 0) {
        const cap = Math.min(n, 50);
        list = list.slice(0, cap);
      }
    }

    const data = list.map((p) => serializeProductListItem(p, origin));
    return mpJsonOk(data);
  } catch (e) {
    console.error("[mp/products]", e);
    return mpJsonFail(
      MP_ERR_INTERNAL,
      "服务暂时不可用",
      500
    );
  }
}
