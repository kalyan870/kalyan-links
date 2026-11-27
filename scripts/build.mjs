import { cp, mkdir, rm } from "node:fs/promises";

const output = new URL("../dist/", import.meta.url);
await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });
const items = ["index.html", "css", "js", "public", "favicon.svg", "robots.txt", "sitemap.xml", "_headers"];
if (!process.argv.includes("--static")) items.push("admin.html");
for (const item of items) {
  await cp(new URL(`../${item}`, import.meta.url), new URL(`../dist/${item}`, import.meta.url), { recursive: true });
}
