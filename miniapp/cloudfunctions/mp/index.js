const cloud = require("wx-server-sdk");

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });
const db = cloud.database();
const _ = db.command;

function ok(data, message = "ok") {
  return { code: 0, data, message };
}

function fail(code, message) {
  return { code, data: null, message };
}

function getErrMsg(err) {
  if (!err) return "unknown error";
  if (typeof err === "string") return err;
  if (typeof err.message === "string" && err.message) return err.message;
  try {
    return JSON.stringify(err);
  } catch {
    return String(err);
  }
}

function parseFlavor(raw) {
  if (Array.isArray(raw)) return raw;
  if (typeof raw !== "string") return [];
  try {
    const v = JSON.parse(raw || "[]");
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
}

function serializeList(doc) {
  const flavor = parseFlavor(doc.flavor);
  return {
    id: doc.id,
    slug: doc.slug,
    name: doc.name,
    intro: doc.intro ?? null,
    price: doc.price,
    flavor,
    categoryId: doc.categoryId,
    image: doc.image || "",
  };
}

function serializeDetail(doc) {
  return {
    ...serializeList(doc),
    spec: doc.spec || "",
    origin: doc.origin || "",
  };
}

exports.main = async (event) => {
  const { action, category, limit, slug } = event || {};

  try {
    if (action === "ping") {
      return ok({
        pong: true,
        env: process.env.TCB_ENV || process.env.SCF_NAMESPACE || "unknown",
        time: Date.now(),
      });
    }

    if (action === "categories") {
      const { data } = await db
        .collection("categories")
        .orderBy("sortOrder", "asc")
        .limit(200)
        .get();
      const list = data.map((d) => ({
        id: d.id,
        name: d.name,
        nameEn: d.nameEn,
        sortOrder: d.sortOrder ?? 0,
      }));
      return ok(list);
    }

    if (action === "products") {
      // 与 Next 一致：未写 published 视为上架；仅明确 false 时下架
      const pubOk = { published: _.neq(false) };
      const query = category
        ? _.and([{ categoryId: category }, pubOk])
        : pubOk;
      const { data } = await db
        .collection("products")
        .where(query)
        .orderBy("sortOrder", "asc")
        .limit(1000)
        .get();
      let list = data.map(serializeList);
      if (limit != null && limit !== "") {
        const n = parseInt(String(limit), 10);
        if (!Number.isNaN(n) && n > 0) {
          list = list.slice(0, Math.min(n, 50));
        }
      }
      return ok(list);
    }

    if (action === "product") {
      if (!slug) return fail(40001, "缺少 slug");
      const { data } = await db
        .collection("products")
        .where(
          _.and([{ slug }, { published: _.neq(false) }])
        )
        .limit(1)
        .get();
      if (!data.length) return fail(40401, "商品不存在或已下架");
      const p = data[0];
      let cat = null;
      if (p.categoryId) {
        const c = await db
          .collection("categories")
          .where({ id: p.categoryId })
          .limit(1)
          .get();
        if (c.data.length) {
          const d = c.data[0];
          cat = { id: d.id, name: d.name, nameEn: d.nameEn };
        }
      }
      return ok({ ...serializeDetail(p), category: cat });
    }

    return fail(40001, "未知 action");
  } catch (e) {
    console.error(e);
    return fail(50001, `服务暂时不可用: ${getErrMsg(e)}`);
  }
};
