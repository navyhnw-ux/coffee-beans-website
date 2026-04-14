/**
 * 将原 Next 管理接口路径映射为云函数 `admin` 的 action + 字段
 */
export function buildAdminCloudPayload(
  path: string,
  method: string,
  body: unknown,
  token: string
): Record<string, unknown> {
  const p = path.startsWith("/api/") ? path.slice(5) : path.replace(/^\//, "");

  if (p === "auth/session" && method === "GET") {
    return { action: "session", token };
  }

  if (p === "admin/categories" && method === "GET") {
    return { action: "categoriesList", token };
  }

  if (p === "admin/categories" && method === "POST") {
    return {
      action: "categoryCreate",
      token,
      ...(typeof body === "object" && body != null ? (body as object) : {}),
    };
  }

  const cm = p.match(/^admin\/categories\/([^/]+)$/);
  if (cm && method === "PUT") {
    return {
      action: "categoryUpdate",
      token,
      id: cm[1],
      ...(typeof body === "object" && body != null ? (body as object) : {}),
    };
  }
  if (cm && method === "DELETE") {
    return { action: "categoryDelete", token, id: cm[1] };
  }

  if (p === "admin/products" && method === "GET") {
    return { action: "productsList", token };
  }

  if (p === "admin/products" && method === "POST") {
    return {
      action: "productCreate",
      token,
      ...(typeof body === "object" && body != null ? (body as object) : {}),
    };
  }

  const pm = p.match(/^admin\/products\/([^/]+)$/);
  if (pm && method === "GET") {
    return { action: "productGet", token, id: pm[1] };
  }
  if (pm && method === "PUT") {
    return {
      action: "productUpdate",
      token,
      id: pm[1],
      ...(typeof body === "object" && body != null ? (body as object) : {}),
    };
  }
  if (pm && method === "DELETE") {
    return { action: "productDelete", token, id: pm[1] };
  }

  throw new Error(`云开发模式不支持该管理接口：${method} ${path}`);
}
