#!/usr/bin/env node
// Smoke check for the themed login image: the app answers (/healthy), and the highrank theme's public assets
// (stylesheet and a font) are served. Without the assets the highrank pages render unstyled.
//
// Usage: node checks/themed-smoke.mjs [base-url]   (default http://localhost:3000/ui/v2/themed)
// To run it inside a container that has no published port:
//   docker exec -i <container> node --input-type=module - http://localhost:3000/ui/v2/themed < checks/themed-smoke.mjs

const base = (process.argv[2] ?? "http://localhost:3000/ui/v2/themed").replace(/\/$/, "");

const checks = [
  // /healthy needs no Zitadel; /ready needs a signing secret and a reachable API
  { path: "/healthy", type: null },
  { path: "/themes/highrank/theme.css", type: /^text\/css/i },
  { path: "/themes/highrank/fonts/manrope.ttf", type: null },
];

async function get(path) {
  const deadline = Date.now() + 60_000;
  for (;;) {
    try {
      return await fetch(base + path);
    } catch (error) {
      if (Date.now() > deadline) throw error;
      await new Promise((resolve) => setTimeout(resolve, 1000));
    }
  }
}

let failed = false;
for (const { path, type } of checks) {
  const response = await get(path);
  const contentType = response.headers.get("content-type") ?? "";
  const ok = response.status === 200 && (!type || type.test(contentType));
  console.log(`${ok ? "ok  " : "FAIL"} ${response.status} ${contentType} ${base}${path}`);
  if (!ok) failed = true;
}
process.exit(failed ? 1 : 0);
