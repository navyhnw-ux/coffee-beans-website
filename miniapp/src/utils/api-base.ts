const DEV_API_FALLBACK = "http://127.0.0.1:3000";
const LOCAL_PLACEHOLDER = "/assets/bean-placeholder.svg";

/** 与前台接口共用：Next 站点根 URL（无尾斜杠） */
export function getApiBase(): string {
  let raw = (process.env.TARO_APP_API_BASE || "").trim().replace(/\/$/, "");
  if (!raw || raw.includes("example.com")) {
    raw = DEV_API_FALLBACK;
  }
  return raw;
}

function hasConfiguredApiBase(): boolean {
  const raw = (process.env.TARO_APP_API_BASE || "").trim();
  return !!raw && !raw.includes("example.com");
}

function isLocalOrLanBase(base: string): boolean {
  const t = base.toLowerCase();
  return (
    t.includes("127.0.0.1") ||
    t.includes("localhost") ||
    t.includes("192.168.") ||
    t.includes("10.") ||
    t.includes("172.16.")
  );
}

function isCloudMode(): boolean {
  const env = (process.env.TARO_APP_CLOUD_ENV || "").trim();
  return env.length > 0;
}

/** 将站内相对路径（如 /uploads/x.jpg）转为可请求的绝对地址；云 fileID 原样返回 */
export function toAbsoluteAssetUrl(pathOrUrl: string): string {
  const t = (pathOrUrl || "").trim();
  if (!t) return LOCAL_PLACEHOLDER;
  if (/^cloud:\/\//i.test(t)) return t;
  if (/^https?:\/\//i.test(t)) return t;
  // 纯云模式下，相对图若无公网站点根 URL（或仍指向本机/内网）将不可访问，直接留空避免 500 报错刷屏
  if (isCloudMode()) {
    if (!hasConfiguredApiBase()) return LOCAL_PLACEHOLDER;
    const rawBase = (process.env.TARO_APP_API_BASE || "").trim();
    if (isLocalOrLanBase(rawBase)) return LOCAL_PLACEHOLDER;
  }
  const base = getApiBase();
  return `${base}${t.startsWith("/") ? t : `/${t}`}`;
}
