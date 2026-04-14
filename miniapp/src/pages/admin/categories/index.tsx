import { View, Text, Input } from "@tarojs/components";
import Taro, { useLoad, usePullDownRefresh } from "@tarojs/taro";
import { useCallback, useState } from "react";

import { adminFetch, getAdminToken } from "@/utils/admin-api";

import "./index.scss";

type Category = {
  id: string;
  name: string;
  nameEn: string;
  sortOrder: number;
};

export default function AdminCategoriesPage() {
  const [list, setList] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [formId, setFormId] = useState("");
  const [formName, setFormName] = useState("");
  const [formNameEn, setFormNameEn] = useState("");
  const [formSort, setFormSort] = useState("0");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    if (!getAdminToken()) {
      Taro.redirectTo({ url: "/pages/admin/login/index" });
      return;
    }
    setLoading(true);
    try {
      const data = await adminFetch<Category[]>("/api/admin/categories");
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
    void load().finally(() => Taro.stopPullDownRefresh());
  });

  function startAdd() {
    setAdding(true);
    setEditing(null);
    setFormId("");
    setFormName("");
    setFormNameEn("");
    setFormSort(String(list.length + 1));
    setError("");
  }

  function startEdit(c: Category) {
    setEditing(c);
    setAdding(false);
    setFormId(c.id);
    setFormName(c.name);
    setFormNameEn(c.nameEn);
    setFormSort(String(c.sortOrder));
    setError("");
  }

  function cancelForm() {
    setAdding(false);
    setEditing(null);
    setError("");
  }

  async function saveForm() {
    setError("");
    const idNorm = formId.trim().toLowerCase().replace(/\s+/g, "-");
    if (!idNorm || !formName.trim()) {
      setError("请填写 ID 与中文名");
      return;
    }
    setSaving(true);
    try {
      if (adding) {
        await adminFetch("/api/admin/categories", {
          method: "POST",
          body: {
            id: idNorm,
            name: formName.trim(),
            nameEn: formNameEn.trim(),
            sortOrder: Number(formSort) || 0,
          },
        });
      } else if (editing) {
        await adminFetch(`/api/admin/categories/${editing.id}`, {
          method: "PUT",
          body: {
            name: formName.trim(),
            nameEn: formNameEn.trim(),
            sortOrder: Number(formSort) || 0,
          },
        });
      }
      await load();
      cancelForm();
    } catch (e) {
      setError(e instanceof Error ? e.message : "保存失败");
    } finally {
      setSaving(false);
    }
  }

  function confirmDelete(c: Category) {
    Taro.showModal({
      title: "删除分类",
      content: `确定删除「${c.name}」？其下需无商品。`,
      async success(res) {
        if (!res.confirm) return;
        try {
          await adminFetch(`/api/admin/categories/${c.id}`, {
            method: "DELETE",
          });
          await load();
          cancelForm();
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
      {!adding && !editing ? (
        <View className="toolbar">
          <Text className="add-btn" onClick={startAdd}>
            新增分类
          </Text>
        </View>
      ) : null}

      {(adding || editing) && (
        <View className="form-card">
          <Text className="form-title">
            {adding ? "新增分类" : "编辑分类"}
          </Text>
          {error ? <Text className="err">{error}</Text> : null}
          <View className="field">
            <Text className="label">ID（英文，保存后不可改）</Text>
            <Input
              className={`input ${editing ? "disabled" : ""}`}
              value={formId}
              disabled={!!editing}
              onInput={(e) => setFormId(e.detail.value)}
              placeholder="light-roast"
            />
          </View>
          <View className="field">
            <Text className="label">排序</Text>
            <Input
              className="input"
              type="number"
              value={formSort}
              onInput={(e) => setFormSort(e.detail.value)}
            />
          </View>
          <View className="field">
            <Text className="label">中文名</Text>
            <Input
              className="input"
              value={formName}
              onInput={(e) => setFormName(e.detail.value)}
              placeholder="浅烘焙"
            />
          </View>
          <View className="field">
            <Text className="label">英文名</Text>
            <Input
              className="input"
              value={formNameEn}
              onInput={(e) => setFormNameEn(e.detail.value)}
              placeholder="Light Roast"
            />
          </View>
          <View className="form-actions">
            <Text className="btn-cancel" onClick={cancelForm}>
              取消
            </Text>
            <Text
              className="btn-save"
              onClick={() => void saveForm()}
              style={{ opacity: saving ? 0.6 : 1 }}
            >
              {saving ? "保存中…" : "保存"}
            </Text>
          </View>
        </View>
      )}

      {loading ? (
        <View className="state">加载中…</View>
      ) : (
        list.map((c) => (
          <View key={c.id} className="row">
            <Text className="row-id">{c.id}</Text>
            <Text className="row-name">{c.name}</Text>
            <Text className="row-en">{c.nameEn}</Text>
            <Text className="row-en">排序 {c.sortOrder}</Text>
            <View className="row-actions">
              <Text className="link" onClick={() => startEdit(c)}>
                编辑
              </Text>
              <Text className="link danger" onClick={() => confirmDelete(c)}>
                删除
              </Text>
            </View>
          </View>
        ))
      )}
    </View>
  );
}
