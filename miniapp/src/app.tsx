import { PropsWithChildren } from "react";
import Taro, { useLaunch } from "@tarojs/taro";

import { getCloudEnvId, isCloudDataEnabled } from "@/utils/cloud-mode";

import "./app.scss";

export default function App({ children }: PropsWithChildren) {
  useLaunch(() => {
    if (isCloudDataEnabled()) {
      Taro.cloud.init({
        env: getCloudEnvId(),
        traceUser: true,
      });
    }
  });

  return children;
}
