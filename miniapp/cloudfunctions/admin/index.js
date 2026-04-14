const cloud = require("wx-server-sdk");
const bcrypt = require("bcryptjs");
const { SignJWT, jwtVerify } = require("jose");

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });
const db = cloud.database();

const SECRET = new TextEncoder().encode(
  process.env.SESSION_SECRET || "default-secret-change-in-production"
);

function ok(data, message = "ok") {
  return { code: 0, data, message };
}

function fail(code, message) {
  return { code, data: null, message };
}

function newProductId() {
  return (
    "c" +
    Date.now().toString(36) +
    Math.random().toString(36).slice(2, 12)
  );
}

async function verifyToken(token) {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, SECRET);
    return payload.email;
  } catch {
    return null;
  }
}

async function requireAdmin(token) {
  const email = await verifyToken(token);
  if (!email) return fail(401, "未登录");
  return { email };
}

function normSlug(s) {
  return String(s || "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "-");
}

function parseFlavor(v) {
  if (Array.isArray(v)) return v;
  if (typeof v === "string") {
    try {
      return JSON.parse(v || "[]");
    } catch {
      return [];
    }
  }
  return [];
}

async function getProductByField(field, value) {
  const { data } = await db
    .collection("products")
    .where({ [field]: value })
    .limit(1)
    .get();
  return data[0] || null;
}

function serializeProduct(doc) {
  if (!doc) return null;
  const flavor = parseFlavor(doc.flavor);
  return {
    id: doc.id,
    slug: doc.slug,
    name: doc.name,
    intro: doc.intro ?? null,
    price: doc.price,
    spec: doc.spec || "",
    origin: doc.origin || "",
    flavor,
    categoryId: doc.categoryId,
    image: doc.image || "",
    sortOrder: doc.sortOrder ?? 0,
    published: doc.published !== false,
  };
}

async function withCategory(p) {
  if (!p) return null;
  const base = serializeProduct(p);
  let category = undefined;
  if (p.categoryId) {
    const { data } = await db
      .collection("categories")
      .where({ id: p.categoryId })
      .limit(1)
      .get();
    if (data.length) {
      const c = data[0];
      category = { id: c.id, name: c.name };
    }
  }
  return { ...base, category };
}

exports.main = async (event) => {
  const { action, token, ...payload } = event || {};

  try {
    if (action === "login") {
      const { email, password } = payload;
      if (!email || !password) return fail(400, "缺少邮箱或密码");
      const { data } = await db
        .collection("admins")
        .where({ email })
        .limit(1)
        .get();
      if (!data.length) return fail(401, "邮箱或密码错误");
      const admin = data[0];
      const okPwd = await bcrypt.compare(password, admin.passwordHash);
      if (!okPwd) return fail(401, "邮箱或密码错误");
      const jwt = await new SignJWT({ email: admin.email })
        .setProtectedHeader({ alg: "HS256" })
        .setExpirationTime("7d")
        .sign(SECRET);
      return ok({ token: jwt });
    }

    if (action === "session") {
      const email = await verifyToken(token);
      if (!email) return ok({ admin: null });
      return ok({ admin: { email } });
    }

    const auth = await requireAdmin(token);
    if (auth.code) return auth;

    if (action === "categoriesList") {
      const { data } = await db
        .collection("categories")
        .orderBy("sortOrder", "asc")
        .get();
      return ok(
        data.map((d) => ({
          id: d.id,
          name: d.name,
          nameEn: d.nameEn,
          sortOrder: d.sortOrder ?? 0,
        }))
      );
    }

    if (action === "categoryCreate") {
      const { id, name, nameEn, sortOrder } = payload;
      if (!id || !name || nameEn == null)
        return fail(400, "缺少 id / name / nameEn");
      const slugId = String(id).toLowerCase().replace(/\s+/g, "-");
      const ex = await db
        .collection("categories")
        .where({ id: slugId })
        .count();
      if (ex.total > 0) return fail(400, "ID 已存在");
      await db.collection("categories").add({
        data: {
          id: slugId,
          name: String(name),
          nameEn: String(nameEn),
          sortOrder: Number(sortOrder) || 0,
        },
      });
      const { data } = await db
        .collection("categories")
        .where({ id: slugId })
        .limit(1)
        .get();
      return ok(data[0]);
    }

    if (action === "categoryUpdate") {
      const { id, name, nameEn, sortOrder } = payload;
      if (!id) return fail(400, "缺少 id");
      const doc = await db
        .collection("categories")
        .where({ id })
        .limit(1)
        .get();
      if (!doc.data.length) return fail(404, "未找到");
      const _id = doc.data[0]._id;
      const patch = {};
      if (name != null) patch.name = name;
      if (nameEn != null) patch.nameEn = nameEn;
      if (sortOrder != null) patch.sortOrder = Number(sortOrder);
      await db.collection("categories").doc(_id).update({ data: patch });
      const fresh = await db
        .collection("categories")
        .where({ id })
        .limit(1)
        .get();
      return ok(fresh.data[0]);
    }

    if (action === "categoryDelete") {
      const { id } = payload;
      if (!id) return fail(400, "缺少 id");
      const { total } = await db
        .collection("products")
        .where({ categoryId: id })
        .count();
      if (total > 0)
        return fail(400, "该分类下还有商品，请先移动或删除商品");
      const doc = await db
        .collection("categories")
        .where({ id })
        .limit(1)
        .get();
      if (!doc.data.length) return fail(404, "未找到");
      await db.collection("categories").doc(doc.data[0]._id).remove();
      return ok({ ok: true });
    }

    if (action === "productsList") {
      const { data } = await db
        .collection("products")
        .orderBy("sortOrder", "asc")
        .get();
      const list = await Promise.all(data.map((d) => withCategory(d)));
      return ok(list);
    }

    if (action === "productGet") {
      const { id } = payload;
      if (!id) return fail(400, "缺少 id");
      const p = await getProductByField("id", id);
      if (!p) return fail(404, "未找到");
      return ok(await withCategory(p));
    }

    if (action === "productCreate") {
      const {
        slug,
        name,
        intro,
        price,
        spec,
        origin,
        flavor,
        categoryId,
        image,
        sortOrder,
        published,
      } = payload;
      if (!slug || !name || !categoryId)
        return fail(400, "缺少 slug / name / categoryId");
      const slugNorm = normSlug(slug);
      const { total } = await db
        .collection("products")
        .where({ slug: slugNorm })
        .count();
      if (total > 0) return fail(400, "slug 已存在");
      const id = newProductId();
      await db.collection("products").add({
        data: {
          id,
          slug: slugNorm,
          name: String(name),
          intro: intro != null ? String(intro) : null,
          price: Number(price) || 0,
          spec: String(spec || ""),
          origin: String(origin || ""),
          flavor: Array.isArray(flavor) ? flavor : [],
          categoryId: String(categoryId),
          image: String(image || ""),
          sortOrder: Number(sortOrder) || 0,
          published: published !== false,
        },
      });
      const p = await getProductByField("id", id);
      return ok(await withCategory(p));
    }

    if (action === "productUpdate") {
      const { id, ...rest } = payload;
      if (!id) return fail(400, "缺少 id");
      const doc = await getProductByField("id", id);
      if (!doc) return fail(404, "未找到");
      const patch = {};
      if (rest.slug != null) patch.slug = normSlug(rest.slug);
      if (rest.name != null) patch.name = String(rest.name);
      if (rest.intro != null) patch.intro = String(rest.intro);
      if (rest.price != null) patch.price = Number(rest.price);
      if (rest.spec != null) patch.spec = String(rest.spec);
      if (rest.origin != null) patch.origin = String(rest.origin);
      if (rest.flavor != null)
        patch.flavor = Array.isArray(rest.flavor) ? rest.flavor : [];
      if (rest.categoryId != null) patch.categoryId = String(rest.categoryId);
      if (rest.image != null) patch.image = String(rest.image);
      if (rest.sortOrder != null) patch.sortOrder = Number(rest.sortOrder);
      if (rest.published != null) patch.published = Boolean(rest.published);
      if (patch.slug) {
        const { data: sameSlug } = await db
          .collection("products")
          .where({ slug: patch.slug })
          .get();
        if (sameSlug.some((x) => x.id !== id))
          return fail(400, "slug 已存在");
      }
      await db.collection("products").doc(doc._id).update({ data: patch });
      const p = await getProductByField("id", id);
      return ok(await withCategory(p));
    }

    if (action === "productDelete") {
      const { id } = payload;
      if (!id) return fail(400, "缺少 id");
      const doc = await getProductByField("id", id);
      if (!doc) return fail(404, "未找到");
      await db.collection("products").doc(doc._id).remove();
      return ok({ ok: true });
    }

    return fail(400, "未知 action");
  } catch (e) {
    console.error(e);
    return fail(500, String(e.message || "服务错误"));
  }
};
