/**
 * 发版前检查：
 * - 纯云开发：配置了 TARO_APP_CLOUD_ENV 时，不要求 TARO_APP_API_BASE（不依赖本机 npm run dev）。
 * - 走 Next API：必须配置 https 公网 TARO_APP_API_BASE。
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const envPath = path.join(__dirname, "..", ".env.production");

function parseEnvValue(text, key) {
  for (const line of text.split("\n")) {
    const t = line.trim();
    if (!t || t.startsWith("#")) continue;
    const i = t.indexOf("=");
    if (i === -1) continue;
    const k = t.slice(0, i).trim();
    if (k !== key) continue;
    let val = t.slice(i + 1).trim();
    const hash = val.indexOf(" #");
    if (hash !== -1) val = val.slice(0, hash).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    return val;
  }
  return "";
}

if (!fs.existsSync(envPath)) {
  console.error(
    "缺少 miniapp/.env.production。可复制 .env.production.example 并填写云环境 ID 或线上接口根地址。"
  );
  process.exit(1);
}

const content = fs.readFileSync(envPath, "utf8");
const cloudEnv = parseEnvValue(content, "TARO_APP_CLOUD_ENV").trim();

if (cloudEnv) {
  console.log(
    "已配置 TARO_APP_CLOUD_ENV（纯云数据 + 云函数），跳过 TARO_APP_API_BASE 的 https 检查：",
    cloudEnv
  );
  process.exit(0);
}

const raw = parseEnvValue(content, "TARO_APP_API_BASE").trim();
const lower = raw.toLowerCase();

if (!raw) {
  console.error(
    "未配置 TARO_APP_CLOUD_ENV 时，miniapp/.env.production 须填写 TARO_APP_API_BASE（https 公网根地址）。\n" +
      "若已开通云开发，可改为填写 TARO_APP_CLOUD_ENV=你的环境ID，即可不依赖 Next 线上地址。"
  );
  process.exit(1);
}

if (!lower.startsWith("https://")) {
  console.error(
    `发版构建要求 TARO_APP_API_BASE 为 https 公网地址（当前为：${raw}）。\n` +
      "微信小程序正式环境仅允许合法 https 域名；请先把 Next 站点部署上线，再改此处后执行 npm run build:release。\n" +
      "或使用微信云开发：在 .env.production 中设置 TARO_APP_CLOUD_ENV，可不再配置 Next API。"
  );
  process.exit(1);
}

if (
  lower.includes("127.0.0.1") ||
  lower.includes("localhost") ||
  lower.includes("192.168.")
) {
  console.error(
    `发版构建不能使用内网/本机地址（当前：${raw}）。\n` +
      "请改为已部署的站点根 URL，例如 https://your-app.vercel.app"
  );
  process.exit(1);
}

console.log("TARO_APP_API_BASE 检查通过：", raw);
