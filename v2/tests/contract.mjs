import { test } from "node:test";
import assert from "node:assert/strict";
import { snapshot, transition, transitions } from "../app/batch.ts";
import { publicFields } from "../api/published.mjs";
import ids from "../app/ids.json" with { type: "json" };
test("batch conserves mass and reservation through shipment", () => {
  let p = "pending";
  for (const [action, phase, available, onHand] of [
    ["release", "released", 0, 0],
    ["pack", "packed", 3, 3],
    ["order", "reserved", 2, 3],
    ["accept", "accepted", 2, 3],
    ["ship", "shipped", 2, 2],
  ]) {
    p = transition(p, action);
    const s = snapshot(p);
    assert.deepEqual([p, s.available, s.onHand], [phase, available, onHand]);
    assert.equal(transition(p, action), p);
    assert.equal(s.bulk + 200 * (s.onHand + s.dispatched), 600);
    assert.equal(s.available + s.reserved, s.onHand);
  }
  assert.equal(snapshot(p).trace, "TB-01 → TB-01-P01 → ORD-001");
  assert.equal(transition(p, "cancel"), p);
});
test("cancellation restores stock without deleting the order", () => {
  for (const phase of ["reserved", "accepted"]) {
    const s = snapshot(transition(phase, "cancel"));
    assert.deepEqual(
      [s.available, s.reserved, s.dispatched, s.order],
      [3, 0, 0, "ORD-001"],
    );
  }
});
test("cannot skip phases and reset never reuses an active reservation", () => {
  for (const p of Object.keys(transitions)) {
    assert.equal(transition(p, "reset"), "pending");
    for (const action of [
      "release",
      "pack",
      "order",
      "accept",
      "ship",
      "cancel",
    ])
      if (!(action in transitions[p])) assert.equal(transition(p, action), p);
  }
});
test("published fields are whitelisted and rollback removes overrides", () => {
  const data = {
    content: {
      beans: {
        sidamo: {
          name: "新名称",
          notes: ["茶"],
          cost: 1,
          price: 42,
          image: "external",
        },
        other: { name: "unknown" },
        huila: { notes: [123] },
      },
    },
  };
  assert.deepEqual(publicFields(data, ids), {
    sidamo: { name: "新名称", notes: ["茶"] },
  });
  assert.deepEqual(publicFields({ content: {} }, ids), {});
  assert.deepEqual(publicFields({ content: null }, ids), {});
  assert.throws(() => publicFields({}, ids));
});
import { sample, time } from "../app/curve.ts";
test("RoR agrees with temperature derivative and first crack precedes development", () => {
  assert.equal(time(660), "11:00");
  assert.equal(sample(510).stage, 3);
  assert.equal(sample(660).stage, 5);
  for (let t = 1; t < 660; t++)
    assert(
      Math.abs(
        (sample(t + 1).temp - sample(t - 1).temp) * 30 - sample(t).rate,
      ) < 0.001,
    );
});
test("package sizes preserve remaining bulk, reserved and dispatched mass", () => {
  for (const grams of [100, 150, 200])
    for (let w = grams; w <= 600; w += grams)
      for (const phase of Object.keys(transitions)) {
        const s = snapshot(phase, grams, w);
        assert.equal(s.bulk + (s.onHand + s.dispatched) * grams, 600);
        assert.equal(s.available + s.reserved, s.onHand);
      }
  for (const weight of [0, 199, 605, 800, NaN])
    assert.throws(() => snapshot("packed", 200, weight));
});
test("only approved public text and contact hosts are exposed", () => {
  const site = {
    home: { title: "标题" },
    contact: { email: "a@example.org", wechatUrl: "https://weixin.qq.com/" },
  };
  assert.deepEqual(
    publicFields(
      {
        content: {
          ...site,
          contact: {
            ...site.contact,
            xiaohongshuUrl: "https://xiaohongshu.com.fake.com/",
          },
          os: { trialEnabled: true },
          draft: "private",
        },
      },
      ids,
    ),
    { site: { ...site, os: { trialEnabled: true } } },
  );
});

test("runtime rejects unsupported package sizes and invalid batch identifiers", () => {
  for (const grams of [0, 50, 300, -100, NaN, Infinity, "200"])
    assert.throws(() => snapshot("packed", grams, 600), RangeError);
  for (const serial of [0, -1, 1.5, NaN, Infinity, "1"])
    assert.throws(() => snapshot("packed", 200, 600, serial), RangeError);
});
import legacy from "../api/cms/published.mjs";
test("legacy endpoint uses the fixed V1 host without forwarding cookies or serving drafts", async (t) => {
  const mock = t.mock.method(globalThis, "fetch", async () =>
    Response.json({
      content: { home: { title: "ok" }, draft: "hidden" },
      revisionId: "hidden",
    }),
  );
  const res = {
    setHeader(k, v) {
      assert.equal(v, "private, no-store");
    },
    status(n) {
      this.code = n;
      return this;
    },
    json(x) {
      return x;
    },
    end() {},
  };
  await legacy({ method: "POST" }, res);
  assert.equal(res.code, 405);
  assert.equal(mock.mock.callCount(), 0);
  assert.deepEqual(
    await legacy({ method: "GET", headers: { cookie: "test" } }, res),
    { content: { home: { title: "ok" } } },
  );
  const [url, opts] = mock.mock.calls[0].arguments;
  assert.equal(
    url,
    "https://tbcoffee-website-v1-rc.vercel.app/api/cms/published",
  );
  assert.equal(opts.headers, undefined);
  assert.equal(opts.redirect, "error");
});
test("dynamic catalogue publishes complete products only and drops private fields", () => {
  const v = {
    name: "验收",
    spec: "200g",
    price: 2000,
    kind: "单品",
    packaging: "assets/one.webp",
    beans: "assets/two.webp",
    cupping: "assets/three.webp",
    recipe: "never public",
  };
  const x = publicFields(
    {
      content: {
        beans: {
          "coffee-one": v,
          "coffee-two": { ...v, listed: false },
          "coffee-three": { ...v, beans: "javascript:bad" },
          sidamo: { ...v, listed: false },
        },
      },
    },
    ids,
  );
  assert.deepEqual(Object.keys(x).sort(), ["coffee-one", "sidamo"]);
  assert.deepEqual(x.sidamo, { listed: false });
  assert.equal(x["coffee-one"].price, 2000);
  assert(!("recipe" in x["coffee-one"]));
});

import menu from "../app/menu.json" with { type: "json" };
import { project } from "../api/retail.mjs";
test("OS seven products, distinct SKUs and blind box unit", () => {
  assert.deepEqual(
    menu.map((m) => m.productId),
    [
      "rock_blend_1",
      "rock_blend_2",
      "spark_blend",
      "kitano_blend",
      "ethiopia_sidama",
      "ethiopia_yirgacheffe",
      "blind_box",
    ],
  );
  assert.equal(
    new Set(menu.flatMap((m) => m.skus.map((s) => s.skuId))).size,
    19,
  );
  assert.deepEqual(
    menu[6].skus.map((s) => [s.skuId, s.netWeightGrams, s.priceMinor]),
    [["blind_box_18x4", 72, 1990]],
  );
});
test("retail projection rejects mixed products, ambiguous SKUs and incomplete media", () => {
  const m = menu[0],
    s = m.skus[0],
    row = {
      ...s,
      priceText: "¥45.80",
      priceKind: "official",
      availability: "in_stock",
      cost: 10,
    };
  const data = (skus, productId = m.productId) => ({
    ok: true,
    value: { product: { skus, productId } },
  });
  for (const d of [
    undefined,
    data([row], "blind_box"),
    data([row, row]),
    data([{ ...row, priceText: "¥1" }]),
    data([{ ...row, netWeightGrams: 1 }]),
  ])
    assert.deepEqual(project(m, d).skuState, {});
  const images = Array.from({ length: 6 }, (_, i) => {
    const assetKey = m.productId + "/0" + (i + 1) + ".webp";
    return {
      assetKey,
      url: "https://example.invalid/v1/" + assetKey,
      position: i + 1,
    };
  });
  const manifest = {
    ok: true,
    value: { version: 1, products: [{ productId: m.productId, images }] },
  };
  assert.deepEqual(project(m, data([row]), manifest), {
    skuState: { [s.skuId]: "in_stock" },
    images: images.map((x) => x.url),
  });
  const list = manifest.value.products;
  assert.deepEqual(
    project(m, null, {
      ok: true,
      value: { version: 1, products: [...list, ...list] },
    }).images,
    [],
  );
  images[1].url = images[1].url.replace("v1/", "v2/");
  assert.deepEqual(project(m, null, manifest).images, []);
  images[1].url = "javascript:invalid";
  assert.deepEqual(project(m, null, manifest).images, []);
});
test("CMS video and studio records accept only public fields and preserve delistings", () => {
  const input = {
    content: {
      home: { heroVideo: "https://example.invalid/demo.mp4" },
      sections: { studio: { title: "筹备记录", internal: "private" } },
      beans: { kitano: { listed: false, name: "deleted" } },
    },
  };
  assert.deepEqual(publicFields(input, ids), {
    site: { studio: { title: "筹备记录" }, home: input.content.home },
    kitano: { listed: false },
  });
  input.content.home.heroVideo += "?key=private";
  assert(!publicFields(input, ids).site.home);
});

import handler from "../api/published.mjs";
test("published content retries a transient read once and never invents success", async (t) => {
  let queue = [];
  const calls = t.mock.method(globalThis, "fetch", async (url, options) => {
    assert.equal(
      url,
      "https://tbcoffee-website-v1-rc.vercel.app/api/cms/published",
    );
    assert.equal(options.cache, "no-store");
    assert.equal(options.redirect, "error");
    assert(options.signal instanceof AbortSignal);
    const status = queue.shift();
    if (status === 0) throw Error("network unavailable");
    return Response.json({ content: { home: { title: "测试" } } }, { status });
  });
  for (const [statuses, expected] of [
    [[503, 200], 200],
    [[0, 200], 200],
    [[502, 504], 503],
    [[403], 503],
    [[0, 0], 503],
  ]) {
    queue = [...statuses];
    const start = calls.mock.callCount();
    const result = await handler(
      { method: "GET" },
      {
        setHeader(k, v) {
          assert.equal(v, "no-store");
        },
        status(code) {
          return {
            json(data) {
              return { code, data };
            },
          };
        },
      },
    );
    assert.equal(result.code, expected);
    assert.equal(calls.mock.callCount() - start, statuses.length);
    if (expected === 200) assert.equal(result.data.site.home.title, "测试");
    else assert(result.data.error);
  }
});
import { families, matchesFamily } from "../app/flavour.ts";
import retail from "../api/retail.mjs";
test("sensory groups require exact, recorded notes and allow overlap", () => {
  assert.equal(families.length, 6);
  assert(matchesFamily(["黑巧克力", "烤杏仁"], "nuts"));
  assert(matchesFamily(["黑巧克力", "烤杏仁"], "chocolate"));
  assert(!matchesFamily(["无黑巧克力"], "chocolate"));
  assert(!matchesFamily([], "citrus"));
  assert(!matchesFamily(["柠檬柑橘"], "unknown"));
});
test("503 never supplies fake inventory and upstream requests are anonymous", async (t) => {
  const requests = t.mock.method(globalThis, "fetch", async (url, options) => {
    assert.equal(options.headers, undefined);
    assert.equal(options.redirect, "error");
    assert.equal(options.cache, "no-store");
    assert.match(
      url,
      /^https:\/\/app\.tbcoffeeos\.com\/api\/mp\/v1\/catalog\//,
    );
    return Response.json({ code: "CLOUD_STORAGE_REQUIRED" }, { status: 503 });
  });
  const result = await retail(
    {
      method: "GET",
      query: { id: "blind_box" },
      headers: { cookie: "private" },
    },
    {
      setHeader(k, v) {
        assert.equal(v, "no-store");
      },
      status(code) {
        assert.equal(code, 200);
        return { json: (data) => data };
      },
    },
  );
  assert.equal(requests.mock.callCount(), 2);
  assert.deepEqual(result, {
    catalogStatus: "unavailable",
    images: [],
    skuState: {},
  });
});

test("legacy CMS contact uses approved hosts and omits private contact fields", async (t) => {
  const email = "hello@example.com";
  const wechatUrl = "https://mp.weixin.qq.com/s/coffee";
  t.mock.method(globalThis, "fetch", async () => Response.json({
    content: {
      contact: { email, wechatUrl, xiaohongshuUrl: "https://xiaohongshu.com.example.org", internal: "private" },
      nav: { "coffee.html": "本季豆单" },
    },
  }));
  const res = {
    setHeader() {},
    status(code) { assert.equal(code, 200); return this; },
    json(data) { return data; },
  };
  assert.deepEqual(await legacy({ method: "GET" }, res), {
    content: { contact: { email, wechatUrl }, nav: { "coffee.html": "本季豆单" } },
  });
});
