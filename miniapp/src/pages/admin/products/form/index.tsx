import {
  View,
  Text,
  Input,
  Textarea,
  Picker,
  Switch,
  Image,
  ScrollView,
} from "@tarojs/components";
import Taro, { useLoad } from "@tarojs/taro";
import { useState } from "react";

import {
  adminFetch,
  adminUploadImage,
  getAdminToken,
} from "@/utils/admin-api";

import "./index.scss";

type Category = { id: string; name: string };

type Product = {
  id: string;
  slug: string;
  name: string;
  intro: string | null;
  price: number;
  spec: string;
  origin: string;
  flavor: string[];
  categoryId: string;
  image: string;
  sortOrder: number;
  published: boolean;
};

export default function AdminProductFormPage() {
  const [editId, setEditId] = useState<string | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [catIndex, setCatIndex] = useState(0);
  const [slug, setSlug] = useState("");
  const [name, setName] = useState("");
  const [intro, setIntro] = useState("");
  const [price, setPrice] = useState("");
  const [spec, setSpec] = useState("200g/袋");
  const [origin, setOrigin] = useState("");
  const [flavor, setFlavor] = useState("");
  const [image, setImage] = useState("");
  const [sortOrder, setSortOrder] = useState("0");
  const [published, setPublished] = useState(true);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  useLoad((opts) => {
    if (!getAdminToken()) {
      Taro.redirectTo({ url: "/pages/admin/login/index" });
      return;
    }
    const id = opts.id ? String(opts.id) : "";
    setEditId(id || null);
    Taro.setNavigationBarTitle({
      title: id ? "编辑商品" : "新增商品",
    });
    void (async () => {
      try {
        const cats = await adminFetch<Category[]>("/api/admin/categories");
        setCategories(Array.isArray(cats) ? cats : []);
        if (id) {
          const p = await adminFetch<Product>(`/api/admin/products/${id}`);
          setSlug(p.slug);
          setName(p.name);
          setIntro(p.intro ?? "");
          setPrice(String(p.price));
          setSpec(p.spec || "200g/袋");
          setOrigin(p.origin || "");
          setFlavor((p.flavor || []).join("、"));
          setImage(p.image || "");
          setSortOrder(String(p.sortOrder ?? 0));
          setPublished(p.published !== false);
          const idx = (Array.isArray(cats) ? cats : []).findIndex(
            (c) => c.id === p.categoryId
          );
          setCatIndex(idx >= 0 ? idx : 0);
        } else if (cats.length) {
          setCatIndex(0);
        }
      } catch (e) {
        setError(e instanceof Error ? e.message : "加载失败");
      } finally {
        setLoading(false);
      }
    })();
  });

  function categoryId(): string {
    return categories[catIndex]?.id || "";
  }

  async function pickImage() {
    setError("");
    setUploading(true);
    try {
      const res = await Taro.chooseMedia({
        count: 1,
        mediaType: ["image"],
        sourceType: ["album", "camera"],
      });
      const path = res.tempFiles[0]?.tempFilePath;
      if (!path) return;
      const url = await adminUploadImage(path);
      setImage(url);
    } catch (e) {
      setError(e instanceof Error ? e.message : "选择或上传失败");
    } finally {
      setUploading(false);
    }
  }

  async function save() {
    setError("");
    if (!name.trim()) {
      setError("请填写名称");
      return;
    }
    if (!slug.trim() && !editId) {
      setError("请填写 Slug");
      return;
    }
    if (!categoryId()) {
      setError("请选择分类");
      return;
    }
    const flavorArr = flavor
      .split(/[、,，]/)
      .map((s) => s.trim())
      .filter(Boolean);
    const body = {
      slug: slug.trim() || undefined,
      name: name.trim(),
      intro: intro.trim() || null,
      price: Number(price) || 0,
      spec: spec.trim(),
      origin: origin.trim(),
      flavor: flavorArr,
      categoryId: categoryId(),
      image: image.trim(),
      sortOrder: Number(sortOrder) || 0,
      published,
    };
    setSaving(true);
    try {
      if (editId) {
        await adminFetch(`/api/admin/products/${editId}`, {
          method: "PUT",
          body,
        });
      } else {
        await adminFetch("/api/admin/products", {
          method: "POST",
          body: { ...body, slug: slug.trim().toLowerCase().replace(/\s+/g, "-") },
        });
      }
      Taro.showToast({ title: "已保存", icon: "success" });
      setTimeout(() => {
        Taro.navigateBack();
      }, 400);
    } catch (e) {
      setError(e instanceof Error ? e.message : "保存失败");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <View className="page">
        <Text>加载中…</Text>
      </View>
    );
  }

  return (
    <ScrollView scrollY className="page">
      {error ? <Text className="err">{error}</Text> : null}

      <View className="field">
        <Text className="label">Slug（URL，英文）</Text>
        <Input
          className="input"
          value={slug}
          onInput={(e) => setSlug(e.detail.value)}
          placeholder="yirgacheffe"
        />
      </View>
      <View className="field">
        <Text className="label">名称 *</Text>
        <Input
          className="input"
          value={name}
          onInput={(e) => setName(e.detail.value)}
          placeholder="商品名"
        />
      </View>
      <View className="field">
        <Text className="label">简介</Text>
        <Textarea
          className="textarea"
          value={intro}
          onInput={(e) => setIntro(e.detail.value)}
          placeholder="简介"
        />
      </View>
      <View className="row2">
        <View className="field">
          <Text className="label">价格 *</Text>
          <Input
            className="input"
            type="digit"
            value={price}
            onInput={(e) => setPrice(e.detail.value)}
          />
        </View>
        <View className="field">
          <Text className="label">规格</Text>
          <Input
            className="input"
            value={spec}
            onInput={(e) => setSpec(e.detail.value)}
            placeholder="200g/袋"
          />
        </View>
      </View>
      <View className="field">
        <Text className="label">产地</Text>
        <Input
          className="input"
          value={origin}
          onInput={(e) => setOrigin(e.detail.value)}
        />
      </View>
      <View className="field">
        <Text className="label">风味（顿号或逗号分隔）</Text>
        <Input
          className="input"
          value={flavor}
          onInput={(e) => setFlavor(e.detail.value)}
          placeholder="柑橘、焦糖"
        />
      </View>
      <View className="field">
        <Text className="label">分类 *</Text>
        {categories.length ? (
          <Picker
            mode="selector"
            range={categories}
            rangeKey="name"
            value={catIndex}
            onChange={(e) => setCatIndex(Number(e.detail.value))}
          >
            <View className="picker-val">
              {categories[catIndex]?.name || "请选择"}
            </View>
          </Picker>
        ) : (
          <Text className="picker-val">暂无分类，请先在后台添加</Text>
        )}
      </View>
      <View className="field">
        <Text className="label">图片 URL 或上传</Text>
        <Input
          className="input"
          value={image}
          onInput={(e) => setImage(e.detail.value)}
          placeholder="https://..."
        />
        <View className="upload-row">
          <Text className="upload-btn" onClick={pickImage}>
            {uploading ? "上传中…" : "上传图片"}
          </Text>
          {image ? (
            <Image className="preview" src={image} mode="aspectFill" />
          ) : null}
        </View>
      </View>
      <View className="field">
        <Text className="label">排序（数字越小越靠前）</Text>
        <Input
          className="input"
          type="number"
          value={sortOrder}
          onInput={(e) => setSortOrder(e.detail.value)}
        />
      </View>
      <View className="switch-row">
        <Switch
          checked={published}
          onChange={(e) => setPublished(e.detail.value)}
          color="#3d2914"
        />
        <Text className="switch-label">上架展示</Text>
      </View>

      <View className="actions">
        <Text className="btn-ghost" onClick={() => Taro.navigateBack()}>
          取消
        </Text>
        <Text
          className="btn-primary"
          onClick={() => void save()}
          style={{ opacity: saving ? 0.6 : 1 }}
        >
          {saving ? "保存中…" : "保存"}
        </Text>
      </View>
    </ScrollView>
  );
}
