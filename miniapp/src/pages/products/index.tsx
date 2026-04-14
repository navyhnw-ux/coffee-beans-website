import { View, Text, Image } from "@tarojs/components";
import Taro, { useDidShow, usePullDownRefresh } from "@tarojs/taro";
import { useCallback, useEffect, useState } from "react";

import { STORAGE_PENDING_CATEGORY } from "@/constants";
import type { Category, ProductListItem } from "@/types/api";
import { toAbsoluteAssetUrl } from "@/utils/api-base";
import { getJSON } from "@/utils/request";

import "./index.scss";

export default function ProductsPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [activeCategory, setActiveCategory] = useState("");
  const [products, setProducts] = useState<ProductListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadCategories = useCallback(async () => {
    try {
      const list = await getJSON<Category[]>("/api/mp/categories");
      setCategories(list);
    } catch (e) {
      setError(e instanceof Error ? e.message : "分类加载失败");
    }
  }, []);

  const loadProducts = useCallback(async (categoryId: string) => {
    setLoading(true);
    setError("");
    try {
      const q = categoryId
        ? `?category=${encodeURIComponent(categoryId)}`
        : "";
      const list = await getJSON<ProductListItem[]>(`/api/mp/products${q}`);
      setProducts(list);
    } catch (e) {
      setError(e instanceof Error ? e.message : "豆单加载失败");
    } finally {
      setLoading(false);
    }
  }, []);

  useDidShow(() => {
    try {
      const pending = Taro.getStorageSync(STORAGE_PENDING_CATEGORY);
      if (pending !== undefined && pending !== null && pending !== "") {
        Taro.removeStorageSync(STORAGE_PENDING_CATEGORY);
        setActiveCategory(String(pending));
      }
    } catch {
      /* ignore */
    }
  });

  useEffect(() => {
    void loadCategories();
  }, [loadCategories]);

  useEffect(() => {
    void loadProducts(activeCategory);
  }, [activeCategory, loadProducts]);

  usePullDownRefresh(() => {
    Promise.all([loadCategories(), loadProducts(activeCategory)]).finally(
      () => {
        Taro.stopPullDownRefresh();
      }
    );
  });

  const selectCategory = (id: string) => {
    setActiveCategory(id);
  };

  const goDetail = (slug: string) => {
    Taro.navigateTo({
      url: `/pages/detail/index?slug=${encodeURIComponent(slug)}`,
    });
  };

  return (
    <View className="page">
      <View className="toolbar">
        <View className="chips">
          <View
            className={`chip ${activeCategory === "" ? "active" : ""}`}
            onClick={() => selectCategory("")}
          >
            全部
          </View>
          {categories.map((c) => (
            <View
              key={c.id}
              className={`chip ${activeCategory === c.id ? "active" : ""}`}
              onClick={() => selectCategory(c.id)}
            >
              {c.name}
            </View>
          ))}
        </View>
      </View>

      {error ? <View className="state err">{error}</View> : null}

      {loading ? (
        <View className="state">加载中…</View>
      ) : !error && products.length === 0 ? (
        <View className="empty">暂无豆子</View>
      ) : !error ? (
        <View className="grid">
          {products.map((p) => (
            <View
              key={p.slug}
              className="card"
              onClick={() => goDetail(p.slug)}
            >
              <Image
                className="img"
                src={toAbsoluteAssetUrl(p.image)}
                mode="aspectFill"
              />
              <View className="body">
                <Text className="name">{p.name}</Text>
                <Text className="price">¥{p.price}</Text>
              </View>
            </View>
          ))}
        </View>
      ) : null}
    </View>
  );
}
