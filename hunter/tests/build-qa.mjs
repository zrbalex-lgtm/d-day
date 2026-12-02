import { build } from "esbuild";
import { mkdir, readFile, writeFile, cp } from "node:fs/promises";
import path from "node:path";
await mkdir("preview/qa/admin", { recursive: true });
await cp("assets", "preview/qa/assets", { recursive: true });
await build({
  entryPoints: ["src/player.js", "src/admin.js"],
  outdir: "preview/qa/assets",
  bundle: true,
  format: "esm",
  plugins: [
    {
      name: "qa",
      setup(b) {
        b.onResolve({ filter: /^\.\/api\.js$/ }, () => ({
          path: path.resolve("tests/qa-api.js"),
        }));
      },
    },
  ],
});
for (const f of ["index.html", "admin/index.html"]) {
  let html = await readFile(f, "utf8");
  html = html.replace(
    '<div id="app">',
    '<div style="background:#69431b;padding:5px;text-align:center;color:white">QA FIXTURE · No real data is changed</div><div id="app">',
  );
  await writeFile("preview/qa/" + f, html);
}
await writeFile(
  "preview/responsive.html",
  `<!doctype html><html><head><meta charset="utf-8"><title>Hunter responsive QA</title></head><body style="background:#252a38;color:white;font-family:sans-serif"><h1>Hunter · viewport checks</h1><p>390 × 844 / 768 × 1024 · isolated fixtures</p><div style="display:flex;gap:20px;align-items:start"><iframe title="Phone" id="phone" src="qa/?profile=00000000-0000-4000-a000-000000000002" style="width:390px;height:844px;border:0;flex-shrink:0"></iframe><iframe title="Tablet" id="tablet" src="qa/?profile=00000000-0000-4000-a000-000000000003" style="width:768px;height:1024px;border:0;flex-shrink:0"></iframe></div></body></html>`,
);
console.log("QA prepared");
