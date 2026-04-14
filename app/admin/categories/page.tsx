"use client";

import { useEffect, useState } from "react";

type Category = { id: string; name: string; nameEn: string; sortOrder: number };

export default function AdminCategoriesPage() {
  const [list, setList] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Category | null>(null);
  const [adding, setAdding] = useState(false);
  const [formId, setFormId] = useState("");
  const [formName, setFormName] = useState("");
  const [formNameEn, setFormNameEn] = useState("");
  const [formSort, setFormSort] = useState("0");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  function load() {
    fetch("/api/admin/categories")
      .then((r) => r.json())
      .then((data) => setList(Array.isArray(data) ? data : []))
      .catch(() => setList([]))
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    load();
  }, []);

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

  function cancel() {
    setAdding(false);
    setEditing(null);
    setError("");
  }

  async function handleSave() {
    setError("");
    setSaving(true);
    try {
      if (adding) {
        const res = await fetch("/api/admin/categories", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            id: formId.trim().toLowerCase().replace(/\s+/g, "-"),
            name: formName.trim(),
            nameEn: formNameEn.trim(),
            sortOrder: Number(formSort) || 0,
          }),
        });
        if (!res.ok) {
          const data = await res.json();
          throw new Error(data.error || "创建失败");
        }
        load();
        cancel();
      } else if (editing) {
        const res = await fetch(`/api/admin/categories/${editing.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: formName.trim(),
            nameEn: formNameEn.trim(),
            sortOrder: Number(formSort) || 0,
          }),
        });
        if (!res.ok) {
          const data = await res.json();
          throw new Error(data.error || "更新失败");
        }
        load();
        cancel();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "保存失败");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(c: Category) {
    if (!confirm(`确定删除分类「${c.name}」？其下商品需先移走。`)) return;
    const res = await fetch(`/api/admin/categories/${c.id}`, { method: "DELETE" });
    if (res.ok) {
      load();
      cancel();
    } else {
      const data = await res.json();
      alert(data.error || "删除失败");
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="font-display text-2xl font-semibold text-espresso">
          分类管理
        </h1>
        {!adding && !editing && (
          <button
            type="button"
            onClick={startAdd}
            className="rounded-lg bg-espresso px-4 py-2 text-sm font-medium text-cream hover:bg-roast"
          >
            新增分类
          </button>
        )}
      </div>

      {(adding || editing) && (
        <div className="mt-6 rounded-xl border border-sand/50 bg-white p-6">
          <h2 className="font-display text-lg font-semibold text-espresso">
            {adding ? "新增分类" : "编辑分类"}
          </h2>
          <div className="mt-4 grid max-w-md gap-4 sm:grid-cols-2">
            <div className={adding ? "" : "opacity-70"}>
              <label className="block text-sm font-medium text-roast/80">ID（英文，用于 URL）</label>
              <input
                value={formId}
                onChange={(e) => setFormId(e.target.value)}
                disabled={!!editing}
                className="mt-1 w-full rounded-lg border border-sand/60 px-3 py-2 disabled:bg-sand/10"
                placeholder="light-roast"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-roast/80">排序</label>
              <input
                type="number"
                value={formSort}
                onChange={(e) => setFormSort(e.target.value)}
                className="mt-1 w-full rounded-lg border border-sand/60 px-3 py-2"
              />
            </div>
          </div>
          <div className="mt-4 max-w-md space-y-4">
            <div>
              <label className="block text-sm font-medium text-roast/80">中文名</label>
              <input
                value={formName}
                onChange={(e) => setFormName(e.target.value)}
                className="mt-1 w-full rounded-lg border border-sand/60 px-3 py-2"
                placeholder="浅烘焙"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-roast/80">英文名</label>
              <input
                value={formNameEn}
                onChange={(e) => setFormNameEn(e.target.value)}
                className="mt-1 w-full rounded-lg border border-sand/60 px-3 py-2"
                placeholder="Light Roast"
              />
            </div>
          </div>
          {error && <p className="mt-4 text-sm text-red-600">{error}</p>}
          <div className="mt-4 flex gap-3">
            <button
              type="button"
              onClick={handleSave}
              disabled={saving || !formId.trim() || !formName.trim()}
              className="rounded-lg bg-espresso px-4 py-2 text-sm font-medium text-cream hover:bg-roast disabled:opacity-60"
            >
              {saving ? "保存中…" : "保存"}
            </button>
            <button
              type="button"
              onClick={cancel}
              className="rounded-lg border border-sand/60 px-4 py-2 text-sm text-roast/90 hover:bg-sand/20"
            >
              取消
            </button>
          </div>
        </div>
      )}

      {loading ? (
        <p className="mt-6 text-roast/70">加载中…</p>
      ) : (
        <div className="mt-6 overflow-hidden rounded-xl border border-sand/50 bg-white">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-sand/50 bg-sand/20">
                <th className="px-4 py-3 font-medium text-espresso">ID</th>
                <th className="px-4 py-3 font-medium text-espresso">中文名</th>
                <th className="px-4 py-3 font-medium text-espresso">英文名</th>
                <th className="px-4 py-3 font-medium text-espresso">排序</th>
                <th className="px-4 py-3 font-medium text-espresso">操作</th>
              </tr>
            </thead>
            <tbody>
              {list.map((c) => (
                <tr key={c.id} className="border-b border-sand/30">
                  <td className="px-4 py-3 font-mono text-roast/80">{c.id}</td>
                  <td className="px-4 py-3">{c.name}</td>
                  <td className="px-4 py-3 text-roast/80">{c.nameEn}</td>
                  <td className="px-4 py-3">{c.sortOrder}</td>
                  <td className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => startEdit(c)}
                      className="text-bark hover:underline"
                    >
                      编辑
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(c)}
                      className="ml-4 text-red-600 hover:underline"
                    >
                      删除
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
