import { NextRequest } from "next/server";

export const dynamic = "force-dynamic";
import { getCategoryById, getProductBySlug } from "@/lib/data";
import {
  mpJsonFail,
  mpJsonOk,
  MP_ERR_INTERNAL,
  MP_ERR_NOT_FOUND,
} from "@/lib/mp-api-response";
import { serializeProductDetail } from "@/lib/mp-helpers";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;
    const origin = request.nextUrl.origin;
    const product = await getProductBySlug(slug);
    if (!product) {
      return mpJsonFail(MP_ERR_NOT_FOUND, "商品不存在或已下架", 404);
    }
    const category = await getCategoryById(product.categoryId);
    const data = {
      ...serializeProductDetail(product, origin),
      category: category
        ? {
            id: category.id,
            name: category.name,
            nameEn: category.nameEn,
          }
        : null,
    };
    return mpJsonOk(data);
  } catch (e) {
    console.error("[mp/products/slug]", e);
    return mpJsonFail(
      MP_ERR_INTERNAL,
      "服务暂时不可用",
      500
    );
  }
}
