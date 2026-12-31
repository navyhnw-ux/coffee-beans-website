import test from "node:test";
import assert from "node:assert/strict";
import { readdir } from "node:fs/promises";
import { createHash } from "node:crypto";
import sharp from "sharp";
import notes from "../app/atelier.json" with { type: "json" };
import menu from "../app/menu.json" with { type: "json" };
import { families, matchesFamily } from "../app/flavour.ts";

test("seven product folders each contain a pack and six distinct readable plates", async () => {
  const ids = menu.map((m) => m.productId).sort();
  const root = new URL("../media/atelier/", import.meta.url);
  assert.deepEqual((await readdir(root)).sort(), ids);
  assert.deepEqual(Object.keys(notes).sort(), ids);
  const hashes = new Set();
  for (const id of ids) {
    const dir = new URL(id + "/", root);
    const files = (await readdir(dir)).sort();
    assert.deepEqual(files, ["01", "02", "03", "04", "05", "06", "pack"].map(k => k + ".webp"));
    for (const file of files) {
      const input = sharp(new URL(file, dir).pathname);
      const {width, height, format} = await input.metadata();
      assert.equal(format, "webp");
      assert.equal(width, file === "pack.webp" ? 1080 : 1440);
      assert.equal(width * 4, height * 3);
      const pixels = await input.resize(108).raw().toBuffer();
      const hash = createHash("sha256").update(pixels).digest("hex");
      assert(!hashes.has(hash), id + "/" + file);
      hashes.add(hash);
    }
  }
  assert.equal(hashes.size, 49);
});

test("seasonal notes match the explorer, without implying blind box contents", () => {
  assert.deepEqual(notes.blind_box, []);
  for (const [id, words] of Object.entries(notes)) {
    if (id === "blind_box") continue;
    assert.equal(new Set(words).size, 3);
    for (const word of words) assert(families.some((f) => matchesFamily([word], f.id)), word);
  }
});

test("seasonal categories distinguish blind boxes and preserve new types", async () => {
  const { menuKind } = await import("../app/flavour.ts");
  assert.equal(menuKind({ id: "blind-box", kind: "组合" }), "盲盒");
  for (const kind of ["拼配", "单品", "挂耳", "组合"]) {
    assert.equal(menuKind({ id: "other", kind }), kind);
  }
});
