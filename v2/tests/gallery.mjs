import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import sharp from "sharp";
import ids from "../app/ids.json" with {type:"json"};
import map from "../../brand-preview/bean-image-map.json" with {type:"json"};

test("sixteen archive entries have distinct readable packaging, beans and cupping images", async () => {
  assert.equal(ids.length,16);
  assert.deepEqual(Object.keys(map.images).sort(),[...ids].sort());
  const hashes = new Set();
  for (const id of ids) {
    for (const slot of ["packaging","beans","cupping"]) {
      const name = map.images[id][slot];
      assert.match(name,/^[-\w]+\.webp$/);
      const image = await readFile(new URL("../../brand-preview/assets/"+name,import.meta.url));
      assert.equal((await sharp(image).metadata()).format,"webp");
      await sharp(image).resize(32).toBuffer();
      hashes.add(createHash("sha256").update(image).digest("hex"));
    }
  }
  assert.equal(hashes.size,48);
});
