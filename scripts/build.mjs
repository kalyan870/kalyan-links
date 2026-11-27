import { cp, mkdir, rm } from "node:fs/promises";

const output = new URL("../dist/", import.meta.url);
await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });
const isStatic = process.argv.includes("--static");
const items = ["index.html", "css", "public", "favicon.svg", "robots.txt", "sitemap.xml", "_headers"];
if (!isStatic) items.push("admin.html");
for (const item of items) {
  await cp(new URL(`../${item}`, import.meta.url), new URL(`../dist/${item}`, import.meta.url), { recursive: true });
}
await mkdir(new URL("../dist/js/", import.meta.url), { recursive: true });
await cp(new URL("../js/main.js", import.meta.url), new URL("../dist/js/main.js", import.meta.url));
if (!isStatic) await cp(new URL("../js/admin.js", import.meta.url), new URL("../dist/js/admin.js", import.meta.url));
