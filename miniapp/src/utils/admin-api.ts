import Taro from "@tarojs/taro";

import { STORAGE_ADMIN_TOKEN } from "@/constants";
import { isCloudDataEnabled } from "@/utils/cloud-mode";
import { buildAdminCloudPayload } from "@/utils/admin-cloud-map";
import { getApiBase, toAbsoluteAssetUrl } from "@/utils/api-base";
import { toRequestError } from "@/utils/request";

export function getAdminToken(): string {
  try {
    return Taro.getStorageSync(STORAGE_ADMIN_TOKEN) || "";
  } catch {
    return "";
  }
}

export function setAdminToken(token: string) {
  Taro.setStorageSync(STORAGE_ADMIN_TOKEN, token);
}

export function clearAdminToken() {
  try {
    Taro.removeStorageSync(STORAGE_ADMIN_TOKEN);
  } catch {
    /* ignore */
  }
}

type RequestInit = {
  method?: "GET" | "POST" | "PUT" | "DELETE";
  body?: unknown;
};

async function invokeAdminCloudRaw(data: Record<string, unknown>) {
  const res = await Taro.cloud.callFunction({
    name: "admin",
    data,
    timeout: 60000,
    slow: true,
  } as Parameters<typeof Taro.cloud.callFunction>[0]);
  return res.result as {
    code: number;
    data?: unknown;
    message?: string;
  };
}

async function invokeAdminCloud<T>(
  data: Record<string, unknown>
): Promise<T> {
  const r = await invokeAdminCloudRaw(data);
  if (!r || typeof r.code !== "number") {
    throw new Error("云函数 admin 返回异常");
  }
  if (r.code === 401) {
    clearAdminToken();
    Taro.redirectTo({ url: "/pages/admin/login/index" });
    throw new Error("登录已过期，请重新登录");
  }
  if (r.code !== 0) {
    throw new Error(r.message || "请求失败");
  }
  return r.data as T;
}

export async function adminFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const token = getAdminToken();
  if (!token) {
    clearAdminToken();
    Taro.redirectTo({ url: "/pages/admin/login/index" });
    throw new Error("未登录");
  }

  if (isCloudDataEnabled()) {
    const payload = buildAdminCloudPayload(
      path,
      init?.method || "GET",
      init?.body,
      token
    );
    return invokeAdminCloud<T>(payload);
  }

  const base = getApiBase();
  const url = `${base}${path.startsWith("/") ? path : `/${path}`}`;
  const method = init?.method || "GET";

  let res: Awaited<ReturnType<typeof Taro.request>>;
  try {
    res = await Taro.request({
      url,
      method,
      timeout: 30000,
      header: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      data:
        init?.body !== undefined && method !== "GET"
          ? init.body
          : undefined,
    });
  } catch (e) {
    throw toRequestError(e);
  }

  const data = res.data as Record<string, unknown> | undefined;

  if (res.statusCode === 401) {
    clearAdminToken();
    Taro.redirectTo({ url: "/pages/admin/login/index" });
    throw new Error("登录已过期，请重新登录");
  }

  if (res.statusCode >= 200 && res.statusCode < 300) {
    return data as T;
  }

  const msg =
    (data && typeof data.error === "string" && data.error) ||
    `请求失败 ${res.statusCode}`;
  throw new Error(msg);
}

export async function adminLogin(
  email: string,
  password: string
): Promise<void> {
  if (isCloudDataEnabled()) {
    const r = await invokeAdminCloudRaw({
      action: "login",
      email: email.trim(),
      password,
    });
    if (!r || typeof r.code !== "number") {
      throw new Error("云函数返回异常");
    }
    if (r.code !== 0) {
      throw new Error(r.message || "登录失败");
    }
    const payload = r.data as { token?: string } | undefined;
    if (payload?.token) {
      setAdminToken(payload.token);
      return;
    }
    throw new Error("登录失败");
  }

  const base = getApiBase();
  let res: Awaited<ReturnType<typeof Taro.request>>;
  try {
    res = await Taro.request({
      url: `${base}/api/auth/login`,
      method: "POST",
      header: { "Content-Type": "application/json" },
      data: { email, password },
      timeout: 20000,
    });
  } catch (e) {
    throw toRequestError(e);
  }
  const data = res.data as { ok?: boolean; token?: string; error?: string };
  if (res.statusCode === 200 && data?.token) {
    setAdminToken(data.token);
    return;
  }
  throw new Error(data?.error || "登录失败");
}

/** 上传图片：HTTP 模式返回站点绝对 URL；云模式返回云文件 fileID（可直接用于 Image） */
export async function adminUploadImage(tempFilePath: string): Promise<string> {
  const token = getAdminToken();
  if (!token) throw new Error("未登录");

  if (isCloudDataEnabled()) {
    const extMatch = tempFilePath.match(/\.(\w+)(?:\?|$)/);
    const ext = (extMatch?.[1] || "jpg").toLowerCase();
    const cloudPath = `coffee/${Date.now()}-${Math.random().toString(36).slice(2, 10)}.${ext}`;
    const up = await Taro.cloud.uploadFile({
      cloudPath,
      filePath: tempFilePath,
    });
    if (!up.fileID) throw new Error("上传失败");
    return up.fileID;
  }

  return new Promise((resolve, reject) => {
    Taro.uploadFile({
      url: `${getApiBase()}/api/admin/upload`,
      filePath: tempFilePath,
      name: "file",
      header: {
        Authorization: `Bearer ${token}`,
      },
      success(uploadRes) {
        if (uploadRes.statusCode !== 200) {
          try {
            const err = JSON.parse(uploadRes.data as string) as {
              error?: string;
            };
            reject(new Error(err.error || "上传失败"));
          } catch {
            reject(new Error(`上传失败 ${uploadRes.statusCode}`));
          }
          return;
        }
        try {
          const json = JSON.parse(uploadRes.data as string) as { url?: string };
          if (!json.url) {
            reject(new Error("上传响应无效"));
            return;
          }
          resolve(toAbsoluteAssetUrl(json.url));
        } catch {
          reject(new Error("解析上传结果失败"));
        }
      },
      fail(err) {
        reject(toRequestError(err));
      },
    });
  });
}

export { toAbsoluteAssetUrl };
