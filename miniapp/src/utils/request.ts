import Taro from "@tarojs/taro";

import { isCloudDataEnabled } from "./cloud-mode";
import { getApiBase } from "./api-base";

/** 微信失败回调常返回 { errMsg } 而非 Error，统一转成可读错误 */
export function toRequestError(err: unknown): Error {
  if (err instanceof Error) {
    if (/timeout/i.test(err.message) && !err.message.includes("云函数")) {
      return new Error(
        `${err.message}。若为云开发：请把云函数 mp 控制台超时调到 ≥20s 并重新部署；小程序端已使用较长 callFunction 等待。`
      );
    }
    return err;
  }
  if (err && typeof err === "object" && "errMsg" in err) {
    const msg = String((err as { errMsg?: unknown }).errMsg || "").trim();
    if (
      msg.includes("合法域名") ||
      msg.includes("domain list") ||
      msg.includes("url not in domain list")
    ) {
      return new Error(
        `${msg}。请在开发者工具：详情 → 本地设置 → 勾选「不校验合法域名、web-view…」`
      );
    }
    if (
      msg.includes("127.0.0.1") ||
      msg.includes("localhost") ||
      msg.includes("connect fail") ||
      msg.includes("连接")
    ) {
      return new Error(
        `${msg}。请确认电脑已执行 npm run dev；真机预览请把 miniapp/.env.development 里 TARO_APP_API_BASE 改为电脑局域网 IP（如 http://192.168.x.x:3000）后重新编译小程序`
      );
    }
    if (
      msg.includes("callFunction:fail") &&
      (msg.includes("timeout") || msg.includes("超时"))
    ) {
      return new Error(
        `${msg}。云函数调用超时：① 云开发控制台把 mp 的「超时时间」调到 ≥20s；② 重新部署 mp；③ 小程序端已加长 callFunction 等待（仍超时再看云函数日志）。`
      );
    }
    return new Error(msg || "网络请求失败");
  }
  return new Error(String(err ?? "网络请求失败"));
}

/**
 * 小程序端 callFunction 默认等待时间很短，云函数冷启动容易报 timeout。
 * timeout / slow 以微信客户端实际支持为准，类型定义里可能未列出。
 */
function callMpCloud(data: Record<string, unknown>) {
  return Taro.cloud.callFunction({
    name: "mp",
    data,
    timeout: 60000,
    slow: true,
  } as Parameters<typeof Taro.cloud.callFunction>[0]);
}

function unwrapMp<T>(result: unknown): T {
  const r = result as { code: number; data: T; message?: string };
  if (!r || typeof r.code !== "number") {
    throw new Error("云函数返回格式异常");
  }
  if (r.code !== 0) {
    throw new Error(
      `[mp:${r.code}] ${r.message || "请求失败"}`
    );
  }
  return r.data;
}

async function getJSONFromCloud<T>(path: string): Promise<T> {
  const [pathname, queryStr] = path.split("?");
  const params = new URLSearchParams(queryStr || "");

  try {
    if (pathname === "/api/mp/categories") {
      const res = await callMpCloud({ action: "categories" });
      return unwrapMp<T>(res.result);
    }

    if (pathname === "/api/mp/products") {
      const category = params.get("category") || "";
      const limit = params.get("limit") || "";
      const res = await callMpCloud({
        action: "products",
        category: category || undefined,
        limit: limit || undefined,
      });
      return unwrapMp<T>(res.result);
    }

    const m = pathname.match(/^\/api\/mp\/products\/(.+)$/);
    if (m) {
      const slug = decodeURIComponent(m[1]);
      const res = await callMpCloud({ action: "product", slug });
      return unwrapMp<T>(res.result);
    }
  } catch (e) {
    throw toRequestError(e);
  }

  throw new Error(`云开发模式不支持该接口：${path}`);
}

/**
 * 对接 Next `lib/mp-api-response`：`{ code, data, message }`。
 * 若配置了 TARO_APP_CLOUD_ENV，则改走云函数 `mp`。
 */
export async function request<T>(path: string): Promise<T> {
  if (isCloudDataEnabled()) {
    return getJSONFromCloud<T>(path) as Promise<T>;
  }

  const root = getApiBase();
  const url = `${root}${path.startsWith("/") ? path : `/${path}`}`;

  let res: Taro.request.SuccessCallbackResult;
  try {
    res = await Taro.request({
      url,
      method: "GET",
      timeout: 20000,
      header: {
        "Content-Type": "application/json",
      },
    });
  } catch (err) {
    throw toRequestError(err);
  }

  if (res.statusCode >= 200 && res.statusCode < 300) {
    const body = res.data as unknown;
    if (typeof body === "string") {
      throw new Error(
        "接口返回非 JSON（请确认 Next 已启动、TARO_APP_API_BASE 地址正确）"
      );
    }
    const rec = body as Record<string, unknown>;
    if (rec && typeof rec.code === "number" && rec.code !== 0) {
      throw new Error(
        typeof rec.message === "string" ? rec.message : "请求失败"
      );
    }
    return body as T;
  }

  const body = res.data as Record<string, unknown> | string | undefined;
  const msg =
    (body &&
      typeof body === "object" &&
      (typeof body.message === "string"
        ? body.message
        : typeof body.error === "string"
          ? body.error
          : null)) ||
    `请求失败 ${res.statusCode}`;
  throw new Error(msg);
}

export async function getJSON<T>(path: string): Promise<T> {
  if (isCloudDataEnabled()) {
    return getJSONFromCloud<T>(path);
  }
  const envelope = await request<{ code: number; data: T; message: string }>(
    path
  );
  if (!envelope || typeof envelope !== "object" || !("data" in envelope)) {
    throw new Error("接口返回格式异常（缺少 data）");
  }
  return envelope.data;
}
