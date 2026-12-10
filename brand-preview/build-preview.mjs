import { cp, mkdir, readdir } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const source = fileURLToPath(new URL("./", import.meta.url));
const destination = resolve(process.argv[2] ?? "gallery-preview-dist");
await mkdir(destination, { recursive: true });

for (const entry of await readdir(source, { withFileTypes: true })) {
  if (entry.name === "assets" || /\.(html|css|js|json)$/.test(entry.name)) {
    await cp(resolve(source, entry.name), resolve(destination, entry.name), { recursive: true });
  }
}
if (!process.argv.includes("--v3-only")) {
  await cp(fileURLToPath(new URL("../public/gallery/", import.meta.url)),
    resolve(destination, "gallery"), { recursive: true });
  await cp(fileURLToPath(new URL("../public/cms-content.js", import.meta.url)),
    resolve(destination, "cms-content.js"));
}
