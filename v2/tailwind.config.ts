export default {
  content: ["./app/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        paper: {
          DEFAULT: "#F5F3EE", // 主背景：未漂白牛皮纸/米白
          dark: "#EAE6DD", // 次级区域/悬停底色
        },
        forest: {
          DEFAULT: "#1B3B2B", // 品牌主色：包装深绿
          deep: "#12281D", // 深色烘焙舱段背景
          muted: "#2E5240",
        },
        ink: {
          DEFAULT: "#1C1C1A", // 主文字：炭黑
          muted: "#68665F", // 辅助说明/元数据
        },
        roast: {
          green: "#7A8B74", // 生豆青灰
          cinnamon: "#B87A4B", // 一爆肉桂色
          espresso: "#3B2314", // 深烘焦糖色
        },
        line: "rgba(28, 28, 26, 0.12)", // 编辑式极细分割线
      },
      fontFamily: {
        serif: ["var(--font-noto-serif-sc)", "Georgia", "serif"],
        sans: ["var(--font-inter)", "var(--font-noto-sans-sc)", "sans-serif"],
        mono: ["var(--font-jetbrains-mono)", "monospace"],
      },
    },
  },
};
