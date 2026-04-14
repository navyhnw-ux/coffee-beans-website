import { View, Text } from "@tarojs/components";
import Taro, { useLoad } from "@tarojs/taro";
import { useState } from "react";

import { adminFetch, clearAdminToken, getAdminToken } from "@/utils/admin-api";

import "./index.scss";

export default function AdminHomePage() {
  const [email, setEmail] = useState("");

  useLoad(() => {
    if (!getAdminToken()) {
      Taro.redirectTo({ url: "/pages/admin/login/index" });
      return;
    }
    void (async () => {
      try {
        const s = await adminFetch<{ admin: { email: string } | null }>(
          "/api/auth/session"
        );
        setEmail(s.admin?.email || "");
      } catch {
        setEmail("");
      }
    })();
  });

  function logout() {
    Taro.showModal({
      title: "退出登录",
      content: "确定退出？",
      success(res) {
        if (res.confirm) {
          clearAdminToken();
          Taro.redirectTo({ url: "/pages/admin/login/index" });
        }
      },
    });
  }

  return (
    <View className="page">
      {email ? <Text className="email">已登录：{email}</Text> : null}

      <View className="card">
        <Text className="card-title">豆单管理</Text>
        <Text className="card-desc">新增、编辑、删除商品</Text>
        <Text
          className="card-btn"
          onClick={() =>
            Taro.navigateTo({ url: "/pages/admin/products/index" })
          }
        >
          进入
        </Text>
      </View>

      <View className="card">
        <Text className="card-title">分类管理</Text>
        <Text className="card-desc">烘焙度分类维护</Text>
        <Text
          className="card-btn"
          onClick={() =>
            Taro.navigateTo({ url: "/pages/admin/categories/index" })
          }
        >
          进入
        </Text>
      </View>

      <View className="logout" onClick={logout}>
        退出登录
      </View>
    </View>
  );
}
