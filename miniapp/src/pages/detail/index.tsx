import { View, Text, Image } from "@tarojs/components";
import Taro, { useLoad } from "@tarojs/taro";
import { useCallback, useState } from "react";

import type { ProductDetail } from "@/types/api";
import { toAbsoluteAssetUrl } from "@/utils/api-base";
import { getJSON } from "@/utils/request";

import "./index.scss";

export default function DetailPage() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [product, setProduct] = useState<ProductDetail | null>(null);

  const load = useCallback(async (slug: string) => {
    setLoading(true);
    setError("");
    try {
      const p = await getJSON<ProductDetail>(
        `/api/mp/products/${encodeURIComponent(slug)}`
      );
      setProduct(p);
      if (p?.name) {
        Taro.setNavigationBarTitle({ title: p.name });
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "加载失败");
    } finally {
      setLoading(false);
    }
  }, []);

  useLoad((options) => {
    const slug = options.slug ? decodeURIComponent(options.slug) : "";
    if (!slug) {
      setLoading(false);
      setError("缺少商品参数");
      return;
    }
    void load(slug);
  });

  if (loading) {
    return (
      <View className="page">
        <View className="state">加载中…</View>
      </View>
    );
  }

  if (error || !product) {
    return (
      <View className="page">
        <View className="state err">{error || "未找到"}</View>
      </View>
    );
  }

  return (
    <View className="page">
      <Image
        className="hero-img"
        src={toAbsoluteAssetUrl(product.image)}
        mode="aspectFill"
      />
      <View className="title">{product.name}</View>
      <View className="price">¥{product.price}</View>
      {product.category ? (
        <View className="meta">
          分类：{product.category.name}（{product.category.nameEn}）
        </View>
      ) : null}
      <View className="meta">
        产地：{product.origin} · 规格：{product.spec}
      </View>

      {product.intro ? (
        <View className="block">
          <View className="block-title">简介</View>
          <Text className="block-text">{product.intro}</Text>
        </View>
      ) : null}

      {product.flavor?.length ? (
        <View className="block">
          <View className="block-title">风味</View>
          <View className="tags">
            {product.flavor.map((f) => (
              <View key={f} className="tag">
                {f}
              </View>
            ))}
          </View>
        </View>
      ) : null}
    </View>
  );
}
