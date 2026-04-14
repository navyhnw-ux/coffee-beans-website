/** 非空时：前台与后台数据均走微信云开发（云函数 + 云数据库），不再请求 Next /api */
export function isCloudDataEnabled(): boolean {
  const env = process.env.TARO_APP_CLOUD_ENV;
  return typeof env === "string" && env.trim().length > 0;
}

export function getCloudEnvId(): string {
  return (process.env.TARO_APP_CLOUD_ENV || "").trim();
}
