import { build } from "esbuild";
await build({
  entryPoints: ["src/player.js", "src/admin.js"],
  outdir: "assets",
  bundle: true,
  minify: true,
  format: "esm",
  target: ["es2022", "safari16"],
  legalComments: "eof",
});
