import { NextResponse } from "next/server";

/** 成功 */
export const MP_OK = 0;

/** 请求参数不合法 */
export const MP_ERR_BAD_REQUEST = 40001;

/** 资源不存在 */
export const MP_ERR_NOT_FOUND = 40401;

/** 服务端异常 */
export const MP_ERR_INTERNAL = 50001;

export type MpApiSuccess<T> = {
  code: typeof MP_OK;
  data: T;
  message: string;
};

export type MpApiFailure = {
  code: number;
  data: null;
  message: string;
};

export type MpApiBody<T> = MpApiSuccess<T> | MpApiFailure;

export function mpSuccess<T>(data: T, message = "ok"): MpApiSuccess<T> {
  return { code: MP_OK, data, message };
}

export function mpFailure(code: number, message: string): MpApiFailure {
  return { code, data: null, message };
}

export function mpJsonOk<T>(data: T, message?: string) {
  return NextResponse.json(mpSuccess(data, message));
}

export function mpJsonFail(
  code: number,
  message: string,
  status: number
) {
  return NextResponse.json(mpFailure(code, message), { status });
}
