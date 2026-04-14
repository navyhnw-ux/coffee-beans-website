import { View, Text } from "@tarojs/components";
import Taro, { useLoad, usePullDownRefresh } from "@tarojs/taro";
import { useCallback, useState } from "react";

import { adminFetch, getAdminToken } from "@/utils/admin-api";

import "./index.scss";

type Product = {
  id: string;
  slug: string;
  name: string;
  price: number;
  categoryId: string;
  category?: { name: string };
  published: boolean;
};

export default function AdminProductsPage() {
  const [list, setList] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!getAdminToken()) {
      Taro.redirectTo({ url: "/pages/admin/login/index" });
      return;
    }
    setLoading(true);
    try {
      const data = await adminFetch<Product[]>("/api/admin/products");
      setList(Array.isArray(data) ? data : []);
    } catch {
      setList([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useLoad(() => {
    void load();
  });

  usePullDownRefresh(() => {
    void load().finally(() => {
      Taro.stopPullDownRefresh();
    });
  });

  function goNew() {
    Taro.navigateTo({ url: "/pages/admin/products/form/index" });
  }

  function goEdit(id: string) {
    Taro.navigateTo({
      url: `/pages/admin/products/form/index?id=${encodeURIComponent(id)}`,
    });
  }

  function confirmDelete(p: Product) {
    Taro.showModal({
      title: "删除商品",
      content: `确定删除「${p.name}」？`,
      async success(res) {
        if (!res.confirm) return;
        try {
          await adminFetch(`/api/admin/products/${p.id}`, {
            method: "DELETE",
          });
          setList((prev) => prev.filter((x) => x.id !== p.id));
        } catch (e) {
          Taro.showToast({
            title: e instanceof Error ? e.message : "删除失败",
            icon: "none",
          });
        }
      },
    });
  }

  return (
    <View className="page">
      <View className="toolbar">
        <Text className="add-btn" onClick={goNew}>
          新增商品
        </Text>
      </View>

      {loading ? (
        <View className="state">加载中…</View>
      ) : list.length === 0 ? (
        <View className="state">暂无商品，点击「新增商品」</View>
      ) : (
        list.map((p) => (
          <View key={p.id} className="row">
            <Text className="row-title">{p.name}</Text>
            <Text className="row-meta">
              {p.category?.name ?? p.categoryId} · ¥{p.price} ·{" "}
              {p.published ? "上架" : "下架"}
            </Text>
            <View className="row-actions">
              <Text className="link" onClick={() => goEdit(p.id)}>
                编辑
              </Text>
              <Text className="link danger" onClick={() => confirmDelete(p)}>
                删除
              </Text>
            </View>
          </View>
        ))
      )}
    </View>
  );
}
