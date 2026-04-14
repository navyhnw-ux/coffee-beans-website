import { View, Text, Image, Button } from "@tarojs/components";
import Taro, { useLoad, usePullDownRefresh } from "@tarojs/taro";
import { useCallback, useState } from "react";

import { STORAGE_PENDING_CATEGORY } from "@/constants";
import type { Category, ProductListItem } from "@/types/api";
import { toAbsoluteAssetUrl } from "@/utils/api-base";
import { getJSON } from "@/utils/request";

import "./index.scss";

export default function IndexPage() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [categories, setCategories] = useState<Category[]>([]);
  const [featured, setFeatured] = useState<ProductListItem[]>([]);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [cats, prods] = await Promise.all([
        getJSON<Category[]>("/api/mp/categories"),
        getJSON<ProductListItem[]>("/api/mp/products?limit=4"),
      ]);
      setCategories(cats);
      setFeatured(prods);
    } catch (e) {
      setError(e instanceof Error ? e.message : "加载失败");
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

  const goProductsAll = () => {
    try {
      Taro.removeStorageSync(STORAGE_PENDING_CATEGORY);
    } catch {
      /* ignore */
    }
    Taro.switchTab({ url: "/pages/products/index" });
  };

  const goProductsByCategory = (id: string) => {
    Taro.setStorageSync(STORAGE_PENDING_CATEGORY, id);
    Taro.switchTab({ url: "/pages/products/index" });
  };

  const goDetail = (slug: string) => {
    Taro.navigateTo({
      url: `/pages/detail/index?slug=${encodeURIComponent(slug)}`,
    });
  };

  return (
    <View className="page">
      <View className="hero">
        <Text className="hero-title">Three Brothers Coffee</Text>
        <Text className="hero-sub">精品咖啡豆 · 按烘焙度浏览</Text>
        <Button className="hero-btn" plain onClick={goProductsAll}>
          浏览全部豆单
        </Button>
      </View>

      {loading ? (
        <View className="state">加载中…</View>
      ) : error ? (
        <View className="state err">{error}</View>
      ) : (
        <>
          <View className="section">
            <Text className="section-title">按烘焙度选择</Text>
            <View className="cat-grid">
              {categories.map((c) => (
                <View
                  key={c.id}
                  className="cat-card"
                  onClick={() => goProductsByCategory(c.id)}
                >
                  <Text className="cat-name">{c.name}</Text>
                  <Text className="cat-en">{c.nameEn}</Text>
                </View>
              ))}
            </View>
          </View>

          <View className="section">
            <Text className="section-title">精选</Text>
            <View className="prod-grid">
              {featured.map((p) => (
                <View
                  key={p.slug}
                  className="prod-card"
                  onClick={() => goDetail(p.slug)}
                >
                  <Image
                    className="prod-img"
                    src={toAbsoluteAssetUrl(p.image)}
                    mode="aspectFill"
                  />
                  <View className="prod-body">
                    <Text className="prod-name">{p.name}</Text>
                    <Text className="prod-price">¥{p.price}</Text>
                  </View>
                </View>
              ))}
            </View>
          </View>
        </>
      )}

      <View className="footer-admin">
        <Text
          className="footer-admin-text"
          onClick={() =>
            Taro.navigateTo({ url: "/pages/admin/login/index" })
          }
        >
          店员后台
        </Text>
      </View>
    </View>
  );
}
