import path from "node:path";

import { defineConfig, type UserConfigExport } from "@tarojs/cli";
import TsconfigPathsPlugin from "tsconfig-paths-webpack-plugin";
import CopyWebpackPlugin from "copy-webpack-plugin";
import devConfig from "./dev";
import prodConfig from "./prod";

const tabAssetsFrom = path.join(__dirname, "..", "src", "assets");
const tabAssetsTo = path.join(__dirname, "..", "dist", "assets");

// https://docs.taro.zone/docs/config-detail
export default defineConfig<"webpack5">(async (merge) => {
  const baseConfig: UserConfigExport<"webpack5"> = {
    projectName: "coffee-beans-miniapp",
    date: "2026-4-5",
    designWidth: 750,
    deviceRatio: {
      640: 2.34 / 2,
      750: 1,
      375: 2,
      828: 1.81 / 2,
    },
    sourceRoot: "src",
    outputRoot: "dist",
    plugins: ["@tarojs/plugin-generator"],
    // 小程序运行时无 Node 的 process；必须在此处把 .env 里的值编译进包，否则会报 process is not defined
    defineConstants: {
      "process.env.TARO_APP_API_BASE": JSON.stringify(
        process.env.TARO_APP_API_BASE ?? ""
      ),
      "process.env.TARO_APP_CLOUD_ENV": JSON.stringify(
        process.env.TARO_APP_CLOUD_ENV ?? ""
      ),
    },
    copy: {
      patterns: [],
      options: {},
    },
    framework: "react",
    compiler: "webpack5",
    cache: {
      enable: false,
    },
    mini: {
      postcss: {
        pxtransform: {
          enable: true,
          config: {},
        },
        cssModules: {
          enable: false,
          config: {
            namingPattern: "module",
            generateScopedName: "[name]__[local]___[hash:base64:5]",
          },
        },
      },
      webpackChain(chain) {
        chain.resolve.plugin("tsconfig-paths").use(TsconfigPathsPlugin);
        chain.plugin("copy-tab-assets").use(CopyWebpackPlugin, [
          {
            patterns: [
              {
                from: tabAssetsFrom,
                to: tabAssetsTo,
                noErrorOnMissing: true,
              },
            ],
          },
        ]);
      },
    },
    h5: {
      publicPath: "/",
      staticDirectory: "static",
      output: {
        filename: "js/[name].[hash:8].js",
        chunkFilename: "js/[name].[chunkhash:8].js",
      },
      miniCssExtractPluginOption: {
        ignoreOrder: true,
        filename: "css/[name].[hash].css",
        chunkFilename: "css/[name].[chunkhash].css",
      },
      postcss: {
        autoprefixer: {
          enable: true,
          config: {},
        },
        cssModules: {
          enable: false,
          config: {
            namingPattern: "module",
            generateScopedName: "[name]__[local]___[hash:base64:5]",
          },
        },
      },
      webpackChain(chain) {
        chain.resolve.plugin("tsconfig-paths").use(TsconfigPathsPlugin);
      },
    },
  };

  if (process.env.NODE_ENV === "development") {
    return merge({}, baseConfig, devConfig);
  }
  return merge({}, baseConfig, prodConfig);
});
