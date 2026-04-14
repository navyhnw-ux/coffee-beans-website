/// <reference types="@tarojs/taro" />

declare module "*.png";
declare module "*.gif";
declare module "*.jpg";
declare module "*.jpeg";
declare module "*.svg";
declare module "*.css";
declare module "*.less";
declare module "*.scss";
declare module "*.sass";
declare module "*.styl";

declare namespace NodeJS {
  interface ProcessEnv {
    NODE_ENV: "development" | "production";
    TARO_ENV:
      | "weapp"
      | "swan"
      | "alipay"
      | "h5"
      | "rn"
      | "tt"
      | "qq"
      | "jd"
      | "harmony"
      | "jdrn";
    /** 在 .env.* 中配置，见 miniapp/.env.development */
    TARO_APP_API_BASE: string;
    /** 非空时启用微信云开发：数据走云函数 mp/admin，与 TARO_APP_API_BASE 解耦 */
    TARO_APP_CLOUD_ENV: string;
  }
}
