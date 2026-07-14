import { access, cp, mkdir } from "node:fs/promises";

await access("dist/client/index.html");
await mkdir("dist/server", { recursive: true });
await mkdir("dist/.openai", { recursive: true });
await cp("sites/worker.js", "dist/server/index.js");
await cp(".openai/hosting.json", "dist/.openai/hosting.json");
