import { getCategories } from "@/lib/data";
import { mpJsonFail, mpJsonOk, MP_ERR_INTERNAL } from "@/lib/mp-api-response";

export async function GET() {
  try {
    const list = await getCategories();
    return mpJsonOk(list);
  } catch (e) {
    console.error("[mp/categories]", e);
    return mpJsonFail(
      MP_ERR_INTERNAL,
      "服务暂时不可用",
      500
    );
  }
}
