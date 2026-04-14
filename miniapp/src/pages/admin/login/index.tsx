import { View, Text, Input, Button } from "@tarojs/components";
import Taro, { useLoad } from "@tarojs/taro";
import { useState } from "react";

import { adminLogin, getAdminToken } from "@/utils/admin-api";

import "./index.scss";

export default function AdminLoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useLoad(() => {
    if (getAdminToken()) {
      Taro.redirectTo({ url: "/pages/admin/home/index" });
    }
  });

  async function handleLogin() {
    setError("");
    setLoading(true);
    try {
      await adminLogin(email.trim(), password);
      Taro.redirectTo({ url: "/pages/admin/home/index" });
    } catch (e) {
      setError(e instanceof Error ? e.message : "登录失败");
    } finally {
      setLoading(false);
    }
  }

  return (
    <View className="page">
      <Text className="title">管理后台</Text>
      <Text className="hint">使用与网页 /admin 相同的管理员账号</Text>

      <View className="field">
        <Text className="label">邮箱</Text>
        <Input
          className="input"
          type="text"
          placeholder="admin@example.com"
          value={email}
          onInput={(e) => setEmail(e.detail.value)}
        />
      </View>
      <View className="field">
        <Text className="label">密码</Text>
        <Input
          className="input"
          password
          placeholder="密码"
          value={password}
          onInput={(e) => setPassword(e.detail.value)}
        />
      </View>

      {error ? <Text className="err">{error}</Text> : null}

      <Button className="btn" disabled={loading} onClick={handleLogin}>
        {loading ? "登录中…" : "登录"}
      </Button>

      <View className="back" onClick={() => Taro.navigateBack()}>
        返回
      </View>
    </View>
  );
}
