export default defineAppConfig({
  pages: [
    "pages/index/index",
    "pages/products/index",
    "pages/detail/index",
    "pages/admin/login/index",
    "pages/admin/home/index",
    "pages/admin/products/index",
    "pages/admin/products/form/index",
    "pages/admin/categories/index",
  ],
  window: {
    backgroundTextStyle: "dark",
    navigationBarBackgroundColor: "#f9f6f0",
    navigationBarTitleText: "咖啡豆",
    navigationBarTextStyle: "black",
    backgroundColor: "#f9f6f0",
  },
  tabBar: {
    color: "#6b5744",
    selectedColor: "#3d2914",
    backgroundColor: "#f9f6f0",
    borderStyle: "black",
    list: [
      {
        pagePath: "pages/index/index",
        text: "首页",
        iconPath: "assets/tab-home.png",
        selectedIconPath: "assets/tab-home-active.png",
      },
      {
        pagePath: "pages/products/index",
        text: "豆单",
        iconPath: "assets/tab-list.png",
        selectedIconPath: "assets/tab-list-active.png",
      },
    ],
  },
});
